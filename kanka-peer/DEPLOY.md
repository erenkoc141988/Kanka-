# Kanka taşıyıcı düğümü — Fly.io'ya yayın

Taşıyıcı, `kanka-peer/node.mjs` dosyasıdır. Sıfır bağımlılık, tek süreç, Node 24.
Adres: `https://kanka-relay.fly.dev` (uygulama adı `fly.toml` içindeki `app`).

## 0. Ön koşullar
- Fly.io hesabı + **kart eklenmiş Free plan** (ayda $5 kullanım kredisi).
  Kartsız hesapta makine 5 dakikada bir durur; taşıyıcı için uygun değil.
- `flyctl` kurulu ve giriş yapılmış: `fly auth login` (tarayıcı açar).

## 1. Tek kerelik kaynaklar
```bash
cd kanka-peer
fly volumes create kanka_data --region fra --size 1 --yes   # 1 GB disk (~$0.15/ay)
```
Volume adı `fly.toml` içindeki `mounts.source` ile aynı olmalı (`kanka_data`).

## 2. Yayına al
```bash
cd kanka-peer
fly launch --no-deploy --copy-config --name kanka-relay --region fra
```
`fly launch` uygulamayı oluşturur; `fly.toml` zaten var, ayarları korur.
Dosyada `[[machines]]` yoksa (aşağıya bak), makine boyutu komutla ayarlanır:

```bash
fly deploy --ha=false                     # tek makine
fly scale vm shared-cpu-1x --memory 256 --yes
fly scale count 1 --yes
```
`--ha=false` önemli: aksi hâlde Fly 2 makine açar (2 × $2.19/ay = $4.38, kredi sınırına çok yakın).
`fly scale vm` mevcut makineyi yeni boyuta taşır; taşıma sırasında arşivlenmiş ölçekleme yapılır.

## 3. Kontrol
```bash
curl -s https://kanka-relay.fly.dev/health
# {"ok":true,"node":"kanka-relay-1","blobs":0,"lists":0,"lines":0}
```
Ardından siteyi aç; giriş yap ve bir kişiye mesaj at. Kişi uygulamayı açıp
kapatınca da mesajın "gelmiş" görünmesi gerekir (taşıyıcı kutu/hattı tutar).

## 4. Maliyet kontrolü
- Fly panel → Billing: aylık kullanım $5'ı geçmesin. Free plan $5'ı aşınca
  Pay As You Go'ya geçer ve tüm ay karttan çekilir.
- Tahmin: makine $2.19 + trafik (<$0.50) + disk $0.15 ≈ **$2.8/ay** → kredi içinde.

## 5. Taşıyıcı adresini değiştirmek
`kanka/dht.js` içindeki `HOME` satırı Fly adresini gösterir. Adres değişirse
yalnız o satırı değiştir ve siteyi GitHub Pages'e yükle.
Alternatif: tarayıcı konsolunda `KankaDht.setCfg({ dht: 'https://yeni', relay: 'https://yeni' })`.
