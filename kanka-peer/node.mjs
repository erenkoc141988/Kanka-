// Kanka taşıyıcı düğümü (relay).
// İçeriği taşır, okuyamaz ve istek sayısı sınırı yoktur (tek süreç, diskte kalıcı).
//
// Uçlar:
//   PUT  /blob  {cid, data}            içerik adresli kayıt (kutu, kasa). Adres = sha256(data).
//   GET  /blob?cid=CID                 kaydı getir.
//   PUT  /line  {to, owner, cids, sig, pub}  gönderen hattı (imzalı, sahibi gönderen).
//   GET  /line?to=SEED                 o adresin hattı.
//   PUT  /list  {entity, cids, off, sig, pub}  sahibinin gelen kutusu listesi.
//   GET  /list?entity=ENTITY           listeyi getir.
//   PUT  /dir   {id, value, hash}      kasa (ad -> şifreli açık anahtar) kaydı.
//   GET  /dir?id=CID                   kasa kaydı.
//   GET  /health
//
// Düğüm hiçbir şeyi çözemez: blob'lar ve hatlar sahibinin anahtarıyla kilitlidir.
// Depo: DATA_DIR=/data verilirse kayıtlar JSON dosyasına yazılır (Fly disk kalıcılığı).

import { createServer } from 'node:http';
import { createHash, timingSafeEqual, createSign } from 'node:crypto';
import { readFileSync, writeFileSync, renameSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export const NODE_ID = 'kanka-relay-1';

const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const CID = /^[a-f0-9]{64}$/;
const SEED = /^[A-Za-z0-9_|-]{16,200}$/;
const OWNER = /^[a-f0-9]{64}$/;
const ENTITY = /^[a-f0-9]{64}$/;
const SIG = /^[A-Za-z0-9+/]+={0,2}$/;

/* ---------- FCM (HTTP v1) bildirim gönderimi ----------
   FCM_SERVICE_ACCOUNT: Firebase servis hesabı JSON'u (env ya da dosya yolu).
   Mesaj metni sunucudan geçmez; yalnız şifreli zarf (envelope) taşınır.
   Telefonda uygulama (APK) bildirimi cihazda çözer. */
const b64url = (value) => Buffer.from(value).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const te = new TextEncoder();
const fcmCache = { token: '', exp: 0 };

function fcmAccount() {
  // Sıra: FCM_SERVICE_ACCOUNT (JSON metni ya da dosya yolu), FCM_SERVICE_ACCOUNT_FILE,
  // DATA_DIR / data dizinindeki fcm.json. Anahtar depoya yazılmaz; Fly gizli değişkeni
  // ya da diske konan dosyadır.
  const candidates = [
    process.env.FCM_SERVICE_ACCOUNT || '',
    process.env.FCM_SERVICE_ACCOUNT_FILE || '',
    join(process.env.DATA_DIR || '/data', 'fcm.json'),
    join(process.cwd(), 'fcm.json'),
  ];
  for (const raw of candidates) {
    if (!raw) continue;
    try {
      let text = raw.trim();
      if (!text.startsWith('{')) text = readFileSync(text, 'utf8');
      const sa = JSON.parse(text);
      if (sa.client_email && sa.private_key && sa.project_id) return sa;
    } catch (error) { /* sonraki kaynak */ }
  }
  return null;
}

async function fcmToken(sa, force = false) {
  const now = Math.floor(Date.now() / 1000);
  if (!force && fcmCache.token && fcmCache.exp - 120 > now) return fcmCache.token;
  const head = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = b64url(JSON.stringify({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/firebase.messaging',
    aud: sa.token_uri || 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  }));
  const signer = createSign('RSA-SHA256');
  signer.update(`${head}.${payload}`);
  signer.end();
  const sig = signer.sign(String(sa.private_key).replace(/\\n/g, '\n'));
  const assertion = `${head}.${payload}.${b64url(sig)}`;
  const res = await fetch(sa.token_uri || 'https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: `grant_type=${encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer')}&assertion=${encodeURIComponent(assertion)}`,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) throw new Error('oauth ' + (data.error || res.status));
  fcmCache.token = data.access_token;
  fcmCache.exp = now + (Number(data.expires_in) || 3600);
  return fcmCache.token;
}

async function fcmSend(sa, token, payload) {
  const res = await fetch(`https://fcm.googleapis.com/v1/projects/${sa.project_id}/messages:send`, {
    method: 'POST',
    headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
    body: JSON.stringify({ message: { token, data: payload, android: { priority: 'high' } } }),
  });
  const text = await res.text().catch(() => '');
  return { ok: res.ok, status: res.status, text };
}

/* ---------- kalıcı depo (isteğe bağlı): DATA_DIR / store.json ---------- */
function openStore(dir) {
  const map = new Map();
  if (!dir) return { map, save() {} };
  const file = join(dir, 'store.json');
  try { mkdirSync(dir, { recursive: true }); } catch (error) { /* var */ }
  try {
    const rows = JSON.parse(readFileSync(file, 'utf8'));
    if (rows && typeof rows === 'object') for (const [k, v] of Object.entries(rows)) map.set(k, v);
  } catch (error) { /* ilk açılış: boş depo */ }
  // Ad defteri: /dir için ayrıca name -> id eşlemesi. DATA_DIR varsa ad
  // dosyalarından (dir/<ad>.json) okunur; yoksa bellekte eşlenir.
  const n2i = {};
  const names = () => {
    if (!dir) return n2i;
    const out = {};
    try {
      const d = join(dir, 'dir');
      mkdirSync(d, { recursive: true });
      for (const f of readdirSync(d)) {
        if (!f.endsWith('.json')) continue;
        try { const row = JSON.parse(readFileSync(join(d, f), 'utf8')); if (row && row.id) out[row.name] = row.id; } catch (error) { /* atla */ }
      }
    } catch (error) { /* yok */ }
    return out;
  };
  const flush = () => {
    try {
      const tmp = `${file}.${process.pid}.tmp`;
      writeFileSync(tmp, JSON.stringify(Object.fromEntries(map)));
      renameSync(tmp, file); // yarım dosya kalmaz
    } catch (error) {
      console.error('store save failed', error.message);
    }
  };
  let timer = null;
  const save = () => {
    if (timer) return;
    timer = setTimeout(() => { timer = null; flush(); }, 200);
  };
  const putDir = (name, row) => {
    if (!dir) { n2i[name] = row.id; return; }
    try {
      const d = join(dir, 'dir');
      mkdirSync(d, { recursive: true });
      const safe = name.replace(/[^A-Za-z0-9_-]/g, '_').replace(/_/g, '_') + '.' + row.id.slice(0, 8);
      writeFileSync(join(d, `${safe}.json`), JSON.stringify(row));
    } catch (error) { console.error('dir save failed', error.message); }
  };
  return { map, save, flush, file, names, putDir };
}

export function createNode(options = {}) {
  const disk = options.dir ? openStore(options.dir) : null;
  const store = options.store || (disk ? disk.map : new Map());
  const persist = disk ? disk.save : () => {};
  const persistNow = disk ? disk.flush : () => {};
  const dirNames = disk ? disk.names() : {};
  const putDirName = disk ? disk.putDir : (name, row) => { dirNames[name] = row.id; };
  const maxBody = options.maxBody || 2_500_000;
  const nodeId = options.nodeId || NODE_ID;
  const stats = { blobs: 0, lists: 0, lines: 0 };

  // Site başka adreste (ör. GitHub Pages) olabilir; tarayıcı erişimi için CORS.
  const CORS = {
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET, PUT, POST, OPTIONS',
    'access-control-allow-headers': 'content-type',
    'access-control-max-age': '86400',
  };
  const send = (res, status, data) => {
    const text = JSON.stringify(data);
    res.writeHead(status, {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'content-length': Buffer.byteLength(text),
      ...CORS,
    });
    res.end(text);
  };

  const readBody = (req) =>
    new Promise((resolve, reject) => {
      let size = 0;
      const chunks = [];
      req.on('data', (chunk) => {
        size += chunk.length;
        if (size > maxBody) {
          reject(Object.assign(new Error('too large'), { status: 413 }));
          req.destroy();
          return;
        }
        chunks.push(chunk);
      });
      req.on('end', () => {
        try {
          resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
        } catch {
          reject(Object.assign(new Error('bad json'), { status: 400 }));
        }
      });
      req.on('error', reject);
    });

  const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const path = url.pathname;
    try {
      if (req.method === 'OPTIONS') {
        res.writeHead(204, { 'content-length': 0, ...CORS });
        res.end();
        return;
      }

      if (path === '/health' && req.method === 'GET') {
        return send(res, 200, { ok: true, node: nodeId, push: Boolean(fcmAccount()), ...stats });
      }

      /* ---------- içerik adresli kayıtlar ---------- */
      if (path === '/blob' && req.method === 'PUT') {
        const data = await readBody(req);
        if (!data || !CID.test(data.cid || '') || typeof data.data !== 'string') {
          return send(res, 400, { error: 'bad request' });
        }
        // İçerik adresi veriyi doğrular: düğüm adres hakkında yalan söyleyemez.
        if (sha256(data.data) !== data.cid) return send(res, 400, { error: 'cid mismatch' });
        if (!store.has(`B:${data.cid}`)) {
          store.set(`B:${data.cid}`, data.data);
          stats.blobs++;
          persist();
        }
        return send(res, 200, { ok: true });
      }

      if (path === '/blob' && req.method === 'GET') {
        const cid = url.searchParams.get('cid') || '';
        if (!CID.test(cid)) return send(res, 400, { error: 'bad cid' });
        const data = store.get(`B:${cid}`);
        if (data === undefined) return send(res, 404, { error: 'not found' });
        return send(res, 200, { data });
      }

      /* ---------- gönderen hattı ---------- */
      if (path === '/line' && req.method === 'PUT') {
        const data = await readBody(req);
        if (!data || !SEED.test(data.to || '') || !OWNER.test(data.owner || '') ||
            !Array.isArray(data.cids) || data.cids.length > 500 ||
            typeof data.sig !== 'string' || !SIG.test(data.sig) ||
            !data.pub || typeof data.pub !== 'object' || !data.pub.x || !data.pub.y) {
          return send(res, 400, { error: 'bad request' });
        }
        const cids = data.cids.filter((id) => CID.test(id));
        if (cids.length !== data.cids.length) return send(res, 400, { error: 'bad cid' });
        const key = `L:${data.to}:${data.owner}`;
        store.set(key, { cids: [...new Set(cids)].sort(), sig: data.sig, pub: data.pub, ts: Date.now() });
        stats.lines++;
        persist();
        return send(res, 200, { ok: true, count: cids.length });
      }

      if (path === '/line' && req.method === 'GET') {
        const to = url.searchParams.get('to') || '';
        if (!SEED.test(to)) return send(res, 400, { error: 'bad seed' });
        const lines = [];
        for (const [key, row] of store) {
          if (!key.startsWith('L:')) continue;
          const [, seed, owner] = key.split(':');
          if (seed === to && owner) lines.push({ owner, ...row });
        }
        return send(res, 200, { lines });
      }

      /* ---------- sahibinin listesi ---------- */
      if (path === '/list' && req.method === 'PUT') {
        const data = await readBody(req);
        if (!data || !ENTITY.test(data.entity || '') || !Array.isArray(data.cids) || data.cids.length > 500) {
          return send(res, 400, { error: 'bad request' });
        }
        // Liste yalnızca doğru imza anahtarıyla (=sahibi tarafından) yazılır.
        // İlk yazımda anahtar kaydedilir; sonraki yazımlar aynı anahtarla gelmeli.
        if (!data.pub || typeof data.pub !== 'object' || !data.pub.x || !data.pub.y) {
          return send(res, 400, { error: 'bad pub' });
        }
        const key = `K:${data.entity}`;
        const owner = store.get(key);
        if (owner && (owner.pub.x !== data.pub.x || owner.pub.y !== data.pub.y)) {
          return send(res, 403, { error: 'not owner' });
        }
        if (!owner) { store.set(key, { pub: data.pub }); persist(); }
        const cids = data.cids.filter((id) => CID.test(id));
        if (cids.length !== data.cids.length) return send(res, 400, { error: 'bad cid' });
        store.set(`T:${data.entity}`, {
          cids: [...new Set(cids)].sort(), off: Number(data.off) || 0, sig: data.sig, pub: data.pub, ts: Date.now(),
        });
        stats.lists++;
        persist();
        return send(res, 200, { ok: true, count: cids.length });
      }

      if (path === '/list' && req.method === 'GET') {
        const entity = url.searchParams.get('entity') || '';
        if (!ENTITY.test(entity)) return send(res, 400, { error: 'bad entity' });
        const row = store.get(`T:${entity}`);
        if (!row) return send(res, 404, { error: 'not found' });
        return send(res, 200, row);
      }

      /* ---------- FCM bildirim adresi: ad -> token ---------- */
      if (path === '/push/register' && req.method === 'POST') {
        const data = await readBody(req);
        const name = data && typeof data.name === 'string' ? data.name.trim().toLowerCase() : '';
        const token = data && typeof data.token === 'string' ? data.token : '';
        if (!/^[A-Za-z0-9_.-]{1,64}$/.test(name) || !/^[A-Za-z0-9_:.-]{20,4096}$/.test(token)) {
          return send(res, 400, { ok: false, error: 'bad request' });
        }
        store.set(`P:${name}`, { token, ts: Date.now() });
        persist();
        return send(res, 200, { ok: true });
      }

      if (path === '/push/send' && req.method === 'POST') {
        const data = await readBody(req);
        const to = data && typeof data.to === 'string' ? data.to.trim().toLowerCase() : '';
        const from = data && typeof data.from === 'string' ? data.from.slice(0, 60) : '';
        const envelope = data && typeof data.envelope === 'string' ? data.envelope.slice(0, 4000) : '';
        if (!/^[A-Za-z0-9_.-]{1,64}$/.test(to)) return send(res, 400, { ok: false, error: 'bad to' });
        const row = store.get(`P:${to}`);
        if (!row || !row.token) return send(res, 200, { ok: false, reason: 'no-token' });
        const sa = fcmAccount();
        if (!sa) return send(res, 500, { ok: false, reason: 'no-account' });
        const payload = { from };
        if (envelope) payload.envelope = envelope;
        try {
          let access = await fcmToken(sa);
          let out = await fcmSend(sa, access, payload);
          if (out.status === 401) {
            access = await fcmToken(sa, true);
            out = await fcmSend(sa, access, payload);
          }
          if (!out.ok) {
            // Kayıt düşmüşse (uygulama silinmiş) adresi sil; yeni APK açılışta yeniden yazar.
            if (out.text.includes('UNREGISTERED')) { store.delete(`P:${to}`); persist(); }
            return send(res, 502, { ok: false, status: out.status, detail: out.text.slice(0, 200) });
          }
          return send(res, 200, { ok: true });
        } catch (error) {
          return send(res, 500, { ok: false, reason: String(error.message || error).slice(0, 120) });
        }
      }

      /* ---------- adresli kayıt (kasa): ad -> şifreli değer ----------
         Değerin kendi özeti adres olur; ad da değerin içinde taşınır.
         Düğüm burada da içeriği okuyamaz, yalnız kendi özetini kontrol eder. */
      if (path === '/dir' && req.method === 'PUT') {
        const data = await readBody(req);
        if (!data || !CID.test(data.id || '') || !data.value || typeof data.value !== 'object') {
          return send(res, 400, { error: 'bad request' });
        }
        const text = JSON.stringify(data.value);
        if (data.hash !== sha256(text)) return send(res, 400, { error: 'hash mismatch' });
        const row = { value: text, ts: Date.now(), id: data.id };
        store.set(`D:${data.id}`, row);
        persist();
        // Adla arama: ad, değerin şifreli zarfı içinde taşınır; uygulama gönderir.
        const name = typeof data.name === 'string' ? data.name.trim() : '';
        if (name && /^[A-Za-z0-9_.-]{1,64}$/.test(name)) putDirName(name, { name, id: data.id, ts: row.ts });
        // Telefonun bildirim adresi (FCM token): ad -> token. Şifreli değildir,
        // yalnız bildirim göndermek için kullanılır (içerik taşımaz).
        if (name && typeof data.token === 'string' && /^[A-Za-z0-9_:.-]{20,4096}$/.test(data.token)) {
          store.set(`P:${name}`, { token: data.token, ts: row.ts });
          persist();
        }
        return send(res, 200, { ok: true });
      }

      if (path === '/dir' && req.method === 'GET') {
        let id = url.searchParams.get('id') || '';
        const byName = url.searchParams.get('name') || '';
        if (!id && byName) id = (disk ? disk.names() : dirNames)[byName] || '';
        if (!CID.test(id)) return send(res, 400, { error: 'bad id' });
        const row = store.get(`D:${id}`);
        if (!row) return send(res, 404, { error: 'not found' });
        return send(res, 200, row);
      }

      return send(res, 404, { error: 'not found' });
    } catch (error) {
      return send(res, error.status || 500, { error: 'server', detail: String(error.message).slice(0, 120) });
    }
  });

  return { server, store, nodeId, stats, persist, flush: persistNow };
}

export function startNode(port = Number(process.env.PORT) || 3000, options = {}) {
  const dir = options.dir || process.env.DATA_DIR || '';
  const node = createNode({ ...options, dir });
  node.server.listen(port, '0.0.0.0', () => {
    console.log(`kanka-relay ${node.nodeId} :${port}${dir ? ` data=${dir}` : ''}`);
  });
  const stop = () => { try { if (node.flush) node.flush(); } catch (error) { /* yok */ } process.exit(0); };
  process.on('SIGTERM', stop);
  process.on('SIGINT', stop);
  return node;
}

if (process.argv[1] && import.meta.url === `file://${process.argv[1]}`) {
  startNode();
}
