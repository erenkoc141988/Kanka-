// Kanka eş ağı istemcisi.
// Kayıtlar düğümlerde (eş / taşıyıcı) içerik adresiyle durur, sunucu içeriği okuyamaz.
//
//  - kutu (blob): adres = içeriğin özeti. Gönderenin şifreli zarfı.
//  - liste: "benim gelen kutularım" kaydı; imzalı, gönderen için ofsetli.
//  - kasa (dir): ad -> şifreli açık anahtar kaydı (ısrarlı kayıt gibi).
//  - seans (ptr): şifreli {to, box, key}; taşıyıcı yalnız bundan kutuyu iletir.
//
// Taşıyıcı düğüm tek adresten çalışır (kanka-peer/node.mjs, Fly.io).
// Varsayılan adres `home`. Site GitHub Pages'te yalnız statik dosya sunar;
// taşıyıcı yoksa uygulama açılır, mesajlar bekler (bkz. app.js trasportDurumu).
// Adres değişince yalnız `home` satırı değişir (ya da localStorage kanka.dht.cfg).
window.KankaDht = (() => {
  'use strict';

  const TE = new TextEncoder();
  const TD = new TextDecoder();
  const LIST_MAX = 120;
  const TIMEOUT = 8000;
  // Taşıyıcı düğüm adresi: Fly.io (kanka-peer/node.mjs).
  // Kayıtlar bu sunucunun diskinde şifreli olarak durur; sunucu içeriği okuyamaz.
  const HOME = 'https://kanka-relay.fly.dev';
  // Kasa (ad -> açık anahtar) da taşıyıcıdadır; diğer uçlar HOME'dadır.
  const DIR_BASE = HOME;

  const cfg = () => {
    try {
      const saved = JSON.parse(localStorage.getItem('kanka.dht.cfg') || '{}');
      const home = saved.dht || HOME;
      return {
        dht: String(home).replace(/\/+$/, ''),
        relay: String(saved.relay || home).replace(/\/+$/, ''),
      };
    } catch (error) {
      return { dht: HOME, relay: HOME };
    }
  };

  const toB64 = (bytes) => {
    const arr = new Uint8Array(bytes);
    let text = '';
    for (let i = 0; i < arr.length; i += 0x8000) {
      text += String.fromCharCode.apply(null, arr.subarray(i, i + 0x8000));
    }
    return btoa(text);
  };
  const fromB64 = (text) => Uint8Array.from(atob(String(text || '')), (c) => c.charCodeAt(0));
  const hex = async (text) => {
    const digest = await crypto.subtle.digest('SHA-256', TE.encode(text));
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
  };

  async function fetchTimeout(url, options = {}, ms = TIMEOUT) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ms);
    try {
      return await fetch(url, { ...options, signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  }

  let down = false;
  async function call(base, path, options = {}, allowMissing = true) {
    try {
      const res = await fetchTimeout(base + path, options);
      down = false;
      if (res.status === 404 && allowMissing) return null;
      if (!res.ok) throw new Error(`http ${res.status}`);
      return await res.json();
    } catch (error) {
      down = true;
      throw error;
    }
  }

  /* ---------- içerik adresli kayıtlar (düğüm) ---------- */
  // İki yol: doğrudan düğüm (kendi barındırmamız) ya da taşıyıcı (relay).
  // Taşıyıcı yalnız kutu taşır; içerik adresini kendi doğrular.
  const cidOf = (value) => hex(JSON.stringify(value));
  async function putCid(cid, value) {
    const data = JSON.stringify(value);
    if (await hex(data) !== cid) throw new Error('cid mismatch');
    try {
      await call(cfg().dht, '/blob', {
        method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ cid, data }),
      });
      return cid;
    } catch (direct) {
      await call(cfg().relay, '/blob', {
        method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ cid, data }),
      }, false);
      return cid;
    }
  }
  async function getCid(cid) {
    let res = null;
    try {
      res = await call(cfg().dht, `/blob?cid=${encodeURIComponent(cid)}`);
    } catch (direct) { res = null; }
    if (!res) {
      try { res = await call(cfg().relay, `/blob?cid=${encodeURIComponent(cid)}`); } catch (error) { res = null; }
    }
    return res && typeof res.data === 'string' ? JSON.parse(res.data) : null;
  }
  const put = async (value) => putCid(await cidOf(value), value);

  /* ---------- imza (lisans anahtarı: açık doğrulama) ---------- */
  async function newListKey() {
    const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    return {
      pub: await crypto.subtle.exportKey('jwk', pair.publicKey),
      priv: await crypto.subtle.exportKey('jwk', pair.privateKey),
    };
  }
  async function sign(key, text) {
    const priv = await crypto.subtle.importKey('jwk', key.priv, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
    return toB64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, priv, TE.encode(text)));
  }
  async function verify(pub, text, sig) {
    try {
      const key = await crypto.subtle.importKey('jwk', pub, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      return await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, fromB64(sig), TE.encode(text));
    } catch (error) {
      return false;
    }
  }

  /* ---------- keşif anahtarı: ad veya anahtarla korunan sırlar ---------- */
  async function discoveryKey(seed) {
    const base = await crypto.subtle.importKey('raw', TE.encode(seed), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: TE.encode('kanka-discovery-v2'), iterations: 100000, hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'],
    );
  }
  async function lockWith(seed, object) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await discoveryKey(seed), TE.encode(JSON.stringify(object)));
    return { iv: toB64(iv), ct: toB64(ct) };
  }
  async function unlockWith(seed, row) {
    if (!row || !row.iv || !row.ct) return null;
    const raw = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: fromB64(row.iv) }, await discoveryKey(seed), fromB64(row.ct),
    );
    return JSON.parse(TD.decode(raw));
  }
  const pubSeed = (pub) => `${pub.x}|${pub.y}`;

  /* ---------- kasa: ad -> şifreli {entity, pub, token} ---------- */
  const dirCid = (name) => hex(`kanka.dir.v2|${name}`);
  // Adres sabittir (kanka.dir|<ad>). Değer, bu adresin özetine eşit değilse düğüm
  // yazamaz; bu yüzden kayıt, adres özetini içeren bir alanla sarılır ve doğrulanır.
  async function writeDir(name, entity, pub, token) {
    const id = await dirCid(name);
    const value = { at: 'kanka.dir', ...(await lockWith('kanka-dir|' + name, { entity, pub, token })), ts: Date.now() };
    const text = JSON.stringify(value);
    try {
      await call(DIR_BASE, '/dir', {
        method: 'PUT', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id, value, hash: await hex(text), name, token: pushToken() }),
      }, false);
      return id;
    } catch (error) {
      return id;
    }
  }
  async function openDirValue(name, value) {
    if (!value || typeof value !== 'object' || !value.iv || !value.ct) return null;
    const data = await unlockWith('kanka-dir|' + name, value);
    if (!data || !data.entity || !data.pub || !data.pub.x) return null;
    if (data.token !== await hex(`kanka.dir|${name}|${data.entity}`)) return null;
    return data;
  }
  async function readDir(name) {
    try {
      const res = await call(DIR_BASE, `/dir?id=${encodeURIComponent(await dirCid(name))}`);
      if (res && typeof res.value === 'string' && typeof res.ts === 'number') {
        const data = await openDirValue(name, JSON.parse(res.value));
        if (data) return data;
      }
    } catch (error) { /* sonraki tur */ }
    // Taşıyıcıda adla arama (adres bilinmeden bulunur).
    return findDir(name);
  }
  /* Adla arama: kasa kaydının adresini bilmeyen kişi /dir?name=<ad> ucundan
     bulur. Uç yoksa eski defter (index.json) denenir. */
  async function findDir(name) {
    try {
      const res = await call(DIR_BASE, `/dir?name=${encodeURIComponent(name)}`);
      if (res && typeof res.value === 'string') {
        const data = await openDirValue(name, JSON.parse(res.value));
        if (data) return data;
      }
    } catch (error) { /* eski defter */ }
    return null;
  }
  /* FCM bildirim adresi (APK'dan): ad -> cihaz. APK saklar, uygulama okur. */
  function pushToken() {
    try {
      if (window.Android && typeof window.Android.pushToken === 'function') {
        const token = window.Android.pushToken();
        if (token && String(token).length > 10) return String(token);
      }
      return localStorage.getItem('kanka.push.token') || '';
    } catch (error) { return ''; }
  }

  /* ---------- ad defteri (taşıyıcı): kayıtlı adlar ----------
     Keşif için adı bilinen kişi /dir?name ucundan bulunur. Defter, taşıyıcı
     düğümünün tuttuğu ad listesidir; yoksa boş liste döner (uygulama çalışır). */
  let dirIndexCache = null;
  let dirIndexAt = 0;
  async function readDirIndex(force = false) {
    if (!force && dirIndexCache && Date.now() - dirIndexAt < 120000) return dirIndexCache;
    try {
      const res = await fetchTimeout(DIR_BASE + '/dir-list?t=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) return dirIndexCache || [];
      const data = await res.json();
      const list = Array.isArray(data) ? data : (Array.isArray(data && data.names) ? data.names : []);
      dirIndexCache = list.map((row) => (typeof row === 'string' ? { n: row, ts: 0 } : row)).filter((row) => row && typeof row.n === 'string');
      dirIndexAt = Date.now();
      return dirIndexCache;
    } catch (error) {
      return dirIndexCache || [];
    }
  }
  async function refreshDir() { return readDirIndex(true); }

  /* ---------- yerel kasa (bu cihaz): liste anahtarı ve oturum anahtarı ---------- */
  const vaultStore = (name) => `kanka.vault.${name}.v2`;
  function loadVault(name) {
    try { return JSON.parse(localStorage.getItem(vaultStore(name)) || 'null'); } catch (error) { return null; }
  }
  function saveVault(name, data) {
    localStorage.setItem(vaultStore(name), JSON.stringify(data));
  }

  /* ---------- liste: imzalı ve ofsetli ---------- */
  const listText = (entity, cids, off) => `${entity}:${cids.join(',')}:${off}`;
  // Liste, sahibinin o kullanıcıya ayırdığı ofset kadar yer açar (kova gibi).
  // Yazma yalnızca sahibindedir: imza sahibin liste anahtarıyla atılır.
  async function apiList(method, data) {
    try {
      const query = data && data.entity
        ? `?entity=${encodeURIComponent(data.entity)}`
        : '';
      const res = await fetchTimeout(cfg().relay + '/list' + query, {
        method, headers: { 'content-type': 'application/json' },
        body: method === 'GET' ? undefined : JSON.stringify(data || {}),
      });
      if (res.status === 404) return null;
      return res.ok ? await res.json() : null;
    } catch (error) {
      return null;
    }
  }
  async function writeList(me, cids, off = 0) {
    const sorted = [...new Set(cids)].sort();
    const sig = await sign(me.listKey, listText(me.entity, sorted, off));
    await apiList('PUT', { entity: me.entity, cids: sorted, off, sig, pub: me.listKey.pub });
    return sorted;
  }
  async function readList(entity) {
    const res = await apiList('GET', { entity });
    if (!res || !Array.isArray(res.cids) || !res.pub) return null;
    const cids = res.cids.filter((id) => /^[a-f0-9]{64}$/.test(id));
    const ok = await verify(res.pub, listText(entity, cids, res.off || 0), res.sig || '');
    return { entity, cids, pub: res.pub, off: Number(res.off || 0), ok };
  }
  // Gönderen: alıcının listesinden sıradaki yerini al (her gönderen için ayrı kova).
  async function claimSlot(entity, who, slot) {
    const res = await apiList('GET', { entity, who, slot });
    return res && res.ok === true ? res : null;
  }

  /* ---------- kutu zarfı: imzalı, ADRES İÇERİĞE BAĞLI ---------- */
  const boxSeed = (toName, toPub, id) => `kanka-box|${toName}|${pubSeed(toPub)}|${id}`;
  const boxKey = (toName, toPub) => discoveryKey('kanka-box-key|' + toName + '|' + pubSeed(toPub));
  async function sealBox(toName, toPub, id, env) {
    const zi = `kanka.box|${id}`;
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv }, await boxKey(toName, toPub), TE.encode(JSON.stringify(env)),
    );
    return put({ v: 1, at: 'kanka.box', zi, id, ts: Date.now(), box: { iv: toB64(iv), ct: toB64(ct) } });
  }
  async function openBox(toName, toPub, cid) {
    const row = await getCid(cid);
    if (!row || row.at !== 'kanka.box' || !row.box) return null;
    const raw = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: fromB64(row.box.iv) }, await boxKey(toName, toPub), fromB64(row.box.ct),
    );
    return JSON.parse(TD.decode(raw));
  }

  /* ---------- gelen kutusu listesi (kendi yazdığım, imzalı) ---------- */
  async function review(me) {
    const out = [];
    for (const cid of me.inbox || []) {
      try {
        const env = await openBox(me.name, me.pub, cid);
        if (env) out.push({ cid, envelope: env });
      } catch (error) {
        if (down) break;
      }
    }
    return out;
  }
  /* Kaydı alıcının kutusuna koyan gönderen: kendi hattına yazar ve kutu adını döndürür. */
  async function deliver(me, toName, toPub, id, env) {
    const cid = await sealBox(toName, toPub, id, env);
    const cids = (me.outbox = me.outbox || []);
    cids.push(cid);
    if (cids.length > 80) cids.splice(0, cids.length - 80);
    await writeLine(me, toPub, cids);
    return cid;
  }
  /* Alıcı: kendi adına açılmış tüm gönderen hatlarını oku. */
  async function linesFor(me) {
    return readLines(me);
  }
  /* Hattı oku: kutuları aç. */
  async function readLine(me, line) {
    const out = [];
    for (const cid of line.cids) {
      try {
        const env = await openBox(me.name, me.pub, cid);
        if (env) out.push({ cid, envelope: env });
      } catch (error) {
        if (down) break;
      }
    }
    return out;
  }
  let seenCache = null;
  function seenIds() {
    if (seenCache) return seenCache;
    try { seenCache = JSON.parse(localStorage.getItem('kanka.seen.' + (window.__kankaName || '')) || '[]'); } catch (error) { seenCache = []; }
    return seenCache;
  }

  /* ---------- gönderen hattı (gelen kutusu) ----------
     Alıcı kendi listesini kimseye yazdırmaz. Gönderen, "alıcı adına" ayrı bir
     satır açar: line = { v: 1, to: alıcının açık anahtarı özeti, owner: gönderen }.
     Satır imzalıdır ve sahibi gönderendir. Alıcı, kendi adına açılmış satırları
     taşıyıcıdan ister. Böylece liste gizliliği korunur; düğüm içeriği göremez. */
  const lineKey = (toSeed, owner) => hex(`kanka.line|${toSeed}|${owner}`);
  const lineOwner = (listPub) => hex(`kanka.owner|${listPub.x}|${listPub.y}`);
  const lineKeyOf = (toPub, owner) => `kanka.line|${pubSeed(toPub)}|${owner}`;
  const lineText = (toPub, owner, cids) => `${lineKeyOf(toPub, owner)}:${cids.join(',')}`;
  async function writeLine(me, toPub, cids) {
    const owner = await lineOwner(me.listKey.pub);
    const sorted = [...new Set(cids)].sort();
    const text = lineText(toPub, owner, sorted);
    const sig = await sign(me.listKey, text);
    await call(cfg().relay, '/line', {
      method: 'PUT', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ to: pubSeed(toPub), owner, cids: sorted, sig, pub: me.listKey.pub }),
    }, false);
    return sorted;
  }
  async function readLines(me) {
    const res = await call(cfg().relay, `/line?to=${encodeURIComponent(pubSeed(me.pub))}`);
    if (!res || !Array.isArray(res.lines)) return [];
    const out = [];
    for (const line of res.lines) {
      if (!Array.isArray(line.cids) || !line.pub || !line.owner) continue;
      const cids = line.cids.filter((id) => /^[a-f0-9]{64}$/.test(id));
      const owner = await lineOwner(line.pub);
      if (owner !== line.owner) continue;
      const ok = await verify(line.pub, lineText(me.pub, owner, cids), line.sig || '');
      if (ok) out.push({ owner, cids, pub: line.pub });
    }
    return out;
  }

  /* ---------- taşıyıcı (relay): yalnız şifreli seans kaydı ---------- */
  async function sealPtr(pub, data) {
    return { v: 3, pub, ...(await lockWith('kanka-ptr|' + pubSeed(pub), data)) };
  }
  async function openPtr(pub, row) {
    if (!row || row.v !== 3 || !row.iv || !row.ct) return null;
    return unlockWith('kanka-ptr|' + pubSeed(pub), row);
  }
  async function postPtr(ptr) {
    await call(cfg().relay, '/ptr', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(ptr),
    }, false);
  }
  async function pullPtrs(ownerSeed) {
    const res = await call(cfg().relay, `/ptr?owner=${encodeURIComponent(ownerSeed)}`);
    return res && Array.isArray(res.ptrs) ? res.ptrs : [];
  }

  /* ---------- FCM bildirim: ad -> token kaydı ve uyandırma ----------
     /push/register {name, token}   telefonu kaydet (APK bildirim servisi)
     /push/send {to, from, envelope} alıcının telefonunu uyandır (şifreli zarf) */
  async function postJson(url, data, ms = 6000) {
    try {
      const res = await fetchTimeout(url, {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data),
      }, ms);
      return res.ok ? await res.json().catch(() => ({})) : { ok: false, status: res.status };
    } catch (error) {
      return { ok: false, error: true };
    }
  }
  async function registerPush(name, token, ms = 6000) {
    if (!name || !token) return false;
    const out = await postJson(cfg().relay + '/push/register', { name, token }, ms);
    return Boolean(out && out.ok);
  }
  async function sendPush(to, from, envelope, ms = 6000) {
    if (!to) return false;
    const out = await postJson(cfg().relay + '/push/send', { to, from, envelope: envelope || '' }, ms);
    return Boolean(out && out.ok);
  }

  return {
    cfg,
    home: HOME,
    postJson, registerPush, sendPush, pushToken,
    setCfg(next) { localStorage.setItem('kanka.dht.cfg', JSON.stringify({ ...cfg(), ...next })); },
    get down() { return down; },
    fetchTimeout, toB64, fromB64, hex,
    cidOf, putCid, getCid, put,
    newListKey, sign, verify, discoveryKey, lockWith, unlockWith, pubSeed,
    writeDir, readDir, findDir, refreshDir, readDirIndex, dirCid, deliver, linesFor, readLine, boxKey,
    listText, writeList, readList, claimSlot,
    sealBox, openBox, review,
    sealPtr, openPtr, postPtr, pullPtrs, writeLine, readLines, lineKeyOf,
    LIST_MAX,
  };
})();
