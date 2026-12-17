// Kanka — eşler arası sohbet.
// Mesajlar, istekler ve aramalar yalnız iki cihaz arasında akar.
// Sinyal sunucusu (PeerJS) sadece eşleri buluşturur; içerik görmez.
// Geçmiş yalnız bu tarayıcıda saklanır.

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const STORE_KEY = 'kanka.v2';

/* ---------- temalar ---------- */
const THEMES = [
  { id: 'turkuaz', label: 'Turkuaz', color: '#0fb3a8' },
  { id: 'deniz', label: 'Deniz', color: '#0e7fa8' },
  { id: 'gece', label: 'Gece', color: '#2dd4bf' },
  { id: 'kum', label: 'Kum', color: '#0d9488' },
  { id: 'gul', label: 'Gül', color: '#de3d86' },
  { id: 'leylak', label: 'Leylak', color: '#8b5cf6' },
  { id: 'kiraz', label: 'Kiraz', color: '#e11d48' },
  { id: 'seftali', label: 'Şeftali', color: '#f0713a' },
];

/* ---------- anonim ad ---------- */
const ADJ = ['mavi', 'sessiz', 'gizli', 'hizli', 'sakin', 'derin', 'parlak', 'yalin', 'serin', 'yumusak'];
const ANIMAL = ['marti', 'sahin', 'tilki', 'baykus', 'vasak', 'kunduz', 'kirpi', 'yunus', 'geyik', 'kartal'];

const pick = (list) => list[Math.floor(Math.random() * list.length)];

function randomName() {
  const n = 10 + Math.floor(Math.random() * 89);
  return `${pick(ADJ)}-${pick(ANIMAL)}-${n}`;
}

function randomFingerprint() {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  return hex.match(/.{4}/g).join(' ');
}

/* ---------- dil ---------- */
const LANGS = {
  tr: { short: 'TR', flag: '🇹🇷', name: 'Türkçe', country: 'Türkiye' },
  en: { short: 'EN', flag: '🇬🇧', name: 'English', country: 'United Kingdom' },
  fr: { short: 'FR', flag: '🇫🇷', name: 'Français', country: 'France' },
};

/* Arayüz metinleri: anahtar = Türkçe kaynak metin, değer = seçilen dildeki karşılığı. */
const I18N = {
  en: {
    'Kanka — eşler arası sohbet': 'Kanka — peer-to-peer chat',
    'Anonim · Güvenli · Eşler arası': 'Anonymous · Secure · Peer-to-peer',
    'Telefon numarası istemez. Anonim kimliğinle sohbet et, görüntülü ve sesli görüş.': 'No phone number needed. Chat with your anonymous identity and make video and voice calls.',
    'Anonim kayıt': 'Anonymous sign-up',
    'Telefon numarası istemez. Anonim bilgilerle başla.': 'No phone number needed. Start with anonymous details.',
    'Sohbet & görüşme': 'Chat & calls',
    'Yazılı sohbet, görüntülü ve sesli görüşmeler.': 'Text chat, video and voice calls.',
    'Sosyal Akış': 'Social Feed',
    'Kankanla TikTok, YouTube, Instagram, Facebook ve X videolarını paylaş.': 'Share TikTok, YouTube, Instagram, Facebook and X videos with your buddy.',
    'Belgeler': 'Documents',
    'PDF, video ve APK dosyalarını ücretsiz bulut hizmetiyle sakla.': 'Store PDF, video and APK files with the free cloud service.',
    'Gizlilik & favoriler': 'Privacy & favorites',
    'Sohbetleri PIN ile gizle, sevdiklerini favoriye ekle.': 'Hide chats with a PIN and add favorites.',
    'tarafından üretilmiştir.': 'made this app.',
    'Kopyalama suçtur.': 'Copying is a crime.',
    "Kanka'ya hoş geldin": 'Welcome to Kanka',
    'Kimlik bir anahtar çiftidir. Sunucu yoktur. Adın aynı zamanda adresindir; başka biri aynı adı kullanıyorsa sana ulaşamaz.': 'Your identity is a key pair. There is no server. Your name is also your address; if someone else uses the same name, they cannot reach you.',
    'Anonim kullanıcı adı': 'Anonymous username',
    'Parmak izi (cihaz anahtarı)': 'Fingerprint (device key)',
    'Tema': 'Theme',
    'Başla': 'Start',
    'Veriler yalnız bu cihazda kalır. Sohbetler sunucuya yazılmaz.': 'Data stays on this device only. Chats are not written to a server.',
    'APK indir · Android (v2.14)': 'Download APK · Android (v2.14)',
    'Sohbetler': 'Chats',
    'Medya': 'Media',
    'kullanıcı adı yaz': 'type a username',
    'görüşme açık': 'call live',
    'bekleniyor': 'waiting',
    'bağlanıyor': 'connecting',
    'bağlanıyor…': 'connecting…',
    'ad kullanımda': 'name in use',
    'bağlantı hatası': 'connection error',
    'İstekler': 'Requests',
    'Kişiler': 'Contacts',
    'Gizli sohbetler': 'Hidden chats',
    'Sohbete uzun bas: favori veya gizle': 'Long-press a chat: favorite or hide',
    'Temalar': 'Themes',
    'Ayarlar': 'Settings',
    'Dil': 'Language',
    'Renk': 'Colour',
    'Seçtiğin dil tüm ekranlarda geçerli olur ve bu cihazda saklanır.': 'The language you pick applies to all screens and is saved on this device.',
    'Profili düzenle': 'Edit profile',
    'Görünen ad ve fotoğraf': 'Display name and photo',
    'Bildirimleri aç': 'Turn on notifications',
    'Kapalıyken mesaj haber ver': 'Alert for messages when closed',
    'Bildirimi dene': 'Test notification',
    'Deneme bildirimi gönder': 'Send a test notification',
    'Arka planda çalışma izni': 'Background permission',
    'Pil izni ver, bildirimler kesilmesin': 'Allow battery use so alerts keep coming',
    'APK indir': 'Download APK',
    'Android uygulaması (v2.14)': 'Android app (v2.14)',
    'Paylaş': 'Share',
    'Bağlantıyı arkadaşına gönder': 'Send the link to a friend',
    'Çıkış yap': 'Log out',
    'Bu cihazdan çık': 'Leave this device',
    'Solda bir kullanıcı adı ara, arkadaşlık isteği gönder. Sohbet ve arama doğrudan iki cihaz arasında kurulur.': 'Search a username on the left and send a friend request. Chat and calls go directly between two devices.',
    'Konferans aç': 'Open conference',
    'doğrudan bağlantı': 'direct connection',
    'Sohbet': 'Chat',
    'Bilgi': 'Info',
    'Mesajı düzenliyorsun': 'Editing message',
    'Vazgeç': 'Cancel',
    'Yanıt:': 'Reply:',
    'Gönder': 'Send',
    'Kaydet': 'Save',
    'Sesli mesaj': 'Voice message',
    'Sesli mesaj kaydet': 'Record voice message',
    'Sesli ara': 'Voice call',
    'Görüntülü ara': 'Video call',
    'Sohbet menüsü': 'Chat menu',
    'Dosya ekle': 'Attach file',
    'Kamera': 'Camera',
    'Geri': 'Back',
    '📷 Fotoğraf çek': '📷 Take photo',
    '🎥 Video çek': '🎥 Record video',
    'Ses kaydı… (en fazla 90 sn)': 'Recording… (max 90 s)',
    'İptal': 'Cancel',
    'Ekle': 'Add',
    'Video sessiz başlar; sesi videonun içinden açabilirsin.': 'Video starts muted; you can turn the sound on inside the video.',
    'yalnız bu cihazda': 'this device only',
    'Liste': 'List',
    'Mesajlar yalnız iki cihazda saklanır. Sunucuda kopya yoktur. Bağlantı WebRTC ile şifrelenir.': 'Messages are stored on the two devices only. There is no copy on a server. The connection is encrypted with WebRTC.',
    'Konferans': 'Conference',
    'En fazla 4 kişi': 'Up to 4 people',
    'Aynı oda kodunu 4 kişiye kadar girin. Herkes birbirini doğrudan görür ve duyar. Sunucu görüntüyü taşımaz.': 'Up to 4 people enter the same room code. Everyone sees and hears each other directly. The server does not carry the video.',
    'Oda kodu': 'Room code',
    'Bağlan': 'Connect',
    'Sadece ses': 'Audio only',
    'İlk bağlanan odayı açar. Diğerleri aynı kodla katılır. En fazla 4 kişi.': 'The first to connect opens the room. Others join with the same code. Up to 4 people.',
    'Sen': 'You',
    'Bekleniyor…': 'Waiting…',
    'Oda hazırlanıyor…': 'Preparing room…',
    'Kopyala': 'Copy',
    'Mikrofon': 'Microphone',
    'Kapat': 'Hang up',
    'arkadaşlık isteği gönderdi': 'sent a friend request',
    'Sesli arama': 'Voice call',
    'Görüntülü arama': 'Video call',
    'Video kaydı ·': 'Video recording ·',
    'Kamerayı çevir': 'Flip camera',
    'Fotoğraf çek': 'Take photo',
    'Fotoğraf seç': 'Choose photo',
    'Fotoğrafı kaldır': 'Remove photo',
    'Fotoğrafı sürükleyip kaydır. Çubukla veya iki parmakla yakınlaştır.': 'Drag the photo to move it. Zoom with the slider or two fingers.',
    'Görünen ad (isteğe bağlı)': 'Display name (optional)',
    'Kanka adın değişmez. Görünen ad ve fotoğrafın sohbette ve aramalarda görünür.': 'Your Kanka name does not change. Your display name and photo appear in chats and searches.',
    'sohbet': 'chat',
    '☆ Favoriye al': '☆ Add to favorites',
    '★ Favoriden çıkar': '★ Remove from favorites',
    'Sohbeti gizle': 'Hide chat',
    'Gizliliği kaldır': 'Unhide',
    'Sohbeti sil': 'Delete chat',
    'Emin misin? Sohbeti sil': 'Are you sure? Delete chat',
    'Mesaj': 'Message',
    'Bu mesaj sende.': 'This message is yours.',
    'Yanıtla': 'Reply',
    'Emoji ile yanıtla': 'Reply with emoji',
    'GIF ile yanıtla': 'Reply with GIF',
    'Düzenle': 'Edit',
    'Mesajı sil': 'Delete message',
    'Tüm mesajlarımı sil': 'Delete all my messages',
    'Eş ağı': 'Peer network',
    'Kayıtlar eşlerde ve taşıyıcıda durur; sunucu içeriği okuyamaz, istek sınırı yoktur.': 'Records stay on peers/relays like a peer network; the server cannot read the content and there is no request limit.',
    'PIN gir': 'Enter PIN',
    '4 rakam gir.': 'Enter 4 digits.',
    'Tamam': 'OK',
    'Kanka hakkında': 'About Kanka',
    'Kanka: sohbet, görüntülü görüşme, sosyal akış ve belgeler tanıtım görseli': 'Kanka: chat, video calls, social feed and documents promo image',
    'Yeni ad üret': 'Generate new name',
    'Profil': 'Profile',
    'Bul': 'Search',
    'Yeni kod': 'New code',
    'Reddet': 'Reject',
    'Kabul et': 'Accept',
    'Fotoğraf': 'Photo',
    'Profil fotoğrafını kırp': 'Crop profile photo',
    'Yakınlaştır': 'Zoom',
    'Örn. Kanka Ali': 'e.g. Kanka Ali',
    'Video linkini yapıştır…': 'Paste video link…',
    'Video linki': 'Video link',
    'Paylaş': 'Share',
    'Kanka uygulamasıyla sosyal akışa video linki gönder': 'Send a video link to the social feed via the Kanka app',
    'Uygulama bulunamadı': 'App not found',
    'Yapıştır': 'Paste',
    'Linki yapıştır': 'Paste link',
    'Uygulamadan paylaş': 'Share from app',
    'Bu düğme yalnız Kanka uygulamasında çalışır': 'This button works only in the Kanka app',
    'Arkadaş ekleyince video akışa eklenecek': 'The video will be added to the feed once you add a friend',
    'Önce bir kişiyle sohbet aç': 'Open a chat with someone first',
    "Instagram'da Paylaş → Bağlantıyı kopyala → Kanka. Video burada sosyal akışa eklenir.": 'In Instagram: Share → Copy link → Kanka. The video is added to the social feed here.',
    'Panoya erişilemedi. Linki kutuya yapıştır': 'Could not read the clipboard. Paste the link into the box',
    'Linki yapıştır, kankanla paylaş': 'Paste a link, share it with your friend',
    'Yazmaya başla…': 'Start writing…',
    /* --- bildirimler ve uyarılar --- */
    'Favorilere eklendi': 'Added to favorites',
    'Favoriden çıkarıldı': 'Removed from favorites',
    'Gizlilik kaldırıldı': 'Unhidden',
    'Sohbet gizlendi': 'Chat hidden',
    'Sohbet silindi': 'Chat deleted',
    'Gizli sohbette yeni mesaj': 'New message in a hidden chat',
    'yeni mesaj': 'new message',
    'PIN oluştur': 'Create PIN',
    'PIN oluşturuldu': 'PIN created',
    'Aynı PIN’i tekrar gir.': 'Enter the same PIN again.',
    'PIN’ler aynı değil. Yeni PIN gir.': 'PINs do not match. Enter a new PIN.',
    'PIN yanlış. Tekrar dene.': 'Wrong PIN. Try again.',
    'Sohbeti gizlemek için 4 rakamlı bir PIN belirle.': 'Set a 4-digit PIN to hide the chat.',
    'Gizli sohbetleri görmek için PIN’i gir.': 'Enter the PIN to see hidden chats.',
    'Yıldız': 'Star',
    'GIF gönderilemedi': 'GIF could not be sent',
    'Bu mesaj sende. Sadece sen silebilir veya düzeltebilirsin.': 'This message is yours. Only you can delete or edit it.',
    'Bu mesaj karşı taraftan. Yanıtlayabilirsin.': 'This message is from the other side. You can reply.',
    'Mesajlar uçtan uca şifreli · sunucu okuyamaz': 'Messages are end-to-end encrypted · the server cannot read them',
    'Taşıyıcı sunucu şu an yok. Mesajlar doğrudan eşten eşe gider; eş çevrimdışıysa bu cihazda bekler.': 'The relay server is down right now. Messages go directly peer-to-peer; if the peer is offline they wait on this device.',
    'Silinecek mesajın yok': 'You have no messages to delete',
    'Mesajların silindi': 'Your messages were deleted',
    'Mesaj silindi': 'Message deleted',
    'Önce bir sohbet seç': 'Choose a chat first',
    'Sadece fotoğraf veya video eklenebilir': 'Only photos or videos can be added',
    'Sadece video seç': 'Choose a video only',
    'Video çok büyük (en fazla 8 MB)': 'Video is too large (max 8 MB)',
    'Video açılamadı': 'Video could not be opened',
    'Video gönderiliyor…': 'Sending video…',
    'Sadece resim seç': 'Choose an image only',
    'Resim açılamadı': 'Image could not be opened',
    '📷 Fotoğraf': '📷 Photo',
    'Başka fotoğraf seç': 'Choose another photo',
    'Fotoğrafı değiştir': 'Change photo',
    'Değişiklik yok': 'No changes',
    'Profil kaydedildi': 'Profile saved',
    'Bu cihaz ses kaydını desteklemiyor': 'This device cannot record audio',
    'Mikrofon izni gerekli': 'Microphone permission is required',
    'Ses kaydı başlatılamadı': 'Audio recording could not start',
    'Kayıt boş': 'Recording is empty',
    'Bu cihaz kamerayı desteklemiyor': 'This device does not support the camera',
    'Kamera izni gerekli': 'Camera permission is required',
    'Kamera henüz hazır değil, biraz bekle': 'Camera is not ready yet, wait a moment',
    'Bu cihazda ikinci kamera yok': 'This device has no second camera',
    'Bu cihaz video kaydını desteklemiyor': 'This device cannot record video',
    'Kayıt sırasında kamera değişmez': 'Camera cannot be switched while recording',
    'Video kaydı başlatılamadı': 'Video recording could not start',
    'Video çok büyük, daha kısa dene': 'Video is too large, try a shorter one',
    'Kişi çevrimdışı. Arama için uygulaması açık olmalı.': 'The person is offline. They must have the app open to receive a call.',
    'Hazırlanıyor…': 'Preparing…',
    'Davet gönderilemedi. İnterneti kontrol et.': 'Invite could not be sent. Check your internet.',
    'Davet gitmedi': 'Invite did not go through',
    'Çalıyor… Kabul bekleniyor': 'Ringing… Waiting for an answer',
    'Arama açılmadı': 'Call did not open',
    'Arama kurulamadı. Tekrar dene.': 'Call could not be set up. Try again.',
    'Kabul gönderilemedi. İnterneti kontrol et.': 'Accept could not be sent. Check your internet.',
    'Bağlanıyor…': 'Connecting…',
    'Görüşme açık': 'Call is live',
    'Bağlantı zayıf…': 'Weak connection…',
    'Bağlantı kurulamadı. Tekrar dene.': 'Connection failed. Try again.',
    'Katılımcı': 'Participant',
    'Odaya katılınıyor…': 'Joining room…',
    'Oda dolu · en fazla 4 kişi': 'Room is full · max 4 people',
    'Oda kapandı': 'Room closed',
    'Odaya bağlanılamadı': 'Could not connect to the room',
    'Oda bulunamadı. Kodu kontrol et.': 'Room not found. Check the code.',
    'Oda kodu en az 4 rakam': 'Room code needs at least 4 digits',
    'Önce odaya bağlan': 'Connect to the room first',
    'Kod kopyalandı': 'Code copied',
    'Konferans kodu kopyalandı': 'Conference code copied',
    'Mikrofon bulunamadı': 'Microphone not found',
    'Mikrofon açık': 'Microphone on',
    'Mikrofon kapalı': 'Microphone off',
    'Kamera bulunamadı': 'Camera not found',
    'Kamera açık': 'Camera on',
    'Kamera kapalı': 'Camera off',
    'Toplantı notları': 'Meeting notes',
    'Yeni belge': 'New document',
    'Bulut': 'Cloud',
    'Bulut dosyaları': 'Cloud files',
    'Bulut anahtarı': 'Cloud key',
    'Anahtar yok. Bulut sunucusuna DOCS_SECRET ekle.': 'No key. Add DOCS_SECRET to the cloud server.',
    'Bulut anahtarı kaydedildi': 'Cloud key saved',
    'Buluttan yükle': 'Upload to cloud',
    'Dosya seç': 'Choose file',
    'Bulutta dosya yok': 'No files in the cloud',
    'Yükleniyor…': 'Uploading…',
    'İndiriliyor…': 'Downloading…',
    'Buluta yüklendi': 'Uploaded to the cloud',
    'Buluta yüklenemedi': 'Could not upload to the cloud',
    'Bulut bağlantısı yok': 'No cloud connection',
    'Paylaş': 'Share',
    'Bağlantı kopyalandı': 'Link copied',
    'Kaldır': 'Remove',
    'Adsız belge': 'Untitled document',
    'az önce': 'just now',
    'az önce kaydedildi': 'saved just now',
    'Belge kaydedildi (yalnız bu cihaz)': 'Document saved (this device only)',
    'Kimlik': 'Identity',
    'Kullanıcı adı adres, cihaz parmak izi kimlik': 'Username is the address, device fingerprint is the identity',
    'Bağlantı': 'Connection',
    'WebRTC · DTLS ile şifreli': 'Encrypted with WebRTC · DTLS',
    'Mesaj kaydı': 'Message history',
    'Yalnız bu iki cihazda': 'On these two devices only',
    'Sunucu': 'Server',
    'İçerik görmez, kayıt tutmaz': 'Does not see content, keeps no logs',
    'Çevrimdışı mesaj': 'Offline messages',
    'Yok: iki taraf da açık olmalı': 'None: both sides must be online',
    '❤️ Beğendin': '❤️ Liked',
    '🤍 Beğen': '🤍 Like',
    'Aç ↗': 'Open ↗',
    'Kaldır': 'Remove',
    "Kanka'na paylaş": 'Share with a friend',
    'Yorum yaz…': 'Write a comment…',
    'Yorum yaz': 'Write a comment',
    'Henüz video yok': 'No videos yet',
    'Yukarıdaki kutuya TikTok, YouTube, Instagram, Facebook veya X video linkini yapıştır. Video burada otomatik oynar; altına yorum yazabilir, emoji ile tepki verebilirsin.': 'Paste a TikTok, YouTube, Instagram, Facebook or X video link into the box above. The video plays here automatically; you can comment below and react with emoji.',
    'Ekleniyor…': 'Adding…',
    'Facebook linki açılamadı. Videoyu tarayıcıda açıp adres çubuğundaki linki yapıştır': 'The Facebook link could not be opened. Open the video in the browser and paste the link from the address bar',
    'Desteklenen video linki yapıştır: TikTok, YouTube, Instagram, Facebook veya X': 'Paste a supported video link: TikTok, YouTube, Instagram, Facebook or X',
    'Bu video akışta zaten var': 'This video is already in the feed',
    'Akışa eklendi': 'Added to the feed',
    'Bildirim kapalı': 'Notifications off',
    'Bildirim açık': 'Notifications on',
    'Bu tarayıcı bildirimi desteklemiyor': 'This browser does not support notifications',
    'Kayıt olmadı': 'Could not register',
    'Bildirimler açık': 'Notifications are on',
    'Bildirim kaydı yapılamadı': 'Notification registration failed',
    'Bildirim açılamadı': 'Notifications could not be enabled',
    'Bildirim izni verilmedi': 'Notification permission not granted',
    'Ad en az 3 karakter olmalı.': 'Name must be at least 3 characters.',
    "Kanka'ya hoş geldin": 'Welcome to Kanka',
    'Anonim kullanıcı adını yaz. Ad yazmadan uygulama açılmaz.': 'Enter your anonymous username. The app will not open without a name.',
    'Anonim kullanıcı adı zorunlu. Ad yazmadan uygulama açılmaz.': 'Anonymous username is required. The app will not open without a name.',
    'Kullanıcı adını yaz': 'Enter your username',
    'Bu kullanıcı adı şu an başka bir cihazda açık. Başka bir ad seçin.': 'This username is open on another device right now. Choose another name.',
    'Arka plan: açık (kilit ekranında bildirim gelir)': 'Background: on (alerts appear on the lock screen)',
    'Arka plan: bildirim izni verilmedi': 'Background: notification permission not granted',
    'Arka plan: servis bekleniyor': 'Background: service starting',
    'Bu özellik APK içinde çalışır': 'This feature works in the APK',
    'Deneme bildirimi gönderildi': 'Test notification sent',
    'Bağlantı kopyalandı': 'Link copied',
    'Kanka: şifreli sohbet ve görüntülü arama': 'Kanka: encrypted chat and video calls',
    'Kanka konferansı': 'Kanka conference',
    'İstek gönder': 'Send request',
    'İstek gönderildi': 'Request sent',
    'İstek gönderilemedi': 'Request could not be sent',
    'Gönderildi': 'Sent',
    'Tekrar dene': 'Try again',
    'En az 3 karakter yazın.': 'Type at least 3 characters.',
    'Bu sizin adınız.': 'This is your own name.',
    'Aranıyor…': 'Searching…',
    'Sohbet bulunamadı': 'Chat not found',
    'Ses bulunamadı': 'Audio not found',
    'Ses oynatılamadı': 'Audio could not be played',
    'Sesli mesajı oynat': 'Play voice message',
    'Sesli mesajı duraklat': 'Pause voice message',
    'Sesli mesajı sarmak için dokun veya sürükle': 'Tap or drag to seek the voice message',
    'sesli mesaj': 'voice message',
    'medya bulunamadı': 'media not found',
    'Orijinal mesaj bulunamadı': 'Original message not found',
    'Mesaj işlemleri': 'Message actions',
    'yükleniyor…': 'loading…',
    'Henüz kişi yok. Yukarıdan ara.': 'No contacts yet. Search above.',
    'Tüm sohbetler gizli. PIN ile aç.': 'All chats are hidden. Open with PIN.',
    'çevrimiçi': 'online',
    'çevrimdışı': 'offline',
    'Turkuaz': 'Turquoise',
    'Deniz': 'Sea',
    'Gece': 'Night',
    'Kum': 'Sand',
    'Gül': 'Rose',
    'Leylak': 'Lilac',
    'Kiraz': 'Cherry',
    'Şeftali': 'Peach',
  },
  fr: {
    'Kanka — eşler arası sohbet': 'Kanka — discussion pair à pair',
    'Anonim · Güvenli · Eşler arası': 'Anonyme · Sécurisé · Pair à pair',
    'Telefon numarası istemez. Anonim kimliğinle sohbet et, görüntülü ve sesli görüş.': 'Aucun numéro de téléphone. Discutez avec votre identité anonyme, passez des appels vidéo et audio.',
    'Anonim kayıt': 'Inscription anonyme',
    'Telefon numarası istemez. Anonim bilgilerle başla.': 'Aucun numéro demandé. Commencez avec des informations anonymes.',
    'Sohbet & görüşme': 'Discussion et appels',
    'Yazılı sohbet, görüntülü ve sesli görüşmeler.': 'Discussions écrites, appels vidéo et audio.',
    'Sosyal Akış': 'Fil social',
    'Kankanla TikTok, YouTube, Instagram, Facebook ve X videolarını paylaş.': 'Partagez des vidéos TikTok, YouTube, Instagram, Facebook et X avec votre ami.',
    'Belgeler': 'Documents',
    'PDF, video ve APK dosyalarını ücretsiz bulut hizmetiyle sakla.': 'Stockez des PDF, vidéos et APK avec le service cloud gratuit.',
    'Gizlilik & favoriler': 'Confidentialité et favoris',
    'Sohbetleri PIN ile gizle, sevdiklerini favoriye ekle.': 'Masquez des discussions avec un code PIN et ajoutez vos favoris.',
    'tarafından üretilmiştir.': 'a créé cette application.',
    'Kopyalama suçtur.': 'La copie est un délit.',
    "Kanka'ya hoş geldin": 'Bienvenue sur Kanka',
    'Kimlik bir anahtar çiftidir. Sunucu yoktur. Adın aynı zamanda adresindir; başka biri aynı adı kullanıyorsa sana ulaşamaz.': "Votre identité est une paire de clés. Il n'y a pas de serveur. Votre nom est aussi votre adresse ; si quelqu'un d'autre utilise le même nom, il ne peut pas vous joindre.",
    'Anonim kullanıcı adı': 'Pseudo anonyme',
    'Parmak izi (cihaz anahtarı)': "Empreinte (clé de l'appareil)",
    'Tema': 'Thème',
    'Başla': 'Commencer',
    'Veriler yalnız bu cihazda kalır. Sohbetler sunucuya yazılmaz.': 'Les données restent sur cet appareil. Les discussions ne sont pas envoyées à un serveur.',
    'APK indir · Android (v2.14)': "Télécharger l'APK · Android (v2.14)",
    'Sohbetler': 'Discussions',
    'Medya': 'Média',
    'kullanıcı adı yaz': 'écrire un pseudo',
    'görüşme açık': 'appel en cours',
    'bekleniyor': 'en attente',
    'bağlanıyor': 'connexion',
    'bağlanıyor…': 'connexion…',
    'ad kullanımda': 'nom déjà utilisé',
    'bağlantı hatası': 'erreur de connexion',
    'İstekler': 'Demandes',
    'Kişiler': 'Contacts',
    'Gizli sohbetler': 'Discussions masquées',
    'Sohbete uzun bas: favori veya gizle': 'Appui long sur un chat : favori ou masquer',
    'Temalar': 'Thèmes',
    'Ayarlar': 'Paramètres',
    'Dil': 'Langue',
    'Renk': 'Couleur',
    'Seçtiğin dil tüm ekranlarda geçerli olur ve bu cihazda saklanır.': "La langue choisie s'applique à tous les écrans et est enregistrée sur cet appareil.",
    'Profili düzenle': 'Modifier le profil',
    'Görünen ad ve fotoğraf': 'Nom affiché et photo',
    'Bildirimleri aç': 'Activer les notifications',
    'Kapalıyken mesaj haber ver': 'Alerter des messages quand fermé',
    'Bildirimi dene': 'Tester la notification',
    'Deneme bildirimi gönder': 'Envoyer une notification test',
    'Arka planda çalışma izni': 'Autorisation en arrière-plan',
    'Pil izni ver, bildirimler kesilmesin': 'Autoriser la batterie pour garder les alertes',
    'APK indir': "Télécharger l'APK",
    'Android uygulaması (v2.14)': 'Application Android (v2.14)',
    'Paylaş': 'Partager',
    'Bağlantıyı arkadaşına gönder': 'Envoyer le lien à un ami',
    'Çıkış yap': 'Se déconnecter',
    'Bu cihazdan çık': 'Quitter cet appareil',
    'Solda bir kullanıcı adı ara, arkadaşlık isteği gönder. Sohbet ve arama doğrudan iki cihaz arasında kurulur.': 'Cherchez un pseudo à gauche et envoyez une demande. Les discussions et appels passent directement entre deux appareils.',
    'Konferans aç': 'Ouvrir une conférence',
    'doğrudan bağlantı': 'connexion directe',
    'Sohbet': 'Discussion',
    'Bilgi': 'Infos',
    'Mesajı düzenliyorsun': 'Modification du message',
    'Vazgeç': 'Annuler',
    'Yanıt:': 'Réponse :',
    'Gönder': 'Envoyer',
    'Kaydet': 'Enregistrer',
    'Sesli mesaj': 'Message vocal',
    'Sesli mesaj kaydet': 'Enregistrer un message vocal',
    'Sesli ara': 'Appel audio',
    'Görüntülü ara': 'Appel vidéo',
    'Sohbet menüsü': 'Menu du chat',
    'Dosya ekle': 'Joindre un fichier',
    'Kamera': 'Caméra',
    'Geri': 'Retour',
    '📷 Fotoğraf çek': '📷 Prendre une photo',
    '🎥 Video çek': '🎥 Filmer',
    'Ses kaydı… (en fazla 90 sn)': 'Enregistrement… (90 s max)',
    'İptal': 'Annuler',
    'Ekle': 'Ajouter',
    'Video sessiz başlar; sesi videonun içinden açabilirsin.': 'La vidéo démarre sans son ; activez le son dans la vidéo.',
    'yalnız bu cihazda': 'cet appareil uniquement',
    'Liste': 'Liste',
    'Mesajlar yalnız iki cihazda saklanır. Sunucuda kopya yoktur. Bağlantı WebRTC ile şifrelenir.': 'Les messages sont stockés sur les deux appareils uniquement. Aucune copie sur un serveur. La connexion est chiffrée avec WebRTC.',
    'Konferans': 'Conférence',
    'En fazla 4 kişi': "Jusqu'à 4 personnes",
    'Aynı oda kodunu 4 kişiye kadar girin. Herkes birbirini doğrudan görür ve duyar. Sunucu görüntüyü taşımaz.': "Jusqu'à 4 personnes saisissent le même code de salle. Chacun voit et entend les autres directement. Le serveur ne transporte pas la vidéo.",
    'Oda kodu': 'Code de la salle',
    'Bağlan': 'Rejoindre',
    'Sadece ses': 'Audio seulement',
    'İlk bağlanan odayı açar. Diğerleri aynı kodla katılır. En fazla 4 kişi.': 'Le premier connecté ouvre la salle. Les autres rejoignent avec le même code. 4 personnes max.',
    'Sen': 'Vous',
    'Bekleniyor…': 'En attente…',
    'Oda hazırlanıyor…': 'Préparation de la salle…',
    'Kopyala': 'Copier',
    'Mikrofon': 'Microphone',
    'Kapat': 'Raccrocher',
    'arkadaşlık isteği gönderdi': "a envoyé une demande d'ami",
    'Sesli arama': 'Appel audio',
    'Görüntülü arama': 'Appel vidéo',
    'Video kaydı ·': 'Enregistrement vidéo ·',
    'Kamerayı çevir': 'Changer de caméra',
    'Fotoğraf çek': 'Prendre une photo',
    'Fotoğraf seç': 'Choisir une photo',
    'Fotoğrafı kaldır': 'Retirer la photo',
    'Fotoğrafı sürükleyip kaydır. Çubukla veya iki parmakla yakınlaştır.': 'Faites glisser la photo pour la déplacer. Zoomez avec le curseur ou deux doigts.',
    'Görünen ad (isteğe bağlı)': 'Nom affiché (facultatif)',
    'Kanka adın değişmez. Görünen ad ve fotoğrafın sohbette ve aramalarda görünür.': 'Votre nom Kanka ne change pas. Votre nom affiché et votre photo apparaissent dans les discussions et les recherches.',
    'sohbet': 'discussion',
    '☆ Favoriye al': '☆ Ajouter aux favoris',
    '★ Favoriden çıkar': '★ Retirer des favoris',
    'Sohbeti gizle': 'Masquer la discussion',
    'Gizliliği kaldır': 'Afficher',
    'Sohbeti sil': 'Supprimer la discussion',
    'Emin misin? Sohbeti sil': 'Sûr ? Supprimer la discussion',
    'Mesaj': 'Message',
    'Bu mesaj sende.': 'Ce message est le vôtre.',
    'Yanıtla': 'Répondre',
    'Emoji ile yanıtla': 'Répondre avec un emoji',
    'GIF ile yanıtla': 'Répondre avec un GIF',
    'Düzenle': 'Modifier',
    'Mesajı sil': 'Supprimer le message',
    'Tüm mesajlarımı sil': 'Supprimer tous mes messages',
    'Eş ağı': 'Réseau pair à pair',
    'Kayıtlar eşlerde ve taşıyıcıda durur; sunucu içeriği okuyamaz, istek sınırı yoktur.': "Les enregistrements restent sur les pairs/relais comme dans le réseau pair à pair de Kanka ; le serveur ne peut pas lire le contenu et il n'y a pas de limite de requêtes.",
    'PIN gir': 'Saisir le PIN',
    '4 rakam gir.': 'Saisissez 4 chiffres.',
    'Tamam': 'OK',
    'Kanka hakkında': 'À propos de Kanka',
    'Kanka: sohbet, görüntülü görüşme, sosyal akış ve belgeler tanıtım görseli': 'Image de présentation de Kanka : discussion, appels vidéo, fil social et documents',
    'Yeni ad üret': 'Générer un nouveau nom',
    'Profil': 'Profil',
    'Bul': 'Chercher',
    'Yeni kod': 'Nouveau code',
    'Reddet': 'Refuser',
    'Kabul et': 'Accepter',
    'Fotoğraf': 'Photo',
    'Profil fotoğrafını kırp': 'Recadrer la photo de profil',
    'Yakınlaştır': 'Zoom',
    'Örn. Kanka Ali': 'Ex. Kanka Ali',
    'Video linkini yapıştır…': 'Collez le lien vidéo…',
    'Video linki': 'Lien vidéo',
    'Paylaş': 'Partager',
    'Kanka uygulamasıyla sosyal akışa video linki gönder': 'Envoyer un lien vidéo au fil social via l’application Kanka',
    'Uygulama bulunamadı': 'Application introuvable',
    'Yapıştır': 'Coller',
    'Linki yapıştır': 'Coller le lien',
    'Uygulamadan paylaş': 'Partager depuis l’application',
    'Bu düğme yalnız Kanka uygulamasında çalışır': 'Ce bouton ne fonctionne que dans l’application Kanka',
    'Arkadaş ekleyince video akışa eklenecek': 'La vidéo sera ajoutée au fil dès que vous aurez un ami',
    'Önce bir kişiyle sohbet aç': 'Ouvrez d’abord une discussion',
    "Instagram'da Paylaş → Bağlantıyı kopyala → Kanka. Video burada sosyal akışa eklenir.": 'Dans Instagram : Partager → Copier le lien → Kanka. La vidéo est ajoutée au fil social ici.',
    'Panoya erişilemedi. Linki kutuya yapıştır': 'Impossible de lire le presse-papiers. Collez le lien dans la case',
    'Linki yapıştır, kankanla paylaş': 'Collez un lien, partagez-le avec votre ami',
    'Yazmaya başla…': 'Commencez à écrire…',
    /* --- notifications et alertes --- */
    'Favorilere eklendi': 'Ajouté aux favoris',
    'Favoriden çıkarıldı': 'Retiré des favoris',
    'Gizlilik kaldırıldı': 'Discussion affichée',
    'Sohbet gizlendi': 'Discussion masquée',
    'Sohbet silindi': 'Discussion supprimée',
    'Gizli sohbette yeni mesaj': 'Nouveau message dans une discussion masquée',
    'yeni mesaj': 'nouveau message',
    'PIN oluştur': 'Créer un code PIN',
    'PIN oluşturuldu': 'Code PIN créé',
    'Aynı PIN’i tekrar gir.': 'Saisissez à nouveau le même code PIN.',
    'PIN’ler aynı değil. Yeni PIN gir.': 'Les codes PIN ne correspondent pas. Saisissez un nouveau code.',
    'PIN yanlış. Tekrar dene.': 'Code PIN incorrect. Réessayez.',
    'Sohbeti gizlemek için 4 rakamlı bir PIN belirle.': 'Définissez un code PIN à 4 chiffres pour masquer la discussion.',
    'Gizli sohbetleri görmek için PIN’i gir.': 'Saisissez le code PIN pour voir les discussions masquées.',
    'Yıldız': 'Étoile',
    'GIF gönderilemedi': "Impossible d'envoyer le GIF",
    'Bu mesaj sende. Sadece sen silebilir veya düzeltebilirsin.': 'Ce message est le vôtre. Vous seul pouvez le supprimer ou le modifier.',
    'Bu mesaj karşı taraftan. Yanıtlayabilirsin.': "Ce message vient de l'autre personne. Vous pouvez répondre.",
    'Mesajlar uçtan uca şifreli · sunucu okuyamaz': 'Messages chiffrés de bout en bout · le serveur ne peut pas les lire',
    'Taşıyıcı sunucu şu an yok. Mesajlar doğrudan eşten eşe gider; eş çevrimdışıysa bu cihazda bekler.': "Le serveur relais est indisponible. Les messages passent directement de pair à pair ; si le pair est hors ligne, ils attendent sur cet appareil.",
    'Silinecek mesajın yok': "Vous n'avez aucun message à supprimer",
    'Mesajların silindi': 'Vos messages ont été supprimés',
    'Mesaj silindi': 'Message supprimé',
    'Önce bir sohbet seç': "Choisissez d'abord une discussion",
    'Sadece fotoğraf veya video eklenebilir': 'Seules des photos ou vidéos peuvent être ajoutées',
    'Sadece video seç': 'Choisissez uniquement une vidéo',
    'Video çok büyük (en fazla 8 MB)': 'Vidéo trop volumineuse (8 Mo max)',
    'Video açılamadı': "Impossible d'ouvrir la vidéo",
    'Video gönderiliyor…': 'Envoi de la vidéo…',
    'Sadece resim seç': 'Choisissez uniquement une image',
    'Resim açılamadı': "Impossible d'ouvrir l'image",
    '📷 Fotoğraf': '📷 Photo',
    'Başka fotoğraf seç': 'Choisir une autre photo',
    'Fotoğrafı değiştir': 'Changer la photo',
    'Değişiklik yok': 'Aucune modification',
    'Profil kaydedildi': 'Profil enregistré',
    'Bu cihaz ses kaydını desteklemiyor': "Cet appareil ne peut pas enregistrer l'audio",
    'Mikrofon izni gerekli': 'Autorisation du microphone requise',
    'Ses kaydı başlatılamadı': "Impossible de démarrer l'enregistrement audio",
    'Kayıt boş': 'Enregistrement vide',
    'Bu cihaz kamerayı desteklemiyor': 'Cet appareil ne prend pas en charge la caméra',
    'Kamera izni gerekli': 'Autorisation de la caméra requise',
    'Kamera henüz hazır değil, biraz bekle': "La caméra n'est pas encore prête, patientez",
    'Bu cihazda ikinci kamera yok': "Cet appareil n'a pas de deuxième caméra",
    'Bu cihaz video kaydını desteklemiyor': 'Cet appareil ne peut pas enregistrer de vidéo',
    'Kayıt sırasında kamera değişmez': "Impossible de changer de caméra pendant l'enregistrement",
    'Video kaydı başlatılamadı': "Impossible de démarrer l'enregistrement vidéo",
    'Video çok büyük, daha kısa dene': 'Vidéo trop volumineuse, essayez plus court',
    'Kişi çevrimdışı. Arama için uygulaması açık olmalı.': "La personne est hors ligne. Son application doit être ouverte pour recevoir un appel.",
    'Hazırlanıyor…': 'Préparation…',
    'Davet gönderilemedi. İnterneti kontrol et.': "Impossible d'envoyer l'invitation. Vérifiez votre connexion.",
    'Davet gitmedi': "L'invitation n'est pas partie",
    'Çalıyor… Kabul bekleniyor': 'Sonnerie… En attente de réponse',
    'Arama açılmadı': "L'appel ne s'est pas ouvert",
    'Arama kurulamadı. Tekrar dene.': "Impossible d'établir l'appel. Réessayez.",
    'Kabul gönderilemedi. İnterneti kontrol et.': "Impossible d'envoyer l'acceptation. Vérifiez votre connexion.",
    'Bağlanıyor…': 'Connexion…',
    'Görüşme açık': 'Appel en cours',
    'Bağlantı zayıf…': 'Connexion faible…',
    'Bağlantı kurulamadı. Tekrar dene.': 'Connexion impossible. Réessayez.',
    'Katılımcı': 'Participant',
    'Odaya katılınıyor…': 'Connexion à la salle…',
    'Oda dolu · en fazla 4 kişi': 'Salle pleine · 4 personnes max',
    'Oda kapandı': 'Salle fermée',
    'Odaya bağlanılamadı': 'Impossible de rejoindre la salle',
    'Oda bulunamadı. Kodu kontrol et.': 'Salle introuvable. Vérifiez le code.',
    'Oda kodu en az 4 rakam': 'Le code de la salle doit avoir au moins 4 chiffres',
    'Önce odaya bağlan': "Rejoignez d'abord la salle",
    'Kod kopyalandı': 'Code copié',
    'Konferans kodu kopyalandı': 'Code de la conférence copié',
    'Mikrofon bulunamadı': 'Microphone introuvable',
    'Mikrofon açık': 'Microphone activé',
    'Mikrofon kapalı': 'Microphone désactivé',
    'Kamera bulunamadı': 'Caméra introuvable',
    'Kamera açık': 'Caméra activée',
    'Kamera kapalı': 'Caméra désactivée',
    'Toplantı notları': 'Notes de réunion',
    'Yeni belge': 'Nouveau document',
    'Bulut': 'Cloud',
    'Bulut dosyaları': 'Fichiers cloud',
    'Bulut anahtarı': 'Clé cloud',
    'Anahtar yok. Bulut sunucusuna DOCS_SECRET ekle.': 'Pas de clé. Ajoute DOCS_SECRET au serveur cloud.',
    'Bulut anahtarı kaydedildi': 'Clé cloud enregistrée',
    'Buluttan yükle': 'Envoyer vers le cloud',
    'Dosya seç': 'Choisir un fichier',
    'Bulutta dosya yok': 'Aucun fichier dans le cloud',
    'Yükleniyor…': 'Envoi…',
    'İndiriliyor…': 'Téléchargement…',
    'Buluta yüklendi': 'Envoyé vers le cloud',
    'Buluta yüklenemedi': 'Échec de l’envoi',
    'Bulut bağlantısı yok': 'Pas de connexion cloud',
    'Paylaş': 'Partager',
    'Bağlantı kopyalandı': 'Lien copié',
    'Kaldır': 'Retirer',
    'Adsız belge': 'Document sans titre',
    'az önce': "à l'instant",
    'az önce kaydedildi': "enregistré à l'instant",
    'Belge kaydedildi (yalnız bu cihaz)': 'Document enregistré (cet appareil uniquement)',
    'Kimlik': 'Identité',
    'Kullanıcı adı adres, cihaz parmak izi kimlik': "Le pseudo est l'adresse, l'empreinte de l'appareil est l'identité",
    'Bağlantı': 'Connexion',
    'WebRTC · DTLS ile şifreli': 'Chiffré avec WebRTC · DTLS',
    'Mesaj kaydı': 'Historique des messages',
    'Yalnız bu iki cihazda': 'Sur ces deux appareils uniquement',
    'Sunucu': 'Serveur',
    'İçerik görmez, kayıt tutmaz': 'Ne voit pas le contenu, ne garde aucun journal',
    'Çevrimdışı mesaj': 'Messages hors ligne',
    'Yok: iki taraf da açık olmalı': 'Aucun : les deux côtés doivent être en ligne',
    '❤️ Beğendin': '❤️ Aimé',
    '🤍 Beğen': "🤍 J'aime",
    'Aç ↗': 'Ouvrir ↗',
    'Kaldır': 'Retirer',
    "Kanka'na paylaş": 'Partager avec un ami',
    'Yorum yaz…': 'Écrire un commentaire…',
    'Yorum yaz': 'Écrire un commentaire',
    'Henüz video yok': 'Aucune vidéo',
    'Yukarıdaki kutuya TikTok, YouTube, Instagram, Facebook veya X video linkini yapıştır. Video burada otomatik oynar; altına yorum yazabilir, emoji ile tepki verebilirsin.': 'Collez un lien vidéo TikTok, YouTube, Instagram, Facebook ou X dans la case ci-dessus. La vidéo se lit ici automatiquement ; vous pouvez commenter et réagir avec des emojis.',
    'Ekleniyor…': 'Ajout…',
    'Facebook linki açılamadı. Videoyu tarayıcıda açıp adres çubuğundaki linki yapıştır': "Le lien Facebook n'a pas pu être ouvert. Ouvrez la vidéo dans le navigateur et collez le lien de la barre d'adresse",
    'Desteklenen video linki yapıştır: TikTok, YouTube, Instagram, Facebook veya X': 'Collez un lien vidéo pris en charge : TikTok, YouTube, Instagram, Facebook ou X',
    'Bu video akışta zaten var': 'Cette vidéo est déjà dans le fil',
    'Akışa eklendi': 'Ajouté au fil',
    'Bildirim kapalı': 'Notifications désactivées',
    'Bildirim açık': 'Notifications activées',
    'Bu tarayıcı bildirimi desteklemiyor': 'Ce navigateur ne prend pas en charge les notifications',
    'Kayıt olmadı': 'Inscription échouée',
    'Bildirimler açık': 'Notifications activées',
    'Bildirim kaydı yapılamadı': "Échec de l'enregistrement des notifications",
    'Bildirim açılamadı': "Impossible d'activer les notifications",
    'Bildirim izni verilmedi': 'Autorisation de notification refusée',
    'Ad en az 3 karakter olmalı.': 'Le nom doit contenir au moins 3 caractères.',
    'Bu kullanıcı adı şu an başka bir cihazda açık. Başka bir ad seçin.': "Ce pseudo est déjà ouvert sur un autre appareil. Choisissez un autre nom.",
    'Arka plan: açık (kilit ekranında bildirim gelir)': "Arrière-plan : actif (alertes sur l'écran verrouillé)",
    'Arka plan: bildirim izni verilmedi': "Arrière-plan : autorisation de notification refusée",
    'Arka plan: servis bekleniyor': 'Arrière-plan : service en attente',
    'Bu özellik APK içinde çalışır': "Cette fonction ne marche que dans l'APK",
    'Deneme bildirimi gönderildi': 'Notification test envoyée',
    'Bağlantı kopyalandı': 'Lien copié',
    'Kanka: şifreli sohbet ve görüntülü arama': 'Kanka : discussion chiffrée et appels vidéo',
    'Kanka konferansı': 'Conférence Kanka',
    'İstek gönder': 'Envoyer la demande',
    'İstek gönderildi': 'Demande envoyée',
    'İstek gönderilemedi': 'Demande non envoyée',
    'Gönderildi': 'Envoyé',
    'Tekrar dene': 'Réessayer',
    'En az 3 karakter yazın.': 'Saisissez au moins 3 caractères.',
    'Bu sizin adınız.': "C'est votre propre nom.",
    'Aranıyor…': 'Recherche…',
    'Sohbet bulunamadı': 'Discussion introuvable',
    'Ses bulunamadı': 'Audio introuvable',
    'Ses oynatılamadı': "Impossible de lire l'audio",
    'Sesli mesajı oynat': 'Lire le message vocal',
    'Sesli mesajı duraklat': 'Mettre le message vocal en pause',
    'Sesli mesajı sarmak için dokun veya sürükle': 'Touchez ou faites glisser pour avancer dans le message vocal',
    'sesli mesaj': 'message vocal',
    'medya bulunamadı': 'média introuvable',
    'Orijinal mesaj bulunamadı': "Message d'origine introuvable",
    'Mesaj işlemleri': 'Actions du message',
    'yükleniyor…': 'chargement…',
    'Henüz kişi yok. Yukarıdan ara.': 'Aucun contact. Cherchez ci-dessus.',
    'Tüm sohbetler gizli. PIN ile aç.': 'Toutes les discussions sont masquées. Ouvrez avec le PIN.',
    'çevrimiçi': 'en ligne',
    'çevrimdışı': 'hors ligne',
    'Turkuaz': 'Turquoise',
    'Deniz': 'Mer',
    'Gece': 'Nuit',
    'Kum': 'Sable',
    'Gül': 'Rose',
    'Leylak': 'Lilas',
    'Kiraz': 'Cerise',
    'Şeftali': 'Pêche',
  },
};

/* Kalıplı metinler: [Türkçe desen, İngilizce, Fransızca]. Yakalanan parçalar $1, $2 ile korunur. */
const I18N_RULES = [
  [/^(.+) isteği kabul etti$/, '$1 accepted the request', '$1 a accepté la demande'],
  [/^(.+) isteği reddetti$/, '$1 rejected the request', '$1 a refusé la demande'],
  [/^(.+) aramayı reddetti$/, '$1 declined the call', "$1 a refusé l'appel"],
  [/^(.+) eklendi · yanıt bekliyor$/, '$1 added · waiting for reply', '$1 ajouté · en attente de réponse'],
  [/^(.+) eklendi$/, '$1 added', '$1 ajouté'],
  [/^(.+) bir (.+) videosu ekledi$/, '$1 added a $2 video', '$1 a ajouté une vidéo $2'],
  [/^(.+) okudu$/, '$1 read it', "$1 l'a lu"],
  [/^(.+) · iletildi$/, '$1 · delivered', '$1 · remis'],
  [/^(.+): yeni mesaj$/, '$1: new message', '$1 : nouveau message'],
  [/^(.+) · sohbet$/, '$1 · chat', '$1 · discussion'],
  [/^“(.+)” sohbetini gizlemek için PIN’i gir\.$/, 'Enter the PIN to hide the chat with “$1”.', 'Saisissez le code PIN pour masquer la discussion avec « $1 ».'],
  [/^“(.+)” şu an bulunamadı\. Taşıyıcı sunucu kapalı; kişi uygulamayı açık tutuyorsa tekrar dene\.$/, '“$1” was not found right now. The relay server is down; if the person has the app open, try again.', '« $1 » est introuvable pour le moment. Le serveur relais est indisponible ; si la personne a l’application ouverte, réessayez.'],
  [/^“(.+)” bulunamadı\. Kişi en az bir kez giriş yapmış olmalı\.$/, '“$1” was not found. The person must have signed in at least once.', '« $1 » est introuvable. La personne doit s’être connectée au moins une fois.'],
  [/^zaten kişilerinde · (.+)$/, 'already in your contacts · $1', 'déjà dans vos contacts · $1'],
  [/^son görülme dün (.+)$/, 'last seen yesterday $1', 'vu hier à $1'],
  [/^son görülme (\d{2}\.\d{2}) (.+)$/, 'last seen $1 $2', 'vu le $1 à $2'],
  [/^son görülme (.+)$/, 'last seen $1', 'vu à $1'],
  [/^Tema: (.+)$/, 'Theme: $1', 'Thème : $1'],
  [/^Emoji (.+)$/, 'Emoji $1', 'Emoji $1'],
  [/^GIF (.+)$/, 'GIF $1', 'GIF $1'],
  [/^Oda açık · 1\/(\d+) kişi$/, 'Room open · 1/$1 person', 'Salle ouverte · 1/$1 personne'],
  [/^(\d+\/\d+) kişi · görüşme açık$/, '$1 people · call live', '$1 personnes · appel en cours'],
  [/^(\d+\/\d+) kişi · bekleniyor$/, '$1 people · waiting', '$1 personnes · en attente'],
  [/^Bağlantı hatası: (.+)$/, 'Connection error: $1', 'Erreur de connexion : $1'],
  [/^Bağlantı: (.+)$/, 'Link: $1', 'Lien : $1'],
  [/^Oda kodu: (.+)$/, 'Room code: $1', 'Code de la salle : $1'],
  [/^Kanka konferansına katıl\. Oda kodu: (\d+)/, 'Join the Kanka conference. Room code: $1', 'Rejoignez la conférence Kanka. Code de la salle : $1'],
  [/^Kanka konferansı · Oda kodu: (\d+)/, 'Kanka conference · Room code: $1', 'Conférence Kanka · Code de la salle : $1'],
  [/^🔒 Gizli sohbetler \((\d+)\)$/, '🔒 Hidden chats ($1)', '🔒 Discussions masquées ($1)'],
  [/^🔓 Gizli sohbetleri kilitle \((\d+)\)$/, '🔓 Lock hidden chats ($1)', '🔓 Verrouiller les discussions masquées ($1)'],
  [/^🎥 Video \((.+)\)$/, '🎥 Video ($1)', '🎥 Vidéo ($1)'],
  [/^🎤 Sesli mesaj \((.+)\)$/, '🎤 Voice message ($1)', '🎤 Message vocal ($1)'],
  [/^(\d{1,2}:\d{2}) · bekliyor$/, '$1 · pending', '$1 · en attente'],
  [/^(.+) · düzenlendi$/, '$1 · edited', '$1 · modifié'],
  [/^(.+) · yükleniyor…$/, '$1 · loading…', '$1 · chargement…'],
];

/* Türkçe bir metnin seçili dildeki karşılığını döndürür. */
function localize(text) {
  if (state.lang === 'tr' || !text) return text;
  const raw = String(text);
  const key = raw.trim().replace(/\s+/g, ' ');
  if (!key) return text;
  const dict = I18N[state.lang] || {};
  let out = null;
  if (Object.prototype.hasOwnProperty.call(dict, key)) {
    out = dict[key];
  } else {
    for (const [pattern, en, fr] of I18N_RULES) {
      if (pattern.test(key)) {
        out = key.replace(pattern, state.lang === 'fr' ? fr : en);
        break;
      }
    }
  }
  if (out === null || out === undefined) return text;
  const lead = raw.match(/^\s*/)[0];
  const tail = raw.match(/\s*$/)[0];
  return lead + out + tail;
}

/* DOM'u yerinde çevir: metin düğümleri ve placeholder/title/aria-label.
   Özgün Türkçe metin saklanır; böylece dil değişince her şey yeniden çevrilir. */
const i18nText = new WeakMap();
const i18nAttrs = new WeakMap();

function skipI18nText(node) {
  const el = node.nodeType === 3 ? node.parentElement : node;
  if (!el || !el.closest) return true;
  if (el.closest('.no-i18n, script, style, textarea, #doc-body, #doc-title, #profile-alias')) return true;
  // Mesaj balonunun kendi metni ve alıntı metni kullanıcı içeriğidir; çevrilmez.
  if (el.matches('.msg:not(.system), .cloud-reply')) return true;
  if (el.closest('.msg-name, .who strong, .peer-meta strong, #feed .feed-author')) return true;
  return false;
}

function localizeTextNode(node) {
  const current = node.nodeValue;
  if (!current || !current.trim()) return;
  if (skipI18nText(node)) return;
  let rec = i18nText.get(node);
  if (!rec) rec = { orig: current, out: current };
  else if (current !== rec.out && current !== rec.orig) rec.orig = current;
  const out = localize(rec.orig);
  rec.out = out;
  i18nText.set(node, rec);
  if (out !== current) node.nodeValue = out;
}

function localizeAttrs(el) {
  if (!el || el.nodeType !== 1) return;
  for (const name of ['placeholder', 'title', 'aria-label']) {
    if (!el.hasAttribute(name)) continue;
    const current = el.getAttribute(name);
    if (!current || !current.trim()) continue;
    let map = i18nAttrs.get(el);
    if (!map) { map = {}; i18nAttrs.set(el, map); }
    let rec = map[name];
    if (!rec) rec = { orig: current, out: current };
    else if (current !== rec.out && current !== rec.orig) rec.orig = current;
    const out = localize(rec.orig);
    rec.out = out;
    map[name] = rec;
    if (out !== current) el.setAttribute(name, out);
  }
}

function localizeTree(root) {
  if (!root) return;
  try {
    if (root.nodeType === 3) {
      localizeTextNode(root);
      return;
    }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      localizeTextNode(node);
      node = walker.nextNode();
    }
    if (root.nodeType === 1) localizeAttrs(root);
    if (root.querySelectorAll) {
      root.querySelectorAll('[placeholder], [title], [aria-label]').forEach(localizeAttrs);
    }
  } catch (error) { /* yok */ }
}

let i18nBusy = false;
const i18nObserver = new MutationObserver((mutations) => {
  if (i18nBusy) return;
  i18nBusy = true;
  try {
    for (const m of mutations) {
      if (m.type === 'childList') {
        m.addedNodes.forEach((n) => {
          if (n.nodeType === 3) localizeTextNode(n);
          else if (n.nodeType === 1) localizeTree(n);
        });
      } else if (m.type === 'characterData') {
        localizeTextNode(m.target);
      } else if (m.type === 'attributes') {
        localizeAttrs(m.target);
      }
    }
  } finally {
    i18nBusy = false;
  }
});

function watchLanguage() {
  if (!document.body || watchLanguage.done) return;
  watchLanguage.done = true;
  i18nObserver.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['placeholder', 'title', 'aria-label'],
  });
}

/* Seçilen dili tüm ekrana uygula; seçim cihazda saklanır. */
function applyLang(code) {
  const lang = LANGS[code] ? code : 'tr';
  state.lang = lang;
  document.documentElement.lang = lang;
  saveProfile({ lang });
  const info = LANGS[lang];
  updateHiddenBtn();
  syncSendMode();
  const current = $('#prefs-lang-code');
  if (current) current.textContent = `${info.short} ${info.flag}`;
  const sub = $('#prefs-lang-sub');
  if (sub) sub.textContent = `${info.name} · ${info.country}`;
  const railFlag = $('#rail-lang-flag');
  if (railFlag) railFlag.textContent = info.flag;
  const railCode = $('#rail-lang-code');
  if (railCode) railCode.textContent = info.short;
  const railLang = $('#rail-lang');
  if (railLang) {
    const label = `${info.name} · ${info.country}`;
    railLang.setAttribute('title', label);
    railLang.setAttribute('aria-label', label);
  }
  $$('.lang-btn').forEach((b) => {
    const on = b.dataset.lang === lang;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', String(on));
  });
  document.title = localize('Kanka — eşler arası sohbet');
  localizeTree(document.documentElement);
  if (state.me && state.me.name && state.peerName && $('#convo') && !$('#convo').hidden) {
    // Dile göre yalnız metinler değişir; listeyi baştan çizme, kaydırma bozulmasın.
    const box = $('#messages');
    if (box && box.dataset.friend === state.peerName) {
      localizeTree(box);
      stickBottom(box);
    } else {
      renderMessages(state.peerName);
    }
  }
}

/* ---------- kalıcı ayar ---------- */
function loadProfile() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY)) || {};
  } catch {
    return {};
  }
}
function saveProfile(patch) {
  localStorage.setItem(STORE_KEY, JSON.stringify({ ...loadProfile(), ...patch }));
}

/* ---------- durum ---------- */
const state = {
  me: { name: '', fp: '' },
  theme: 'turkuaz',
  lang: 'tr',
  peer: null,
  online: {},
  lastSeen: {},
  presence: {},
  presenceAt: 0,
  presenceSeenAt: {},
  friends: [],
  request: null,
  peerName: null,
  msgs: {},
  docs: {},
  feeds: {},
  perms: {},
  profile: { alias: '', photo: '' },
  profiles: {},
  favs: [],
  hidden: [],
  hiddenOpen: false,
  chatMenu: null,
  msgMenu: null,
  editing: null,
  reply: null,
  emojiReply: null,
  gifReply: null,
};

/* ---------- arkadaş ve mesaj deposu (yalnız yerel) ---------- */
const friendsKey = () => `kanka.friends.${state.me.name}`;
const msgsKey = (friend) => `kanka.msgs.${state.me.name}.${friend}`;

function loadFriends() {
  try {
    state.friends = JSON.parse(localStorage.getItem(friendsKey())) || [];
  } catch {
    state.friends = [];
  }
}
function saveFriends() {
  localStorage.setItem(friendsKey(), JSON.stringify(state.friends));
}
function isFriend(name) {
  return state.friends.includes(name);
}
function addFriend(name) {
  if (!name || name === state.me.name || isFriend(name)) return false;
  state.friends.push(name);
  saveFriends();
  renderPeers();
  // Yeni kişinin çevrimiçi durumunu hemen öğren.
  heartbeat();
  presenceSend([name], { hello: true });
  // Yeni kişinin anahtarını APK bildirim servisine de ver.
  friendJwk(name)
    .then((jwk) => (jwk ? pairKey(name, jwk) : null))
    .catch(() => {});
  // Bekleyen paylaşım linki varsa artık sohbete ekle.
  setTimeout(() => consumePendingFeed(name), 0);
  return true;
}

/* ---------- favori, gizli sohbet ve PIN ---------- */
const favsKey = () => `kanka.favs.${state.me.name}`;
const hiddenKey = () => `kanka.hidden.${state.me.name}`;
const pinKey = () => `kanka.pin.${state.me.name}`;

function loadLists() {
  try { state.favs = JSON.parse(localStorage.getItem(favsKey())) || []; } catch (error) { state.favs = []; }
  try { state.hidden = JSON.parse(localStorage.getItem(hiddenKey())) || []; } catch (error) { state.hidden = []; }
  if (!Array.isArray(state.favs)) state.favs = [];
  if (!Array.isArray(state.hidden)) state.hidden = [];
}
const isFav = (friend) => state.favs.includes(friend);
const isHidden = (friend) => state.hidden.includes(friend);
const saveFavs = () => localStorage.setItem(favsKey(), JSON.stringify(state.favs));
const saveHidden = () => localStorage.setItem(hiddenKey(), JSON.stringify(state.hidden));
const hasPin = () => Boolean(localStorage.getItem(pinKey()));

function toggleFav(friend) {
  if (isFav(friend)) {
    state.favs = state.favs.filter((f) => f !== friend);
    toast('Favoriden çıkarıldı');
  } else {
    state.favs.push(friend);
    toast('Favorilere eklendi');
  }
  saveFavs();
  renderPeers();
}

function hideChat(friend) {
  if (!isHidden(friend)) {
    state.hidden.push(friend);
    saveHidden();
  }
  if (state.peerName === friend) {
    clearFeedMedia();
    state.peerName = null;
    $('#convo').hidden = true;
    $('#empty').hidden = false;
    syncChatMode();
  }
  state.hiddenOpen = false;
  renderPeers();
  toast('Sohbet gizlendi');
}

function unhideChat(friend) {
  state.hidden = state.hidden.filter((f) => f !== friend);
  saveHidden();
  if (state.hidden.length === 0) state.hiddenOpen = false;
  renderPeers();
  toast('Gizlilik kaldırıldı');
}

/* Sohbeti ve içindeki tüm medyayı bu cihazdan sil. */
async function deleteChat(friend) {
  if (!friend) return;
  const list = loadMsgs(friend);
  const mediaIds = list.filter((m) => m.media).map((m) => m.id);
  try { localStorage.removeItem(msgsKey(friend)); } catch (error) { /* yok */ }
  state.msgs[friend] = [];
  for (const id of mediaIds) {
    await storeDel('media', id);
    await storeDel('parts', id);
  }
  try {
    const out = await storeAll('outbox');
    for (const item of out) {
      if (item && item.friend === friend) await storeDel('outbox', item.id);
    }
  } catch (error) { /* yok */ }
  if (isHidden(friend)) {
    state.hidden = state.hidden.filter((f) => f !== friend);
    saveHidden();
    if (state.hidden.length === 0) state.hiddenOpen = false;
  }
  const open = state.peerName === friend;
  closeChatMenu();
  closeMsgMenu();
  if (open) {
    cancelReply();
    if (state.editing && state.editing.friend === friend) cancelEdit();
    clearFeedMedia();
    state.peerName = null;
    $('#convo').hidden = true;
    $('#empty').hidden = false;
    $('#search-input').value = '';
    syncChatMode();
  }
  renderPeers();
  toast('Sohbet silindi');
}

function pinHash(pin) {
  return sha256Hex(`kanka-pin|${state.me.name}|${pin}`);
}

/* ---------- küçük pencereler: sohbet menüsü, mesaj menüsü, PIN ---------- */
function clearTextSelection() {
  try {
    const sel = window.getSelection && window.getSelection();
    if (sel && sel.removeAllRanges) sel.removeAllRanges();
  } catch (error) { /* yok */ }
}

function openChatMenu(friend) {
  if (!isFriend(friend)) return;
  clearTextSelection();
  state.chatMenu = friend;
  const profile = friendProfile(friend);
  avatarInto($('#chat-menu-art'), friend, profile);
  $('#chat-menu-name').textContent = profile.alias || friend;
  $('#chat-menu-sub').textContent = `${friend} · sohbet`;
  $('#chat-fav').textContent = isFav(friend) ? '★ Favoriden çıkar' : '☆ Favoriye al';
  $('#chat-hide').textContent = isHidden(friend) ? 'Gizliliği kaldır' : 'Sohbeti gizle';
  const delBtn = $('#chat-delete');
  if (delBtn) {
    delBtn.textContent = 'Sohbeti sil';
    delBtn.dataset.confirm = '';
  }
  $('#chat-menu').hidden = false;
}
function closeChatMenu() {
  state.chatMenu = null;
  $('#chat-menu').hidden = true;
}

function openMsgMenu(friend, id) {
  const item = loadMsgs(friend).find((m) => m.id === id);
  if (!item) return;
  clearTextSelection();
  const mine = item.from === state.me.name;
  state.msgMenu = { friend, id };
  $('#msg-menu-title').textContent = item.media ? (item.body || 'Medya') : item.body;
  const list = loadMsgs(friend);
  $('#msg-menu-text').textContent = mine
    ? (list.some((m) => m.from === state.me.name && m.id !== id)
        ? 'Bu mesaj sende. Sadece sen silebilir veya düzeltebilirsin.'
        : 'Bu mesaj sende.')
    : 'Bu mesaj karşı taraftan. Yanıtlayabilirsin.';
  $('#msg-edit').hidden = !mine || Boolean(item.media);
  $('#msg-delete').hidden = !mine;
  $('#msg-purge').hidden = !mine;
  $('#msg-reply').textContent = 'Yanıtla';
  $('#msg-menu').hidden = false;
}

function replySnapshot(friend, id) {
  const item = loadMsgs(friend).find((m) => m.id === id);
  if (!item) return null;
  const mine = item.from === state.me.name;
  const who = mine ? state.me.name : friend;
  const profile = friendProfile(who);
  return {
    id: item.id || '',
    from: who,
    name: profile.alias || who,
    body: item.media ? (item.body || 'Medya') : String(item.body || ''),
  };
}

function replyLabel(reply) {
  const body = reply.body.length > 60 ? `${reply.body.slice(0, 60)}…` : reply.body;
  return `${reply.name || reply.from}: ${body}`;
}
function closeMsgMenu() {
  state.msgMenu = null;
  $('#msg-menu').hidden = true;
}

function startReply(friend, id) {
  const reply = replySnapshot(friend, id);
  closeMsgMenu();
  if (!reply) return;
  if (state.editing) cancelEdit();
  state.reply = reply;
  $('#reply-bar-name').textContent = state.reply.name;
  $('#reply-bar-body').textContent = state.reply.body;
  $('#reply-bar').hidden = false;
  $('#msg-input').focus();
}
function cancelReply() {
  state.reply = null;
  const bar = $('#reply-bar');
  if (bar) bar.hidden = true;
  const body = $('#reply-bar-body');
  if (body) body.textContent = '';
}

/* ---------- emoji ve GIF ile yanıt ---------- */
const EMOJI_REPLIES = ['👍', '❤️', '😂', '😍', '😮', '😢', '😡', '🎉', '👏', '🔥', '💯', '🙏', '😊', '🤔', '😅', '😘', '🥳', '👌', '💪', '🤗', '😎', '😜', '🤣', '🙌'];
const GIF_REPLIES = [
  { file: 'gifs/heart.gif', label: 'Kalp' },
  { file: 'gifs/star.gif', label: 'Yıldız' },
  { file: 'gifs/haha.gif', label: 'Kahkaha' },
  { file: 'gifs/ok.gif', label: 'Tamam' },
  { file: 'gifs/party.gif', label: 'Parti' },
  { file: 'gifs/wow.gif', label: 'Vay' },
];

function openEmojiReply() {
  const menu = state.msgMenu;
  if (!menu) return;
  const reply = replySnapshot(menu.friend, menu.id);
  if (!reply) return;
  state.emojiReply = { friend: menu.friend, reply };
  closeMsgMenu();
  $('#emoji-reply-to').textContent = replyLabel(reply);
  $('#emoji-modal').hidden = false;
}
function closeEmojiModal() {
  state.emojiReply = null;
  const modal = $('#emoji-modal');
  if (modal) modal.hidden = true;
}
function sendEmojiReply(emoji) {
  const ctx = state.emojiReply;
  closeEmojiModal();
  if (!ctx || state.peerName !== ctx.friend) return;
  if (state.editing) cancelEdit();
  sendMessage(emoji, ctx.reply);
}
function openGifReply() {
  const menu = state.msgMenu;
  if (!menu) return;
  const reply = replySnapshot(menu.friend, menu.id);
  if (!reply) return;
  state.gifReply = { friend: menu.friend, reply };
  closeMsgMenu();
  $('#gif-reply-to').textContent = replyLabel(reply);
  $('#gif-modal').hidden = false;
}
function closeGifModal() {
  state.gifReply = null;
  const modal = $('#gif-modal');
  if (modal) modal.hidden = true;
}
async function sendGifReply(src) {
  const ctx = state.gifReply;
  closeGifModal();
  if (!ctx || state.peerName !== ctx.friend) return;
  if (state.editing) cancelEdit();
  try {
    const response = await fetch(src);
    if (!response.ok) throw new Error('gif');
    const blob = await response.blob();
    const data = await blobToDataUrl(blob);
    state.reply = ctx.reply;
    await sendMedia(ctx.friend, {
      id: crypto.randomUUID(),
      ts: Date.now(),
      mime: 'image/gif',
      dur: 0,
      data,
      meta: { kind: 'photo', mime: 'image/gif', dur: 0 },
    }, 'GIF');
  } catch (error) {
    state.reply = null;
    toast('GIF gönderilemedi');
  }
}

let pinFlow = null;
function openPin(flow) {
  pinFlow = flow;
  $('#pin-title').textContent = flow.mode === 'create' ? 'PIN oluştur' : flow.mode === 'unlock' ? 'Gizli sohbetler' : 'PIN gir';
  $('#pin-hint').textContent = flow.hint || '4 rakam gir.';
  $('#pin-art').textContent = flow.mode === 'create' ? '✚' : '🔒';
  $('#pin-input').value = '';
  $('#pin-modal').hidden = false;
  setTimeout(() => $('#pin-input').focus(), 60);
}
function closePin() {
  pinFlow = null;
  $('#pin-input').value = '';
  $('#pin-modal').hidden = true;
}
async function submitPin() {
  if (!pinFlow) return;
  const pin = $('#pin-input').value.replace(/\D/g, '').slice(0, 4);
  $('#pin-input').value = pin;
  if (pin.length !== 4) {
    $('#pin-hint').textContent = '4 rakam gir.';
    return;
  }
  if (pinFlow.mode === 'create') {
    if (pinFlow.step === 1) {
      pinFlow.first = pin;
      pinFlow.step = 2;
      $('#pin-hint').textContent = 'Aynı PIN’i tekrar gir.';
      $('#pin-input').value = '';
      $('#pin-input').focus();
      return;
    }
    if (pin !== pinFlow.first) {
      pinFlow.step = 1;
      pinFlow.first = '';
      $('#pin-hint').textContent = 'PIN’ler aynı değil. Yeni PIN gir.';
      $('#pin-input').value = '';
      $('#pin-input').focus();
      return;
    }
    localStorage.setItem(pinKey(), await pinHash(pin));
    const run = pinFlow.after;
    closePin();
    toast('PIN oluşturuldu');
    if (run) run();
    return;
  }
  const saved = localStorage.getItem(pinKey());
  const hash = await pinHash(pin);
  if (!saved || saved !== hash) {
    $('#pin-hint').textContent = 'PIN yanlış. Tekrar dene.';
    $('#pin-input').value = '';
    $('#pin-input').focus();
    return;
  }
  const run = pinFlow.after;
  closePin();
  if (run) run();
}
function askHideChat(friend) {
  const after = () => hideChat(friend);
  closeChatMenu();
  if (hasPin()) {
    openPin({ mode: 'verify', hint: `“${friend}” sohbetini gizlemek için PIN’i gir.`, after });
  } else {
    openPin({ mode: 'create', step: 1, hint: 'Sohbeti gizlemek için 4 rakamlı bir PIN belirle.', after });
  }
}
function askShowHidden() {
  if (state.hiddenOpen) {
    state.hiddenOpen = false;
    renderPeers();
    return;
  }
  openPin({
    mode: 'unlock',
    hint: 'Gizli sohbetleri görmek için PIN’i gir.',
    after: () => {
      state.hiddenOpen = true;
      renderPeers();
    },
  });
}
function updateHiddenBtn() {
  const btn = $('#hidden-btn');
  if (!btn) return;
  const count = state.hidden.length;
  btn.hidden = count === 0;
  btn.textContent = state.hiddenOpen
    ? `🔓 Gizli sohbetleri kilitle (${count})`
    : `🔒 Gizli sohbetler (${count})`;
}
function loadMsgs(friend) {
  if (!state.msgs[friend]) {
    try {
      state.msgs[friend] = JSON.parse(localStorage.getItem(msgsKey(friend))) || [];
    } catch {
      state.msgs[friend] = [];
    }
  }
  return state.msgs[friend];
}
function pushMsg(friend, msg) {
  const list = loadMsgs(friend);
  list.push(msg);
  if (list.length > 500) list.splice(0, list.length - 500);
  localStorage.setItem(msgsKey(friend), JSON.stringify(list));
}

/* ---------- profil (görünen ad + fotoğraf) ---------- */
const cleanAlias = (value) => String(value || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 24);
const cleanPhoto = (value) => {
  const photo = String(value || '');
  return /^data:image\/[a-z+.-]+;base64,/.test(photo) && photo.length <= 80000 ? photo : '';
};
function cleanReply(value) {
  if (!value || typeof value !== 'object') return null;
  const body = String(value.body || '').slice(0, 500);
  const from = normalizeName(value.from || '');
  if (!body || !from) return null;
  return {
    id: String(value.id || '').slice(0, 80),
    from,
    name: cleanAlias(value.name) || from,
    body,
  };
}
function profileKey(friend) {
  return `kanka.prof.${state.me.name}.${friend}`;
}
function loadMyProfile() {
  try {
    const saved = JSON.parse(localStorage.getItem(`kanka.profile.${state.me.name}`)) || {};
    return { alias: cleanAlias(saved.alias), photo: cleanPhoto(saved.photo) };
  } catch (error) {
    return { alias: '', photo: '' };
  }
}
function saveMyProfile() {
  try {
    localStorage.setItem(`kanka.profile.${state.me.name}`, JSON.stringify(state.profile));
  } catch (error) { /* yok */ }
}
function myProfile() {
  return { alias: state.profile.alias || '', photo: state.profile.photo || '' };
}
function friendProfile(friend) {
  if (friend === state.me.name) return state.profile;
  if (!state.profiles[friend]) {
    try {
      const saved = JSON.parse(localStorage.getItem(profileKey(friend))) || {};
      state.profiles[friend] = { alias: cleanAlias(saved.alias), photo: cleanPhoto(saved.photo) };
    } catch (error) {
      state.profiles[friend] = { alias: '', photo: '' };
    }
  }
  return state.profiles[friend];
}
function setFriendProfile(friend, data) {
  if (!friend || friend === state.me.name || !data) return;
  const next = { alias: cleanAlias(data.alias), photo: cleanPhoto(data.photo) };
  const old = friendProfile(friend);
  if (old.alias === next.alias && old.photo === next.photo) return;
  state.profiles[friend] = next;
  try {
    localStorage.setItem(profileKey(friend), JSON.stringify(next));
  } catch (error) { /* yok */ }
  renderPeers();
  if (state.peerName === friend) {
    renderChatHeader();
    const box = $('#messages');
    if (box && box.dataset.friend === friend) {
      const list = loadMsgs(friend);
      list.forEach((m) => replaceMsgRow(box, friend, m));
      stickBottom(box);
    } else {
      renderMessages(friend);
    }
  }
  if (!$('#live').hidden) renderTiles();
}
function avatarInto(el, name, profile) {
  if (!el) return;
  el.textContent = '';
  const photo = profile && profile.photo;
  if (photo) {
    const img = document.createElement('img');
    img.src = photo;
    img.alt = '';
    el.append(img);
  } else {
    el.textContent = initial(name);
  }
}
function renderMe() {
  const photo = state.profile && state.profile.photo;
  const rail = $('#rail-user');
  if (rail) {
    rail.textContent = '';
    if (photo) {
      const img = document.createElement('img');
      img.src = photo;
      img.alt = '';
      rail.append(img);
    } else {
      rail.textContent = initial(state.me.name);
    }
  }
  const name = $('#me-name');
  if (name) {
    name.textContent = state.profile.alias
      ? `${state.profile.alias} · ${state.me.name}`
      : state.me.name;
  }
  avatarInto($('#prefs-avatar'), state.me.name, state.profile);
}
function shareProfile(friend) {
  const profile = myProfile();
  if (!profile.alias && !profile.photo) return;
  relaySend(friend, { kind: 'profile', ...profile }, true);
}
function shareProfileAll() {
  state.friends.forEach((friend) => shareProfile(friend));
}

/* ---------- medya deposu (IndexedDB): resim, ses ve video burada durur ---------- */
let mediaDb = null;
function mediaStore() {
  if (!mediaDb) {
    mediaDb = new Promise((resolve, reject) => {
      const req = indexedDB.open('kanka-media', 2);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains('media')) req.result.createObjectStore('media');
        if (!req.result.objectStoreNames.contains('parts')) req.result.createObjectStore('parts');
        if (!req.result.objectStoreNames.contains('outbox')) req.result.createObjectStore('outbox');
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return mediaDb;
}
async function storeGet(store, key) {
  try {
    const db = await mediaStore();
    return await new Promise((resolve) => {
      const req = db.transaction(store, 'readonly').objectStore(store).get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(undefined);
    });
  } catch (error) {
    return undefined;
  }
}
async function storeSet(store, key, value) {
  try {
    const db = await mediaStore();
    await new Promise((resolve) => {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch (error) { /* yok */ }
}
async function storeDel(store, key) {
  try {
    const db = await mediaStore();
    db.transaction(store, 'readwrite').objectStore(store).delete(key);
  } catch (error) { /* yok */ }
}
async function storeAll(store) {
  try {
    const db = await mediaStore();
    return await new Promise((resolve) => {
      const req = db.transaction(store, 'readonly').objectStore(store).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    });
  } catch (error) { return []; }
}
function dataUrlToBlob(dataUrl) {
  // Kayıt türü "video/webm;codecs=vp8,opus" gibi virgül içerebilir; bu yüzden
  // başlığı ilk virgülden değil, ";base64," işaretinden böl.
  const text = String(dataUrl);
  const mark = text.indexOf(';base64,');
  let mime = 'application/octet-stream';
  let body = '';
  if (mark > 0) {
    mime = text.slice(text.startsWith('data:') ? 5 : 0, mark).split(';')[0].trim() || mime;
    body = text.slice(mark + 8);
  } else {
    const comma = text.indexOf(',');
    const head = comma > 0 ? text.slice(0, comma).replace(/^data:/, '') : '';
    mime = head.split(';')[0].trim() || mime;
    body = comma > 0 ? text.slice(comma + 1) : '';
  }
  const bin = atob(body);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}
function blobToDataUrl(blob) {
  // Codec ekini at: "data:video/webm;base64,..." biçiminde temiz bir adres üret.
  const mime = String(blob.type || 'application/octet-stream').split(';')[0].trim() || 'application/octet-stream';
  const clean = blob.type === mime ? blob : new Blob([blob], { type: mime });
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(clean);
  });
}
const mediaUrls = new Map();
async function mediaUrl(id) {
  if (mediaUrls.has(id)) return mediaUrls.get(id);
  const data = await storeGet('media', id);
  if (!data) return null;
  try {
    const url = URL.createObjectURL(dataUrlToBlob(data));
    mediaUrls.set(id, url);
    return url;
  } catch (error) {
    return null;
  }
}
const secs = (value) => {
  const s = Math.max(0, Math.round(Number(value) || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/* ---------- yardımcılar ---------- */
const initial = (name) => (name || '?').trim().charAt(0);
const clock = (ts) => new Date(ts).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

function toast(text) {
  const el = $('#toast');
  el.textContent = text;
  el.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => (el.hidden = true), 2100);
}

function normalizeName(raw) {
  return (raw || '')
    .trim()
    .toLowerCase()
    .replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's')
    .replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ç/g, 'c')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .slice(0, 24);
}

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/* Adres: kullanıcı adının özeti. Sunucuya kayıt yok, ad doğrudan adres olur. */
async function addressOf(name) {
  const hex = await sha256Hex('kanka:' + normalizeName(name));
  return 'knk-' + hex.slice(0, 24);
}

/* ---------- uçtan uca şifreli kuyruk ---------- */
// Sunucu yalnız genel anahtarı, son görülme saatini ve şifreli kutuyu tutar.
// Mesaj anahtarı cihazlarda kalır; sunucu içeriği okuyamaz.
const API = { key: '/api/key', presence: '/api/presence', relay: '/api/relay' }; // sadece eski sürüm uyumu; yeni akış eş ağı (DHT)
// Eş ağı: kayıtlar eşlerde tutulur. Eski sunucu kuyruğu silindi.
// Kayıtlar eşlerin (taşıyıcının) şifreli kutularında tutulur.
// İstek sınırı yoktur; düğüm içeriği okuyamaz. Eski /api/relay kuyruğu kullanılmaz.
/* ---------- eşler arası şifreleme (ECDH + AES-GCM) ---------- */
// Mesaj anahtarı cihazlarda kalır. Sunucu yalnız şifreli kutuyu taşır, içeriği okuyamaz.
const b64 = (bytes) => {
  const arr = new Uint8Array(bytes);
  let text = '';
  for (let i = 0; i < arr.length; i += 0x8000) {
    text += String.fromCharCode.apply(null, arr.subarray(i, i + 0x8000));
  }
  return btoa(text);
};
const unb64 = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
let myKeys = null;
const pairKeys = new Map();

async function loadKeys() {
  if (myKeys) return myKeys;
  try {
    const saved = JSON.parse(localStorage.getItem(`kanka.keys.${state.me.name}`));
    if (saved && saved.priv && saved.pub) {
      myKeys = saved;
      return myKeys;
    }
  } catch (error) { /* yok */ }
  const pair = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const priv = await crypto.subtle.exportKey('jwk', pair.privateKey);
  const pub = await crypto.subtle.exportKey('jwk', pair.publicKey);
  myKeys = { priv, pub };
  localStorage.setItem(`kanka.keys.${state.me.name}`, JSON.stringify(myKeys));
  return myKeys;
}

async function pairKey(friend, jwk) {
  const cacheKey = `${friend}|${jwk.x || ''}|${jwk.y || ''}`;
  if (pairKeys.has(cacheKey)) return pairKeys.get(cacheKey);
  const { priv } = await loadKeys();
  const mine = await crypto.subtle.importKey('jwk', priv, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']);
  const theirs = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const bits = await crypto.subtle.deriveBits({ name: 'ECDH', public: theirs }, mine, 256);
  const base = await crypto.subtle.importKey('raw', bits, 'HKDF', false, ['deriveKey']);
  const info = new TextEncoder().encode([state.me.name, friend].sort().join('|'));
  const key = await crypto.subtle.deriveKey(
    { name: 'HKDF', hash: 'SHA-256', salt: new TextEncoder().encode('kanka-v1'), info },
    base,
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt'],
  );
  pairKeys.set(cacheKey, key);
  pushNativeKey(friend, key);
  return key;
}

/* APK içindeki bildirim servisine arkadaş anahtarını verir. Tarayıcıda sessizce geçer. */
async function pushNativeKey(friend, key) {
  try {
    if (!window.Android) return;
    const raw = await crypto.subtle.exportKey('raw', key);
    const value = b64(raw);
    if (window.Android.setKey) window.Android.setKey(friend, value);
    else if (window.Android.saveKey) window.Android.saveKey(friend, value);
    // Bildirim başlığında gösterilen ad da APK'ya yazılır (ad gizli kalır).
    const profile = friendProfile(friend);
    if (window.Android.setAlias) window.Android.setAlias(friend, (profile && profile.alias) || friend);
  } catch (error) { /* APK yok ya da dışa aktarılamadı */ }
}

async function encryptPayload(friend, payload, fresh = false) {
  const jwk = await friendJwk(friend, fresh);
  if (!jwk) return null;
  const key = await pairKey(friend, jwk);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const raw = new TextEncoder().encode(JSON.stringify(payload));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, raw);
  const { pub } = await loadKeys();
  const envelope = { v: 1, from: state.me.name, pub, iv: b64(iv), ct: b64(ct) };
  // Arkadaşlık isteği anahtar değişse bile görünsün: kim olduğu açık alanda durur.
  if (payload.kind === 'friend-request') {
    envelope.k = 'friend-request';
    envelope.req = { alias: payload.alias || '', photo: payload.photo || '' };
  }
  return envelope;
}

async function decryptPayload(envelope) {
  if (!envelope || !envelope.pub || !envelope.from) return null;
  const key = await pairKey(envelope.from, envelope.pub);
  const raw = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(envelope.iv) }, key, unb64(envelope.ct));
  const payload = JSON.parse(new TextDecoder().decode(raw));
  // Açılan zarfın sahibi doğrulandı: açık anahtarını cihazda sakla.
  rememberFriendPub(envelope.from, envelope.pub);
  return payload;
}

/* Ağ isteği sonsuza kadar beklemesin: düğme kilitli kalmasın. */
async function fetchTimeout(url, options = {}, ms = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/* Görülen kutu kimlikleri (tekrar işlemeyi önler). */
function seenStore() {
  try {
    return JSON.parse(localStorage.getItem(`kanka.seen.${state.me.name}`)) || [];
  } catch (error) {
    return [];
  }
}
function isSeen(id) {
  return Boolean(id) && seenStore().includes(id);
}
function remember(id) {
  if (!id) return;
  const list = seenStore();
  if (list.includes(id)) return;
  list.push(id);
  localStorage.setItem(`kanka.seen.${state.me.name}`, JSON.stringify(list.slice(-400)));
}

function markDelivered(friend, id) {
  if (!id) return;
  const list = loadMsgs(friend);
  let changed = false;
  const changedIds = [];
  list.forEach((msg) => {
    if (msg.id === id && !msg.delivered) {
      msg.delivered = true;
      msg.failed = false;
      changed = true;
      changedIds.push(msg.id);
    }
  });
  if (!changed) return;
  localStorage.setItem(msgsKey(friend), JSON.stringify(list));
  if (state.peerName === friend && changedIds.length) {
    const box = $('#messages');
    if (box && box.dataset.friend === friend && box.querySelector(`.msg-row[data-mid="${CSS.escape(changedIds[0])}"]`)) {
      changedIds.forEach((mid) => {
        const m = list.find((x) => x.id === mid);
        if (m) refreshMessage(friend, m);
      });
    }
  }
}

/* Karşı taraf mesajı gördü: kendi mesajımı okundu işaretle. */
function markRead(friend, ids) {
  if (!Array.isArray(ids) || !ids.length) return;
  const set = new Set(ids.slice(0, 500).map((id) => String(id)));
  const list = loadMsgs(friend);
  let changed = false;
  list.forEach((msg) => {
    if (msg.from === state.me.name && set.has(msg.id) && (!msg.read || !msg.delivered)) {
      msg.read = true;
      msg.delivered = true;
      msg.failed = false;
      changed = true;
    }
  });
  if (!changed) return;
  localStorage.setItem(msgsKey(friend), JSON.stringify(list));
  if (state.peerName === friend) {
    const box = $('#messages');
    const changed = list.filter((msg) => msg.from === state.me.name && set.has(msg.id) && msg.read);
    if (box && box.dataset.friend === friend && changed.some((msg) => box.querySelector(`.msg-row[data-mid="${CSS.escape(msg.id)}"]`))) {
      changed.forEach((msg) => refreshMessage(friend, msg));
    }
  }
}

/* Sohbet açıkken görünen karşı mesajlar için okundu bilgisi gönder. */
function markChatRead(friend) {
  if (!friend || state.peerName !== friend) return;
  if (!isForeground()) return;
  const convo = $('#convo');
  if (!convo || convo.hidden) return;
  const chatPanel = document.querySelector('.panel[data-panel="chat"]');
  if (!chatPanel || !chatPanel.classList.contains('active')) return;
  const list = loadMsgs(friend);
  const ids = [];
  list.forEach((m) => {
    if (m.from !== state.me.name && m.id && !m.readSent) {
      m.readSent = true;
      ids.push(m.id);
    }
  });
  if (!ids.length) return;
  localStorage.setItem(msgsKey(friend), JSON.stringify(list));
  const reset = () => {
    const current = loadMsgs(friend);
    const set = new Set(ids);
    current.forEach((m) => { if (set.has(m.id)) m.readSent = false; });
    localStorage.setItem(msgsKey(friend), JSON.stringify(current));
  };
  relaySend(friend, { kind: 'read', ids }, true).then((ok) => {
    if (!ok) reset();
  }).catch(reset);
}

const NET_HOST = (window.KankaDht && window.KankaDht.cfg) ? window.KankaDht.cfg().relay : 'https://relay.kanka.app';
const DHT = window.KankaDht;
const DHT_KEY = (name) => 'kanka.dht.' + name;
/* Hesap defteri: kayıt olan her adın şifreli kaydı taşıyıcıda durur.
   Kişi uygulamayı kapatsa da adı bulunur; bulmak için çevrimiçi olması gerekmez. */
const SLOT_WINDOW = 64;      // bir gönderen için önceden açılan kutu adedi
const SLOT_LOW = 16;         // bu sayının altına inince sahibi pencereyi büyütür
const OUT_HOLD = 80;         // yollanan ama alıcıya ulaşmamış seans kaydı sınırı
let peerReady = false;

function loadPeer() {
  const me = state.me;
  try {
    const saved = JSON.parse(localStorage.getItem(DHT_KEY(me.name)) || 'null');
    if (saved && saved.entity && saved.listKey) {
      me.entity = saved.entity;
      me.session = saved.session;
      me.listKey = saved.listKey;
      me.inbox = saved.inbox || [];
      me.slots = saved.slots || {};
      me.slotNext = saved.slotNext || {};
      me.slotTop = saved.slotTop || {};
      me.delivered = saved.delivered || [];
    }
  } catch (error) { /* yok */ }
  me.inbox = me.inbox || [];
  me.slots = me.slots || {};
  me.slotNext = me.slotNext || {};
  me.slotTop = me.slotTop || {};
  me.delivered = me.delivered || [];
}

function savePeer() {
  const me = state.me;
  if (!me.entity || !me.listKey) return;
  localStorage.setItem(DHT_KEY(me.name), JSON.stringify({
    entity: me.entity, session: me.session, listKey: me.listKey, inbox: me.inbox,
    slots: me.slots, slotNext: me.slotNext, slotTop: me.slotTop,
    delivered: me.delivered.slice(-800),
  }));
}

/* İlk açılış: kimlik (kasa), liste anahtarı, şifreli oturum. */
async function ensureIdentity() {
  const me = state.me;
  if (!me || !me.name) return false;
  loadPeer();
  if (me.entity && me.listKey) return true;
  const keys = await loadKeys();
  me.pub = keys.pub;
  me.entity = await DHT.hex(`kanka.entity|${me.name}|${me.pub.x}|${me.pub.y}`);
  me.listKey = me.listKey || await DHT.newListKey();
  me.session = me.session || DHT.toB64(crypto.getRandomValues(new Uint8Array(32)));
  me.listKey.entity = me.entity;
  savePeer();
  try {
    await DHT.writeDir(me.name, me.entity, me.pub, await DHT.hex(`kanka.dir|${me.name}|${me.entity}`));
    await DHT.writeList(me, me.inbox, 0);
    await registerSection(me);
  } catch (error) { /* ağ yoksa sonraki turda */ }
  savePeer();
  return true;
}

async function publishKey() {
  const ok = await ensureIdentity();
  if (ok) await identityTick(true);
  return ok;
}

/* Sitenin taşıyıcı sunucusu yoksa (GitHub Pages statik) kayıtlar GitHub'daki
   bir dosyaya yazılır: /relay/register.json?name=<ad>. Sunucu ucu yoksa
   bu istek 405 döner ve sessizce geçilir. */
async function registerSection(me) {
  try {
    if (!DHT || !DHT.writeDir) return;
    const dir = await DHT.readDir(me.name);
    if (dir && dir.entity === me.entity) return;
    const base = (DHT.cfg ? DHT.cfg().relay : '') + '/relay/register.json?name=' + encodeURIComponent(me.name);
    const body = JSON.stringify({ name: me.name, entity: me.entity, pub: me.pub, token: await DHT.hex(`kanka.dir|${me.name}|${me.entity}`) });
    await DHT.fetchTimeout(base, { method: 'PUT', headers: { 'content-type': 'application/json' }, body }, 6000);
  } catch (error) { /* yok */ }
}

/* Kasa bekçisi: açık anahtarı ve listeyi yayınlar. */
let identityAt = 0;
let pushRegAt = 0;
async function identityTick(force = false) {
  const me = state.me;
  if (!me.entity) return;
  if (!force && Date.now() - identityAt < 30000) return;
  identityAt = Date.now();
  try {
    const dir = await DHT.readDir(me.name);
    if (!dir || dir.entity !== me.entity) {
      await DHT.writeDir(me.name, me.entity, me.pub, await DHT.hex(`kanka.dir|${me.name}|${me.entity}`));
    }
    // Bildirim adresi (FCM token) değiştiyse en fazla 60 saniyede bir taşıyıcıya yaz.
    const token = DHT.pushToken ? DHT.pushToken() : '';
    if (token && localStorage.getItem(`kanka.push.token.sent.${me.name}`) !== token && Date.now() - pushRegAt > 60000) {
      pushRegAt = Date.now();
      if (await DHT.registerPush(me.name, token, 5000)) {
        localStorage.setItem(`kanka.push.token.sent.${me.name}`, token);
      }
    }
    const list = await DHT.readList(me.entity);
    if (!list || !list.ok) await DHT.writeList(me, me.inbox, 0);
  } catch (error) { /* sonraki tur */ }
}

/* Halka açık kimlik: ad -> kasa kaydı (yoksa taşıyıcıdaki seans kayıtlarından bulunur). */
async function publicIdentity(friend) {
  let dir = null;
  try { dir = await DHT.readDir(friend); } catch (error) { dir = null; }
  if (dir && dir.pub && dir.pub.x) return dir;
  // Taşıyıcı yok/yanıt vermiyor: kişi çevrimiçiyse açık anahtarını doğrudan sor.
  if (!dir) {
    try {
      const directKey = await askKeyDirect(friend);
      if (directKey && directKey.x) {
        pubCache.set(friend, directKey);
        return { entity: '', pub: directKey, alias: '', photo: '' };
      }
    } catch (error) { /* yok */ }
  }
  // Taşıyıcı yoksa ya da yanıt vermiyorsa: kişi çevrimiçiyse açık anahtarını doğrudan sor.
  const direct = await askKeyDirect(friend);
  if (direct && direct.pub && direct.pub.x) {
    pubCache.set(friend, direct.pub);
    return { entity: '', pub: direct.pub, alias: direct.alias || '', photo: direct.photo || '' };
  }
  return null;
}

/* Doğrudan bağlantıdan açık anahtar iste. Kişi çevrimiçi değilse null döner. */
function askKeyDirect(friend) {
  return new Promise((resolve) => {
    let done = false;
    const finish = (value) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve(value);
    };
    const timer = setTimeout(() => finish(null), 5000);
    connectTo(friend, 4000).then((conn) => {
      conn.on('data', (data) => {
        if (data && data.kind === 'key-answer') {
          finish(data);
          setTimeout(() => { try { conn.close(); } catch (error) { /* yok */ } }, 400);
        }
      });
      conn.on('close', () => finish(null));
      conn.send({ kind: 'key-ask', from: state.me.name });
    }).catch(() => finish(null));
  });
}

/* Hesap defteri: taşıyıcıdaki şifreli ad kaydı (ad -> açık anahtar).
   Kişi çevrimdışı ya da uygulaması kapalı olsa da kayıt bulunur. */
async function findAccount(name, tries = 1) {
  if (!name || !DHT) return null;
  for (let i = 0; i < tries; i++) {
    try {
      if (DHT.findDir) {
        const dir = await DHT.findDir(name);
        if (dir && dir.pub && dir.pub.x) {
          rememberFriendPub(name, dir.pub);
          return dir.pub;
        }
      }
      const byId = DHT.readDir ? await DHT.readDir(name) : null;
      if (byId && byId.pub && byId.pub.x) {
        rememberFriendPub(name, byId.pub);
        return byId.pub;
      }
    } catch (error) { /* sonraki deneme */ }
    if (i + 1 < tries) await new Promise((done) => setTimeout(done, 900));
  }
  return null;
}

const pubCache = new Map();
const pubStoreKey = () => `kanka.friendpubs.${(state.me && state.me.name) || ''}`;
function savedFriendPub(friend) {
  try {
    const all = JSON.parse(localStorage.getItem(pubStoreKey()) || '{}');
    return all && all[friend] && all[friend].x ? all[friend] : null;
  } catch (error) { return null; }
}
/* Eşin açık anahtarını cihazda sakla: taşıyıcı sunucu kapalıyken de şifreli zarf kurulur. */
function rememberFriendPub(friend, pub) {
  if (!friend || !pub || !pub.x || !pub.y) return;
  pubCache.set(friend, pub);
  try {
    const all = JSON.parse(localStorage.getItem(pubStoreKey()) || '{}');
    const old = all[friend];
    if (old && old.x === pub.x && old.y === pub.y) return;
    all[friend] = pub;
    localStorage.setItem(pubStoreKey(), JSON.stringify(all));
  } catch (error) { /* yok */ }
}
async function friendJwk(friend, fresh = false) {
  if (pubCache.has(friend) && !fresh) return pubCache.get(friend);
  const saved = savedFriendPub(friend);
  if (saved && !fresh) { pubCache.set(friend, saved); return saved; }
  const dir = await publicIdentity(friend);
  if (dir && dir.pub) { rememberFriendPub(friend, dir.pub); return dir.pub; }
  if (saved) { pubCache.set(friend, saved); return saved; }
  return null;
}

/* Kime yazıyorum: kişinin açık anahtarı. Anahtar listesi kişinin listesinde durur. */
async function pairFor(friend) {
  const jwk = await friendJwk(friend, false);
  if (!jwk) return null;
  const key = await pairKey(friend, jwk);
  return { jwk, key };
}

/* Yeni kutu adresi: alıcının listesindeki "benim kutum" yerinden ilerler. */
async function reserveSlot(friend) {
  const me = state.me;
  const dir = await publicIdentity(friend);
  if (!dir) return null;
  const list = await DHT.readList(dir.entity);
  if (!list || !list.ok) return null;
  const who = me.entity;
  let top = Number(me.slotTop[friend] || 0);
  let next = Number(me.slotNext[friend] || 0);
  if (next >= top) {
    top += SLOT_WINDOW;
    me.slotTop[friend] = top;
  }
  // Gönderen: sahibin listesine bu kutuyu yaz. Liste sahibin imzasıyla güncellenir.
  me.slotNext[friend] = next + 1;
  savePeer();
  return { who, slot: next, listOff: list.off || 0, top };
}

/* Kutu: zarf eş ağına (ve taşıyıcıya) yazılır; seans kaydı alıcıya bırakılır. */
async function postBox(friend, id, blob) {
  const me = state.me;
  const target = await publicIdentity(friend);
  if (!target) return false;
  const envelope = JSON.parse(blob);
  // Kutu, alıcının adı + açık anahtarıyla kilitlenir. Gönderen bu hattı açar.
  me.line = me.line || await DHT.hex(`kanka.owner|${me.pub.x}|${me.pub.y}`);
  return Boolean(await DHT.deliver(me, friend, target.pub, id, envelope));
}

async function handleIncoming(id, from, blob) {
  let envelope = null;
  try { envelope = JSON.parse(blob); } catch (error) { return; }
  if (envelope && envelope.p) {
    await collectPart({ id, from, blob }, envelope);
    return;
  }
  if (envelope && envelope.k === 'friend-request' && envelope.from === from) {
    applyIncoming({ kind: 'friend-request', from, alias: envelope.req && envelope.req.alias, photo: envelope.req && envelope.req.photo, id });
    return;
  }
  let payload = null;
  try { payload = await decryptPayload(envelope); } catch (error) { /* açılamadı */ }
  if (!payload || payload.from !== from) return;
  applyIncoming(payload);
}

/* Hazır şifreli kutuyu gönder: medya parçaları bu yoldan geçer. */
async function postBlob(friend, id, blob) {
  try {
    return await postBox(friend, id, blob);
  } catch (error) {
    return false;
  }
}

/* ---------- giden kutusu (eş ağı) ----------
   Eş çevrimdışıysa şifreli zarf bu cihazda bekler. Eş yeniden çevrimiçi
   olunca (doğrudan bağlantı kurulunca) kendiliğinden teslim edilir. */
const outboxKey = () => `kanka.outbox.${(state.me && state.me.name) || ''}`;
/* Giden kutusu IndexedDB'de: medya parçaları büyük olabilir, localStorage dolmasın. */
async function migrateOutbox() {
  try {
    const raw = localStorage.getItem(outboxKey());
    if (!raw) return;
    const old = JSON.parse(raw);
    if (Array.isArray(old)) {
      for (const item of old) {
        if (!item || !item.id || !item.env) continue;
        await storeSet('outbox', item.id, item);
      }
    }
    localStorage.removeItem(outboxKey());
  } catch (error) { /* yok */ }
}
let outboxMigrated = false;
async function loadOutbox() {
  if (!outboxMigrated) {
    outboxMigrated = true;
    await migrateOutbox();
  }
  const list = await storeAll('outbox');
  return list.filter((item) => item && item.id && item.env).sort((a, b) => (a.ts || 0) - (b.ts || 0));
}
async function outboxAdd(friend, id, envelope, silent) {
  await storeSet('outbox', id, { friend, id, env: envelope, silent: Boolean(silent), ts: Date.now() });
}
async function outboxRemove(id) {
  await storeDel('outbox', id);
}

/* Bağlantı kapanmadan önce tampondaki verinin gitmesini bekle. */
async function drainConn(conn, maxMs = 120000) {
  const dc = conn && conn.dataChannel;
  if (!dc) {
    await new Promise((done) => setTimeout(done, 1200));
    return;
  }
  const start = Date.now();
  let calm = 0;
  while (Date.now() - start < maxMs) {
    await new Promise((done) => setTimeout(done, 250));
    if (dc.readyState !== 'open') return;
    if (dc.bufferedAmount === 0) {
      calm++;
      if (calm >= 4) return;
    } else {
      calm = 0;
    }
  }
}

let flushBusy = false;
/* Bekleyen zarfları eşe doğrudan, olmazsa taşıyıcıya teslim et. */
async function flushOutbox(onlyFriend) {
  if (flushBusy || !state.me || !state.me.name) return;
  const list = (await loadOutbox()).filter((item) => !onlyFriend || item.friend === onlyFriend);
  if (!list.length) return;
  flushBusy = true;
  try {
    const friends = [...new Set(list.map((item) => item.friend))];
    for (const friend of friends) {
      const pending = list.filter((item) => item.friend === friend);
      // Taşıyıcı: kişi çevrimdışı ya da uygulaması kapalıyken de mesaj kutuda bekler.
      let relayed = false;
      try {
        relayed = await postBox(friend, pending[pending.length - 1].id, JSON.stringify(pending[pending.length - 1].env));
      } catch (error) { relayed = false; }
      if (relayed) {
        const last = pending[pending.length - 1];
        if (last && last.env && !last.silent) pushWake(friend, last.env).catch(() => {});
        for (const item of pending) {
          await outboxRemove(item.id);
          if (!item.env || !item.env.mid) markDelivered(friend, item.id);
        }
        continue;
      }
      let conn = null;
      try {
        conn = await connectTo(friend, 6000);
      } catch (error) {
        conn = null;
      }
      if (!conn) continue;
      for (const item of pending) {
        try {
          conn.send(item.env);
        } catch (error) {
          continue;
        }
        await outboxRemove(item.id);
        if (!item.env || !item.env.mid) markDelivered(friend, item.id);
      }
      await drainConn(conn);
      try { conn.close(); } catch (error) { /* yok */ }
    }
  } finally {
    flushBusy = false;
  }
}

/* Şifreli zarfı gönder: önce doğrudan eşe (eşten eşe), yoksa
   taşıyıcı düğüme, o da yoksa cihazdaki giden kutusuna. */
async function relaySend(friend, payload, silent, fresh = false) {
  const item = {
    ...payload,
    from: state.me.name,
    ts: payload.ts || Date.now(),
    id: payload.id || crypto.randomUUID(),
  };
  // Kişi çevrimdışı olabilir: doğrudan bağlantı yerine önce hesap defterinden
  // anahtar bul ve şifreli zarfı taşıyıcı kutusuna bırak (kutu bekler, kişi açınca alır).
  if (!(await friendJwk(friend, fresh)) && !(await findAccount(friend))) return false;
  const envelope = await encryptPayload(friend, item, fresh);
  if (!envelope) return false;

  // Doğrudan eş bağlantısı ve taşıyıcı aynı anda denenir.
  const [direct, queued] = await Promise.all([
    sendTo(friend, envelope).catch(() => false),
    Promise.race([
      postBox(friend, item.id, JSON.stringify(envelope)).catch(() => false),
      new Promise((resolve) => setTimeout(() => resolve(false), 5000)),
    ]),
  ]);
  if (direct || queued) {
    await outboxRemove(item.id);
    if (direct) markDelivered(friend, item.id);
    else if (!silent) pushWake(friend, envelope).catch(() => {});
    return true;
  }
  // Eş çevrimdışı ve taşıyıcı yok: cihazda bekle; eş gelince kendiliğinden gider.
  await outboxAdd(friend, item.id, envelope, silent);
  return false;
}

/* Alıcının telefonunu uyandır (FCM): önizleme şifreli zarf olarak gider.
   İçeriği Google göremez; cihaz arkadaş anahtarıyla açar. */
async function pushWake(friend, envelope) {
  try {
    const base = (window.KankaDht && window.KankaDht.cfg) ? window.KankaDht.cfg().relay : '';
    if (!base) return false;
    let env = '';
    try {
      env = JSON.stringify({ v: envelope.v, from: envelope.from, pub: envelope.pub, iv: envelope.iv, ct: envelope.ct });
      if (env.length > 3500) env = '';
    } catch (error) { env = ''; }
    if (DHT.sendPush) return await DHT.sendPush(friend, state.me.name, env, 6000);
    const res = await DHT.fetchTimeout(base + '/push/send', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ to: friend, from: state.me.name, envelope: env }),
    }, 6000);
    return res.ok;
  } catch (error) {
    return false;
  }
}

/* Telefonun FCM adresini taşıyıcıya kaydet: ad -> token (kilit ekranı bildirimi). */
async function registerPushNow(force = false) {
  try {
    const me = state.me;
    if (!me || !me.name || !DHT || !DHT.registerPush) return false;
    await ensureIdentity();
    let token = '';
    try {
      if (window.Android && typeof window.Android.pushToken === 'function') token = window.Android.pushToken() || '';
    } catch (error) { token = ''; }
    if (!token) token = localStorage.getItem('kanka.push.token') || '';
    if (!token || token.length < 20) return false;
    if (!force) {
      const key = `kanka.push.registered.${me.name}`;
      if (localStorage.getItem(key) === token) return true;
    }
    const ok = await DHT.registerPush(me.name, token, 6000);
    if (ok) localStorage.setItem(`kanka.push.registered.${me.name}`, token);
    return ok;
  } catch (error) {
    return false;
  }
}

/* Arkadaşlık isteği bildirimi (kilit ekranında görünür). */
function notifyRequest(friend) {
  try {
    if (!window.Android || !window.Android.notify) return;
    if (isForeground()) return;
    const profile = friendProfile(friend);
    window.Android.notify((profile && profile.alias) || friend, 'Arkadaşlık isteği');
  } catch (error) { /* yok */ }
}

/* APK arka plandayken gelen mesajı sistem bildirimi yap (kilit ekranında görünür). */
function notifyNative(friend, body) {
  try {
    if (!window.Android || !window.Android.notify) return;
    if (isForeground()) return;
    const profile = friendProfile(friend);
    const title = (profile && profile.alias) || friend;
    // Bildirim metni cihazda kalır; sunucuya gitmez.
    window.Android.notify(title, String(body || '').slice(0, 300));
  } catch (error) { /* yok */ }
}

/* ---------- çevrimiçilik ---------- */
// Ön planda mıyız? APK'da bu bilgi yerel köprüden gelir; tarayıcıda sekme görünürlüğü.
function isForeground() {
  // Arka plan APK'dan gelir (onKankaBackground). Bilinmiyorsa belge görünürlüğüne bak.
  if (state.appBackground) return false;
  if (window.Android && window.Android.lifecycle && window.Android.lifecycle()) {
    // APK WebView'de document görünürlüğü güvenilir değil: başlangıçta bilinir.
    // Arka plan haberi onKankaBackground ile gelir; gelmediyse uygulama açıktır.
    return true;
  }
  return document.visibilityState === 'visible';
}

function clockText(ts) {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function lastSeenLabel(friend) {
  const ts = Number(state.lastSeen[friend]) || 0;
  if (!ts) return 'çevrimdışı';
  const day = new Date(ts);
  const now = new Date();
  const time = clockText(ts);
  if (day.toDateString() === now.toDateString()) return `son görülme ${time}`;
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (day.toDateString() === yesterday.toDateString()) return `son görülme dün ${time}`;
  const dd = String(day.getDate()).padStart(2, '0');
  const mm = String(day.getMonth() + 1).padStart(2, '0');
  return `son görülme ${dd}.${mm} ${time}`;
}

function presenceLabel(friend) {
  return state.online[friend] ? 'çevrimiçi' : lastSeenLabel(friend);
}

/* Çevrimiçilik: ilan yok. Kişi çevrimiçiyse doğrudan bağlantıdan (peer) haber gelir. */
function applyPresence(data) {
  if (!data || !data.seen) return;
  const now = data.now || Date.now();
  const away = data.away || {};
  let changed = false;
  state.friends.forEach((friend) => {
    const before = presenceLabel(friend);
    const seen = Number(data.seen[friend]) || 0;
    const online = Boolean(seen && now - seen < 95000 && !away[friend]);
    state.online[friend] = online;
    if (seen) state.lastSeen[friend] = seen;
    if (presenceLabel(friend) !== before) changed = true;
  });
  if (changed) {
    renderPeers();
    updatePeerSub();
  }
}
async function refreshPresence() { /* eş ağında sunucu çevrimiçilik tutmaz */ }

/* Çevrimiçilik eşten eşe: durum ve son görülme saati şifreli mesajla kişilere gider. */
const PRESENCE_EVERY = 20000;
const PRESENCE_STALE = 65000;

function presenceSend(friends, extra = {}) {
  if (!state.me || !state.me.name || !friends || !friends.length) return;
  if (!isForeground()) return;
  const mine = Number(state.lastSeen[state.me.name]) || Date.now();
  state.online[state.me.name] = true;
  state.lastSeen[state.me.name] = mine;
  friends.forEach((friend) => {
    if (!friend || friend === state.me.name) return;
    relaySend(friend, { kind: 'presence', online: true, ts: mine, ...extra }, true).catch(() => {});
  });
}

function presenceOffline() {
  if (!state.me || !state.me.name) return;
  const friends = state.friends.filter((f) => f && f !== state.me.name);
  if (!friends.length) return;
  const ts = Date.now();
  state.online[state.me.name] = false;
  state.lastSeen[state.me.name] = ts;
  const item = { kind: 'presence', online: false, ts, from: state.me.name, id: crypto.randomUUID() };
  friends.forEach((friend) => {
    encryptPayload(friend, item)
      .then((envelope) => { if (envelope) return sendTo(friend, envelope); })
      .catch(() => {});
  });
}

function presenceLeaveNow() {
  if (!state.me || !state.me.name) return;
  if (state.online[state.me.name] !== true) return;
  presenceOffline();
}

let presenceTimer = null;
function presenceTick() {
  if (!state.me || !state.me.name) return;
  if (!isForeground()) {
    presenceLeaveNow();
    return;
  }
  const now = Date.now();
  if (state.online[state.me.name] !== true) {
    state.online[state.me.name] = true;
    state.lastSeen[state.me.name] = now;
  }
  let changed = false;
  state.friends.forEach((friend) => {
    if (!state.online[friend]) return;
    const seen = Number(state.presenceSeenAt[friend]) || 0;
    if (seen && now - seen > PRESENCE_STALE) {
      state.online[friend] = false;
      if (seen > (state.lastSeen[friend] || 0)) state.lastSeen[friend] = seen;
      changed = true;
    }
  });
  if (changed) {
    renderPeers();
    updatePeerSub();
  }
  const due = now - state.presenceAt >= PRESENCE_EVERY;
  const missing = state.friends.some((friend) => !state.presenceSeenAt[friend] && friend !== state.me.name);
  if ((due && state.friends.length) || missing) {
    state.presenceAt = now;
    presenceSend(state.friends);
  }
}

function presenceStart() {
  if (presenceTimer) return;
  presenceTimer = setInterval(presenceTick, 4000);
  presenceTick();
}

function presenceSet(friend, online, ts) {
  if (!friend || friend === state.me.name) return;
  const before = state.online[friend];
  const at = Number(ts) || Date.now();
  state.presenceSeenAt[friend] = at;
  state.online[friend] = Boolean(online);
  state.lastSeen[friend] = at;
  if (before !== state.online[friend]) {
    renderPeers();
    updatePeerSub();
  }
  if (state.peerName === friend) renderChatHeader();
}

async function heartbeat() { presenceTick(); }
function setAway(away) {
  if (!state.me || !state.me.name) return;
  if (away) presenceLeaveNow();
  else presenceTick();
}

/* Gelen kutuyu boşalt: yalnız sahibi olduğum listeyi oku (sunucu yolu). */
let pollBusy = false;
async function pollPeer() {
  if (pollBusy || !state.me || !state.me.name) return 200;
  pollBusy = true;
  try {
    const me = state.me;
    if (!me.entity) { await ensureIdentity(); return 200; }
    // Kendi adıma açılmış gönderen hatlarını oku; kutuları aç ve uygula.
    const lines = await DHT.linesFor(me);
    for (const line of lines) {
      // Görülmüş kutuları yeniden indirme: günlük istek hakkı boşa gitmesin.
      const fresh = line.cids.filter((cid) => !isSeen(cid));
      if (!fresh.length) continue;
      const boxes = await DHT.readLine(me, { ...line, cids: fresh });
      for (const item of boxes) {
        if (isSeen(item.cid)) continue;
        remember(item.cid);
        await handleIncoming(item.cid, item.envelope.from, JSON.stringify(item.envelope));
      }
    }
    if (DHT.down) return 429;
    return 200;
  } catch (error) {
    return 429;
  } finally {
    pollBusy = false;
  }
}

async function pollRelay(wait = false) {
  const status = await pollPeer();
  await identityTick();
  return status;
}

/* Eş ağı döngüsü: kısa bekleme, saygılı aralık (istek sınırı yok ama boşuna yük yok). */
let relayLoopRunning = false;
async function relayLoop() {
  if (relayLoopRunning) return;
  relayLoopRunning = true;
  while (state.me && state.me.name) {
    let pause = 2500;
    try {
      const status = await pollRelay(true);
      // Mesajlar artık doğrudan eşten eşe gider; taşıyıcı yalnız yedek.
      // Seyrek yoklama, ücretsiz sunucunun günlük istek hakkını korur.
      if (status === 200) pause = isForeground() ? 12000 : (window.Android ? 15000 : 60000);
      else pause = DHT.down ? 30000 : 15000;
    } catch (error) {
      pause = 15000;
    }
    await new Promise((done) => setTimeout(done, pause));
  }
  relayLoopRunning = false;
}

function startRelay() {
  ensureIdentity().then(() => identityTick(true)).catch(() => {});
  relayLoop();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearFeedMedia();
      if (state.hiddenOpen) {
        state.hiddenOpen = false;
        renderPeers();
      }
      return;
    }
    pollRelay(false).catch(() => {});
    if (feedPanelActive() && state.peerName) renderFeed(state.peerName);
  });
}

/* Medya parçalarını topla; hepsi gelince şifreyi çöz.
   Parçalar aynı anda (eşten eşe) gelebilir: aynı medya için sıraya al ki
   biri diğerinin IndexedDB kaydını ezmesin. */
const partQueues = new Map();
function collectPart(row, envelope) {
  const mid = String((envelope && envelope.mid) || '') || 'part';
  const prev = partQueues.get(mid) || Promise.resolve();
  const next = prev.then(() => storePart(row, envelope)).catch(() => {});
  partQueues.set(mid, next);
  next.finally(() => { if (partQueues.get(mid) === next) partQueues.delete(mid); });
  return next;
}

async function storePart(row, envelope) {
  remember(row.id);
  const mid = String(envelope.mid || '');
  const total = Number(envelope.n) || 0;
  const index = Number(envelope.p) - 1;
  if (!mid || total < 1 || index < 0 || index >= total) return;

  const record = (await storeGet('parts', mid)) || { n: total, list: [] };
  record.n = total;
  record.list = record.list || [];
  record.list[index] = String(envelope.ct || '');
  let got = 0;
  for (let i = 0; i < total; i++) {
    if (record.list[i]) got++;
  }
  if (got < total) {
    await storeSet('parts', mid, record);
    return;
  }
  await storeDel('parts', mid);

  let payload = null;
  try {
    payload = await decryptPayload({
      v: 1, from: envelope.from, pub: envelope.pub, iv: envelope.iv, ct: record.list.join(''),
    });
  } catch (error) { payload = null; }
  if (!payload || payload.from !== envelope.from) return;
  applyIncoming(payload);
}

function renderChatHeader() {
  const friend = state.peerName;
  if (!friend) return;
  const profile = friendProfile(friend);
  const online = Boolean(state.online[friend]);
  $('#peer-name').textContent = profile.alias || friend;
  const sub = $('#peer-sub');
  sub.textContent = online ? 'çevrimiçi' : lastSeenLabel(friend);
  sub.classList.toggle('online', online);
  sub.classList.toggle('offline', !online);
}

function updatePeerSub() {
  if (!state.peerName) return;
  renderChatHeader();
}

function renderMessagesIf(friend) {
  if (state.peerName === friend) {
    // Çağıran taraf yeni mesajı zaten sakladı; listeyi baştan çizme.
    const list = loadMsgs(friend);
    const last = list[list.length - 1];
    if (last) appendMessage(friend, last);
    return;
  }
  renderPeers();
  if (isHidden(friend) && !state.hiddenOpen) toast('Gizli sohbette yeni mesaj');
  else toast(`${friend}: yeni mesaj`);
}

function refreshMessagesIf(friend) {
  if (state.peerName === friend) {
    renderMessages(friend);
    return;
  }
  renderPeers();
}

/* ---------- tema ---------- */
function applyTheme(id) {
  state.theme = id;
  document.documentElement.dataset.theme = id;
  $$('.swatch').forEach((b) => (b.dataset.active = String(b.dataset.theme === id)));
  saveProfile({ theme: id });
}

function renderSwatches(target) {
  target.innerHTML = '';
  THEMES.forEach((t) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'swatch';
    b.dataset.theme = t.id;
    b.title = t.label;
    b.setAttribute('aria-label', `Tema: ${t.label}`);
    b.style.background = t.color;
    b.addEventListener('click', () => applyTheme(t.id));
    target.append(b);
  });
}

/* ---------- ağ: PeerJS ---------- */
const PEER_OPTIONS = {
  debug: 1,
  config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] },
};

function setNet(text, ok = true) {
  const el = $('#net-state');
  el.textContent = text;
  el.style.opacity = ok ? '1' : '.6';
}

async function startPeer() {
  if (state.peer) {
    try { state.peer.destroy(); } catch (error) { /* yok */ }
    state.peer = null;
  }

  setNet('bağlanıyor…');
  const address = await addressOf(state.me.name);
  const peer = new Peer(address, PEER_OPTIONS);
  state.peer = peer;

  peer.on('open', () => {
    setNet('çevrimiçi');
    heartbeat();
    presenceSend(state.friends);
    // Eş bağlantısı hazır: taşıyıcıya ad kaydını ve bildirim adresini tazele.
    identityTick(true).catch(() => {});
    registerPushNow().catch(() => {});
  });

  peer.on('error', (error) => {
    if (error.type === 'unavailable-id') {
      nameTaken();
      return;
    }
    if (error.type === 'peer-unavailable') return; // karşı taraf çevrimdışı
    setNet('bağlantı hatası', false);
  });

  peer.on('connection', (conn) => {
    conn.on('data', (data) => handleData(conn, data));
  });
}

/* Eş bağlantısı bekçisi: PeerJS sunucusu koptuysa 30 saniyede bir yeniden dene.
   Böylece uygulama arka planda/kilitta kalınca bile kişi bulunur ve mesaj gider. */
let watchdogAt = 0;
/* Dışarıya bağlantı aynası: varsayılan PeerJS sunucusu (0.peerjs.com).
   Eş yalnız gelen bağlantı beklemekle kalmaz, kişiye de buradan ulaşmayı dener. */
function knownPeer() {
  const now = Date.now();
  const p = state.known;
  if (p && !p.destroyed && !p.disconnected) return p;
  if (p && now - (state.knownAt || 0) < 30000) return null;
  state.knownAt = now;
  try {
    if (state.known) { try { state.known.destroy(); } catch (error) { /* yok */ } }
    state.known = new Peer();
    return state.known;
  } catch (error) { return null; }
}
function peerWatchdog() {
  setInterval(() => {
    if (!state.me || !state.me.name) return;
    if (document.visibilityState === 'hidden' && !window.Android) return;
    const peer = state.peer;
    const dead = !peer || peer.destroyed || peer.disconnected;
    const mirror = state.known;
    const mirrorDead = !mirror || mirror.destroyed || mirror.disconnected;
    if (!dead && !mirrorDead) return;
    const now = Date.now();
    if (now - watchdogAt < 25000) return;
    watchdogAt = now;
    if (mirrorDead) { try { state.known = null; } catch (error) { /* yok */ } knownPeer(); }
    if (dead) startPeer();
  }, 20000);
}

function nameTaken() {
  setNet('ad kullanımda', false);
  try { state.peer.destroy(); } catch (error) { /* yok */ }
  state.peer = null;

  // Ad yalnızca yeni kayıt formunda değiştirilir. Kayıtlı kimlikle açılışta
  // girişe geri düşme; aynı ad başka oturumda da olsa uygulama açık kalır.
  const onLogin = !$('#login').hidden;
  if (onLogin) {
    $('#login-hint').textContent =
      'Bu kullanıcı adı şu an başka bir cihazda açık. Başka bir ad seçin.';
    $('#name-input').focus();
    return;
  }
  toast('Bu ad şu an başka bir cihazda açık. Bağlantı bekleniyor.');
}

/* Bağlantı kur. Karşı taraf çevrimdışıysa hata verir.
   Önce dışa bağlantı aynası (varsayılan PeerJS), o yoksa kendi eş sunucumuz. */
function connectTo(name, timeoutMs = 8000) {
  return new Promise((resolve, reject) => {
    addressOf(name).then((address) => {
      let done = false;
      let timer = null;
      const finish = (error, conn) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        if (error) reject(error);
        else resolve(conn);
      };
      timer = setTimeout(() => finish(new Error('offline')), timeoutMs);

      const attempt = (peer) => {
        if (!peer || done) return;
        const onPeerError = (error) => {
          if (error && error.type === 'peer-unavailable') finish(new Error('offline'));
        };
        if (peer.on) peer.on('error', onPeerError);
        let conn;
        try {
          conn = peer.connect(address, { reliable: true });
        } catch (error) {
          finish(new Error('offline'));
          return;
        }
        conn.on('open', () => { if (peer.off) peer.off('error', onPeerError); finish(null, conn); });
        conn.on('error', () => finish(new Error('offline')));
      };

      const mirror = knownPeer();
      if (mirror) {
        if (mirror.open) { attempt(mirror); return; }
        const boot = setTimeout(() => { if (!done && state.peer) attempt(state.peer); }, Math.min(2500, Math.max(800, timeoutMs - 2500)));
        mirror.on('open', () => { clearTimeout(boot); attempt(mirror); });
        mirror.on('error', () => { clearTimeout(boot); if (state.peer) attempt(state.peer); else finish(new Error('offline')); });
        return;
      }
      attempt(state.peer);
    }).catch(() => reject(new Error('offline')));
  });
}

/* Tek seferlik gönderim. Bağlantı açılır, veri gider, kapanır. */
async function sendTo(name, payload) {
  try {
    const conn = await connectTo(name, 7000);
    conn.send(payload);
    setTimeout(() => { try { conn.close(); } catch (error) { /* yok */ } }, 3000);
    return true;
  } catch (error) {
    return false;
  }
}

/* Gelen veriler (doğrudan bağlantı) */
function handleData(conn, data) {
  if (!data || typeof data !== 'object') return;
  // Kişi bizden açık anahtar istedi: ver (taşıyıcı kapalıyken arama böyle çalışır).
  if (data.kind === 'key-ask') {
    answerKeyAsk(conn);
    return;
  }
  // Medya parçası (şifreli zarfın bir dilimi) doğrudan eşten geldi.
  if (!data.kind && data.mid && data.p && data.n && data.ct) {
    const from = normalizeName(data.from || '');
    if (from && from !== state.me.name) markOnline(from);
    collectPart({ id: `${data.mid}:p${data.p}`, from: data.from, blob: JSON.stringify(data) }, data).catch(() => {});
    return;
  }
  // Şifreli zarf doğrudan eşten geldi (eşten eşe): cihazda çöz.
  if (!data.kind && data.v && data.from && data.pub && data.iv && data.ct) {
    const from = normalizeName(data.from || '');
    if (from && from !== state.me.name) markOnline(from);
    decryptPayload(data)
      .then((payload) => {
        if (!payload) return;
        if (from && from !== state.me.name && !isFriend(from) && payload.kind === 'msg') {
          // Arkadaş olmayan biri yazdı: mesajı gösterme, uygulamada isteği göster.
          showRequest(from);
        }
        if (payload.from === from) applyIncoming(payload);
      })
      .catch(() => {});
    flushOutbox(from).catch(() => {});
    return;
  }
  const from = normalizeName(data.from || '');
  if (from && from !== state.me.name) markOnline(from);
  applyIncoming(data);
}

/* Açık anahtar isteğine yanıt: ad, anahtar, görünen ad ve fotoğraf. */
async function answerKeyAsk(conn) {
  try {
    const { pub } = await loadKeys();
    const profile = myProfile();
    conn.send({
      kind: 'key-answer', from: state.me.name, pub,
      alias: profile.alias || '', photo: profile.photo || '',
    });
  } catch (error) { /* yok */ }
}

function markOnline(name) {
  if (!name || name === state.me.name) return;
  const now = Date.now();
  state.presenceSeenAt[name] = now;
  state.lastSeen[name] = now;
  if (state.online[name] === true) return;
  state.online[name] = true;
  renderPeers();
  updatePeerSub();
}

/* Gelen veriler (kuyruktan veya doğrudan) */
async function applyIncoming(data) {
  if (!data || typeof data !== 'object') return;
  const from = normalizeName(data.from || '');
  if (!from) return;

  // Aynı paket iki yoldan gelebilir: bir kez işle.
  if (data.id) {
    if (isSeen(data.id)) return;
    remember(data.id);
  }

  switch (data.kind) {
    case 'presence': {
      presenceSet(from, data.online !== false, data.ts);
      break;
    }

    case 'msg': {
      markOnline(from);
      if (!isFriend(from) || !data.body) return;
      const record = {
        from,
        body: String(data.body).slice(0, 4000),
        ts: Number(data.ts) || Date.now(),
        id: data.id || '',
        delivered: true,
      };
      const reply = cleanReply(data.reply);
      if (reply) record.reply = reply;
      if (loadMsgs(from).some((m) => m.id && m.id === record.id)) break;
      pushMsg(from, record);
      renderMessagesIf(from);
      notifyNative(from, record.body);
      if (data.id) relaySend(from, { kind: 'ack', id: data.id }, true);
      break;
    }

    // Yazdığı mesajı düzeltti: metni güncelle.
    case 'msg-edit': {
      if (!isFriend(from) || !data.mid) break;
      const list = loadMsgs(from);
      const item = list.find((m) => m.id === data.mid && m.from === from && !m.media);
      if (!item) break;
      item.body = String(data.body || '').slice(0, 4000);
      item.edited = true;
      localStorage.setItem(msgsKey(from), JSON.stringify(list));
      if (state.peerName === from) refreshMessage(from, item);
      else renderPeers();
      break;
    }

    // Karşı taraf bir mesajını sildi.
    case 'msg-delete': {
      if (!isFriend(from) || !data.mid) break;
      const list = loadMsgs(from);
      const item = list.find((m) => m.id === data.mid && m.from === from);
      if (!item) break;
      const rest = list.filter((m) => m.id !== data.mid);
      localStorage.setItem(msgsKey(from), JSON.stringify(rest));
      state.msgs[from] = rest;
      if (item.media) storeDel('media', item.id);
      if (state.peerName === from) {
        const box = $('#messages');
        const row = box && item.id ? box.querySelector(`.msg-row[data-mid="${CSS.escape(item.id)}"]`) : null;
        if (row) {
          row.remove();
          if (!rest.length) renderMessages(from);
          else keepChatBottom(box);
        } else renderMessages(from);
      } else renderPeers();
      break;
    }

    // Karşı taraf tüm mesajlarını sildi.
    case 'msg-purge': {
      if (!isFriend(from)) break;
      const list = loadMsgs(from);
      const mine = list.filter((m) => m.from === from);
      if (!mine.length) break;
      const rest = list.filter((m) => m.from !== from);
      localStorage.setItem(msgsKey(from), JSON.stringify(rest));
      state.msgs[from] = rest;
      mine.forEach((m) => { if (m.media) storeDel('media', m.id); });
      if (state.peerName === from) {
        const box = $('#messages');
        if (box) {
          mine.forEach((m) => {
            if (m.id) box.querySelectorAll(`.msg-row[data-mid="${CSS.escape(m.id)}"]`).forEach((r) => r.remove());
          });
          if (!rest.length) renderMessages(from);
          else keepChatBottom(box);
        }
      } else renderPeers();
      break;
    }

    // Küçük haber satırı: bildirimde görünür, sohbette yer tutar.
    case 'media-note': {
      if (!isFriend(from) || !data.mid) break;
      markOnline(from);
      if (loadMsgs(from).some((m) => m.id === data.mid)) break;
      const noteRecord = {
        from,
        body: String(data.note || 'Medya'),
        ts: Number(data.ts) || Date.now(),
        id: data.mid,
        pending: true,
      };
      const noteReply = cleanReply(data.reply);
      if (noteReply) noteRecord.reply = noteReply;
      pushMsg(from, noteRecord);
      renderMessagesIf(from);
      notifyNative(from, noteRecord.body);
      break;
    }

    // Asıl medya: şifresi çözüldü, veriyi cihazda sakla ve mesajı tamamla.
    case 'media': {
      if (!isFriend(from) || !data.id || !data.data) break;
      markOnline(from);
      const mime = String(data.mime || '');
      const kind = mime.startsWith('video/') ? 'video' : mime.startsWith('audio/') ? 'audio' : 'photo';
      const dur = Number(data.dur) || 0;
      const label = kind === 'photo'
        ? '📷 Fotoğraf'
        : kind === 'video' ? `🎥 Video (${secs(dur)})` : `🎤 Sesli mesaj (${secs(dur)})`;
      await storeSet('media', data.id, String(data.data));
      const list = loadMsgs(from);
      const record = {
        from,
        body: label,
        ts: Number(data.ts) || Date.now(),
        id: data.id,
        delivered: true,
        media: { kind, mime, dur },
      };
      const mediaReply = cleanReply(data.reply);
      if (mediaReply) record.reply = mediaReply;
      const existing = list.find((m) => m.id === data.id);
      if (existing) {
        if (!record.reply && existing.reply) record.reply = existing.reply;
        Object.assign(existing, record);
        delete existing.pending;
        localStorage.setItem(msgsKey(from), JSON.stringify(list));
        if (state.peerName === from) refreshMessage(from, existing);
        else renderPeers();
      } else {
        pushMsg(from, record);
        renderMessagesIf(from);
      }
      relaySend(from, { kind: 'ack', id: data.id }, true);
      break;
    }

    case 'ack':
      markDelivered(from, data.id);
      break;

    case 'read':
      if (!isFriend(from)) break;
      markRead(from, data.ids);
      break;

    case 'friend-request':
      setFriendProfile(from, data);
      if (!isFriend(from) && from !== state.me.name) {
        // İstek gelince kişi listeye eklenir: sohbeti hemen açılabilir.
        addFriend(from);
        showRequest(from);
        notifyRequest(from);
      }
      break;

    case 'friend-accept':
      setFriendProfile(from, data);
      if (addFriend(from)) {
        toast(`${from} isteği kabul etti`);
        startChat(from);
      }
      break;

    case 'profile':
      setFriendProfile(from, data);
      break;

    case 'friend-reject':
      toast(`${from} isteği reddetti`);
      break;

    case 'call':
      if (!isFriend(from) || !data.room) break;
      // Eski davet: saatler sonra kuyruktan gelirse çaldırma.
      if (data.ts && Date.now() - Number(data.ts) > 60000) break;
      showIncomingCall(from, String(data.room), Boolean(data.video));
      break;

    case 'call-accept':
      if (live.rtc && live.rtcId === from) sendCallOffer(from);
      break;

    case 'call-reject':
      toast(`${from} aramayı reddetti`);
      if (live.rtc && live.friend === from) closeLive();
      break;

    case 'call-end':
      if (state.incoming && state.incoming.name === from) {
        $('#incoming').hidden = true;
        state.incoming = null;
      }
      if (live.friend === from) closeLive();
      break;

    case 'rtc-offer':
      await handleCallOffer(from, data);
      break;

    case 'rtc-answer':
      await handleCallAnswer(from, data);
      break;

    case 'call-cam':
      if (live.rtc && live.rtcId === from) {
        live.cam.set(from, Boolean(data.on));
        renderTiles();
      }
      break;

    // Sosyal akış: video, yorum, beğeni, emoji ve silme.
    case 'feed-post': {
      if (!isFriend(from)) break;
      markOnline(from);
      const info = socialUrlInfo(data.url);
      if (!info || !data.id) break;
      const list = feedFor(from);
      if (list.some((p) => p.id === data.id)) break;
      const post = cleanFeedPost({ id: data.id, url: info.href, from, name: data.name, ts: data.ts });
      if (!post) break;
      list.unshift(post);
      if (list.length > FEED_MAX_POSTS) list.splice(FEED_MAX_POSTS);
      saveFeed(from);
      if (state.peerName === from && feedPanelActive()) {
        prependFeedPost(from, post);
      } else {
        toast(`${feedAuthor(from, post)} bir ${info.label} videosu ekledi`);
      }
      break;
    }
    case 'feed-comment': {
      if (!isFriend(from) || !data.postId || !data.id) break;
      markOnline(from);
      const post = feedPost(from, String(data.postId));
      const body = feedCleanBody(data.body);
      if (!post || !body) break;
      const id = String(data.id).slice(0, 80);
      if (post.comments.some((c) => c.id === id)) break;
      post.comments.push({ id, from, name: cleanAlias(data.name), body, ts: Number(data.ts) || Date.now() });
      if (post.comments.length > FEED_MAX_COMMENTS) post.comments.splice(0, post.comments.length - FEED_MAX_COMMENTS);
      saveFeed(from);
      if (state.peerName === from) refreshFeedPost(from, post.id);
      break;
    }
    case 'feed-like': {
      if (!isFriend(from) || !data.postId) break;
      markOnline(from);
      const post = feedPost(from, String(data.postId));
      if (!post) break;
      const people = new Set(post.likes);
      if (data.on === true) people.add(from); else people.delete(from);
      post.likes = [...people];
      saveFeed(from);
      if (state.peerName === from) refreshFeedPost(from, post.id);
      break;
    }
    case 'feed-react': {
      if (!isFriend(from) || !data.postId || !FEED_EMOJIS.includes(data.emoji)) break;
      markOnline(from);
      const post = feedPost(from, String(data.postId));
      if (!post) break;
      const people = new Set(post.reactions[data.emoji] || []);
      if (data.on === true) people.add(from); else people.delete(from);
      if (people.size) post.reactions[data.emoji] = [...people]; else delete post.reactions[data.emoji];
      saveFeed(from);
      if (state.peerName === from) refreshFeedPost(from, post.id);
      break;
    }
    case 'feed-delete': {
      if (!isFriend(from) || !data.postId) break;
      markOnline(from);
      const list = feedFor(from);
      const post = list.find((p) => p.id === String(data.postId));
      if (!post || post.from !== from) break;
      state.feeds[from] = list.filter((p) => p.id !== post.id);
      saveFeed(from);
      if (state.peerName === from) removeFeedCard(from, post.id);
      break;
    }
  }
}

/* ---------- arkadaşlık ---------- */
function showRequest(name) {
  state.request = name;
  avatarInto($('#request-art'), name, friendProfile(name));
  $('#request-name').textContent = name;
  $('#request-modal').hidden = false;
}

async function acceptRequest() {
  const name = state.request;
  $('#request-modal').hidden = true;
  state.request = null;
  if (!name) return;

  addFriend(name);
  const queued = await relaySend(name, { kind: 'friend-accept', ...myProfile() }, undefined, true);
  startChat(name);
  toast(queued ? `${name} eklendi` : `${name} eklendi · yanıt bekliyor`);
}

async function rejectRequest() {
  const name = state.request;
  $('#request-modal').hidden = true;
  state.request = null;
  if (!name) return;
  await relaySend(name, { kind: 'friend-reject' });
}

/* Taşıyıcıya kayıtlı adlar (ad defteri): yazılan adla benzer olanlar.
   Kişi adını tam yazamadıysa ya da büyük/küçük harf farklıysa bulmayı kolaylaştırır. */
async function knownNames(needle) {
  try {
    if (!DHT || !DHT.readDirIndex) return [];
    const list = await DHT.readDirIndex(true);
    const rows = Array.isArray(list) ? list : [];
    const out = [];
    rows.forEach((row) => {
      const n = typeof row === 'string' ? row : row && row.n;
      if (!n || n === state.me.name) return;
      if (n === needle || n.includes(needle) || needle.includes(n)) out.push(n);
    });
    return [...new Set(out)].slice(0, 8);
  } catch (error) { return []; }
}

async function findUser() {
  const raw = $('#search-input').value;
  const name = normalizeName(raw);
  const box = $('#search-result');

  if (name.length < 3) {
    box.hidden = false;
    box.innerHTML = '<p class="hint">En az 3 karakter yazın.</p>';
    return;
  }
  if (name === state.me.name) {
    box.hidden = false;
    box.innerHTML = '<p class="hint">Bu sizin adınız.</p>';
    return;
  }

  box.hidden = false;
  box.innerHTML = '<p class="hint">Aranıyor…</p>';

  // 1) Taşıyıcıdaki ad kaydı (kasa): kişi uygulamayı kapatsa da adı bulunur.
  let jwk = await friendJwk(name, true);
  if (!jwk) jwk = await findAccount(name, 1);
  if (!jwk) jwk = await askKeyDirect(name);
  if (!jwk) {
    // 2) Kişi yeni kayıt olmuş ya da yeni açmış olabilir: kısa aralıklarla ara.
    for (let i = 0; i < 3 && !jwk; i++) {
      await new Promise((done) => setTimeout(done, 1200));
      jwk = await findAccount(name, 1);
      if (!jwk) jwk = await askKeyDirect(name);
    }
  }
  if (jwk) rememberFriendPub(name, jwk);
  if (!jwk) {
    // Kişi henüz taşıyıcıya kaydolmamış olabilir. Bilinen adlardan benzerlerini öner.
    let names = [];
    try { names = await knownNames(name); } catch (error) { names = []; }
    const hint = DHT && DHT.down
      ? `“${name}” şu an bulunamadı. Taşıyıcı sunucu kapalı; kişi uygulamayı açık tutuyorsa tekrar dene.`
      : `“${name}” bulunamadı. Kişi en az bir kez giriş yapmış olmalı.`;
    box.innerHTML = `<p class="hint">${hint}</p>` + (names.length
      ? `<div class="known-list">` + names.map((n) => `<button class="known-chip add-known" type="button" data-name="${n}">${n}</button>`).join('') + `</div>`
      : '');
    box.querySelectorAll('.add-known').forEach((btn) => {
      btn.addEventListener('click', () => {
        $('#search-input').value = btn.dataset.name || '';
        findUser().catch(() => {});
      });
    });
    return;
  }
  const profile = friendProfile(name);

  const online = Boolean(state.online[name]);
  renderPeers();

  const sub = online ? 'çevrimiçi' : lastSeenLabel(name);

  if (isFriend(name)) {
    box.innerHTML = `<div class="result-card"><div class="avatar">${initial(name)}</div>
      <div class="grow"><strong>${profile.alias || name}</strong><small>zaten kişilerinde · ${localize(sub)}</small></div>
      <button class="btn primary" id="result-open" type="button">Sohbet</button></div>`;
    avatarInto(box.querySelector('.avatar'), name, profile);
    $('#result-open').addEventListener('click', () => startChat(name));
    return;
  }

  box.innerHTML = `<div class="result-card"><div class="avatar">${initial(name)}</div>
    <div class="grow"><strong>${name}</strong><small>${sub}</small></div>
    <button class="btn primary" id="result-add" type="button">İstek gönder</button></div>`;
  avatarInto(box.querySelector('.avatar'), name, profile);

  $('#result-add').addEventListener('click', async (event) => {
    const button = event.currentTarget;
    button.disabled = true;
    const queued = await relaySend(name, { kind: 'friend-request', ...myProfile() }, undefined, true);
    if (queued) addFriend(name);
    toast(queued ? 'İstek gönderildi' : 'İstek gönderilemedi');
    button.textContent = queued ? 'Gönderildi' : 'Tekrar dene';
    button.disabled = queued;
    if (queued) {
      state.request = null;
      $('#request-modal').hidden = true;
      startChat(name);
    }
  });
}

/* ---------- çevrimiçilik ---------- */
function checkPresence() {
  heartbeat();
}

/* ---------- liste ---------- */
function renderPeers() {
  const list = $('#peers');
  list.innerHTML = '';
  updateHiddenBtn();

  if (state.friends.length === 0) {
    const li = document.createElement('li');
    li.className = 'scan';
    li.innerHTML = '<span class="pulse"></span><span>Henüz kişi yok. Yukarıdan ara.</span>';
    list.append(li);
    return;
  }

  // Gizli sohbetler yalnız PIN açıkken görünür. Favoriler üstte durur.
  const shown = state.friends.filter((friend) => !isHidden(friend) || state.hiddenOpen);
  const sorted = [...shown].sort((a, b) => Number(isFav(b)) - Number(isFav(a)));

  if (sorted.length === 0) {
    const li = document.createElement('li');
    li.className = 'scan';
    li.innerHTML = '<span class="pulse"></span><span>Tüm sohbetler gizli. PIN ile aç.</span>';
    list.append(li);
  }

  sorted.forEach((friend) => {
    const profile = friendProfile(friend);
    const online = Boolean(state.online[friend]);
    const li = document.createElement('li');
    li.className = 'peer';
    li.dataset.key = friend;
    li.setAttribute('aria-selected', String(state.peerName === friend));

    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatarInto(avatar, friend, profile);

    const meta = document.createElement('div');
    meta.className = 'peer-meta';
    const strong = document.createElement('strong');
    if (isFav(friend)) {
      const star = document.createElement('span');
      star.className = 'badge-star';
      star.textContent = '★ ';
      strong.append(star);
    }
    if (isHidden(friend)) {
      const lock = document.createElement('span');
      lock.className = 'badge-lock';
      lock.textContent = '🔒 ';
      strong.append(lock);
    }
    strong.append(document.createTextNode(profile.alias || friend));
    const small = document.createElement('small');
    small.textContent = online ? 'çevrimiçi' : lastSeenLabel(friend);
    small.className = online ? 'online' : 'offline';
    meta.append(strong, small);

    const dot = document.createElement('span');
    dot.className = `dot ${online ? 'on' : ''}`;

    li.append(avatar, meta, dot);

    // Uzun bas (telefon) veya sağ tık (bilgisayar): favori / gizle menüsü.
    let pressTimer = null;
    let longPressed = false;
    const cancelPress = () => clearTimeout(pressTimer);
    li.addEventListener('pointerdown', (event) => {
      if (event.button !== undefined && event.button !== 0) return;
      longPressed = false;
      cancelPress();
      pressTimer = setTimeout(() => {
        longPressed = true;
        openChatMenu(friend);
      }, 500);
    });
    li.addEventListener('pointerup', cancelPress);
    li.addEventListener('pointerleave', cancelPress);
    li.addEventListener('pointercancel', cancelPress);
    li.addEventListener('contextmenu', (event) => {
      event.preventDefault();
      openChatMenu(friend);
    });
    li.addEventListener('click', () => {
      if (longPressed) {
        longPressed = false;
        return;
      }
      startChat(friend);
    });
    list.append(li);
  });
}

/* ---------- sohbet ---------- */
/* Sohbet açıkken sol barı gizle: yalnız sohbet ekranı kalsın. */
function syncChatMode() {
  const app = $('#app');
  const convo = $('#convo');
  if (app && convo) app.classList.toggle('in-chat', !convo.hidden);
}

function startChat(friend) {
  if (!isFriend(friend)) return;
  cancelEdit();
  cancelReply();

  // Arama sonucu kartı eskirse gizle.
  $('#search-result').hidden = true;
  $('#search-result').innerHTML = '';
  $('#search-input').value = friend;

  clearFeedMedia();
  state.peerName = friend;
  state.docs[friend] ??= [];
  state.perms[friend] ??= [];

  $('#empty').hidden = true;
  $('#live').hidden = true;
  $('#convo').hidden = false;
  syncChatMode();

  // Önce sohbet sekmesini ve dar ekran yerleşimini aç ki mesajlar ölçülebilsin.
  $$('.tab').forEach((t) => t.classList.toggle('active', t.dataset.panel === 'chat'));
  $$('.panel').forEach((p) => p.classList.toggle('active', p.dataset.panel === 'chat'));
  if (window.matchMedia('(max-width: 900px)').matches) {
    $('#app').classList.remove('list-open');
  }

  renderChatHeader();

  renderPeers();
  renderMessages(friend);
  renderDocs(friend);
  renderPerms(friend);
  markChatRead(friend);
}

/* Bildirimden veya bağlantıdan gelen sohbeti aç. */
function openChatFromLink(name) {
  const friend = normalizeName(name || '');
  if (!friend) return;
  if (!state.me || !state.me.name) {
    try { sessionStorage.setItem('kanka.pendingChat', friend); } catch (error) { /* yok */ }
    return;
  }
  if (!isFriend(friend)) {
    toast('Sohbet bulunamadı');
    return;
  }
  if (state.peerName !== friend) startChat(friend);
  else markChatRead(friend);
}

function chatFromUrl() {
  try {
    return new URLSearchParams(location.search).get('chat') || '';
  } catch (error) {
    return '';
  }
}

/* APK paylaş menüsünden gelen sosyal akış linki. */
function feedLinkFromUrl() {
  try {
    const link = new URLSearchParams(location.search).get('feed') || '';
    return /^https?:\/\//i.test(link.trim()) ? link.trim() : '';
  } catch (error) {
    return '';
  }
}

/* Linki sosyal akışta uygun yere koy, akış sekmesini (ya da ilk sohbeti) aç. */
function openFeedFromLink(raw) {
  const link = String(raw || '').trim();
  if (!/^https?:\/\//i.test(link)) return;
  const remember = () => {
    try { sessionStorage.setItem('kanka.pendingFeed', link); } catch (error) { /* yok */ }
  };
  if (!state.me || !state.me.name) {
    remember();
    return;
  }
  if (!state.peerName && state.friends.length) {
    const visible = state.friends.filter((f) => !isHidden(f));
    if (visible.length) startChat(visible[0]);
  }
  const input = $('#feed-url');
  if (input) input.value = link;
  if (!state.peerName) {
    // Hiç arkadaş yok: linki beklet. Giriş/geri dönüşte onKankaForeground dener.
    remember();
    toast('Arkadaş ekleyince video akışa eklenecek');
    return;
  }
  $$('.tab').forEach((t) => t.classList.toggle('active', t.dataset.panel === 'feed'));
  $$('.panel').forEach((p) => p.classList.toggle('active', p.dataset.panel === 'feed'));
  if (state.peerName) renderFeed(state.peerName);
  try { history.replaceState({}, '', location.pathname); } catch (error) { /* yok */ }
  addFeedLink().catch(() => {});
}

/* Bekleyen paylaşım iletisini oturum/sohbet hazır olunca işle. */
function consumePendingFeed(friend) {
  if (!state.me || !state.me.name) return;
  try {
    const shared = sessionStorage.getItem('kanka.pendingFeed');
    if (!shared) return;
    if (!state.peerName && !state.friends.length) return;
    if (friend && !state.peerName && isFriend(friend)) startChat(friend);
    sessionStorage.removeItem('kanka.pendingFeed');
    openFeedFromLink(shared);
  } catch (error) { /* yok */ }
}

/* Medya balonu: resim, video veya sesli mesaj. */
function renderMedia(el, m) {
  const kind = m.media.kind;

  if (kind === 'photo') {
    const img = document.createElement('img');
    img.className = 'msg-img';
    img.alt = m.body || 'Fotoğraf';
    img.addEventListener('click', () => {
      if (!img.src) return;
      $('#media-view-img').src = img.src;
      $('#media-view').hidden = false;
    });
    storeGet('media', m.id).then((data) => {
      if (data) img.src = data;
      else el.append(missingNote());
    });
    el.append(img);
    return;
  }

  if (kind === 'video') {
    const video = document.createElement('video');
    video.className = 'msg-video';
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    el.append(video);
    mediaUrl(m.id).then((url) => {
      if (url) video.src = url;
      else el.append(missingNote());
    });
    return;
  }

  // Sesli mesaj: dalga formu, süre sayacı, oynat/duraklat. Dalga formu elle sürüklenerek istenen saniyeye çekilir.
  const row = document.createElement('div');
  row.className = 'voice';
  const play = document.createElement('button');
  play.type = 'button';
  play.className = 'voice-btn voice-play';
  play.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="ico-play" d="M8 5v14l11-7z"/><path class="ico-pause" d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
  play.setAttribute('aria-label', 'Sesli mesajı oynat');

  // Dalga formu (görseldeki dikey çubuklar). Her çubuk aynı yükseklikte değil, sesin ritmine benzer.
  const wave = document.createElement('button');
  wave.type = 'button';
  wave.className = 'voice-wave';
  wave.setAttribute('aria-label', 'Sesli mesajı sarmak için dokun veya sürükle');
  const BARS = 48;
  const bars = [];
  for (let i = 0; i < BARS; i += 1) {
    const bar = document.createElement('i');
    const h = 0.25 + 0.75 * Math.abs(Math.sin(i * 1.7) * 0.6 + Math.sin(i * 0.53) * 0.4);
    bar.style.setProperty('--h', h.toFixed(2));
    wave.append(bar);
    bars.push(bar);
  }

  const time = document.createElement('span');
  time.className = 'voice-time';
  const total = Math.max(0, Number(m.media.dur) || 0);
  time.textContent = `0:00 / ${secs(total)}`;

  row.append(play, wave, time);
  el.append(row);

  let audio = null;
  let totalDur = total;
  let loadingUrl = null;

  const setPlayIcon = (playing) => {
    play.classList.toggle('is-playing', playing);
    play.setAttribute('aria-label', playing ? 'Sesli mesajı duraklat' : 'Sesli mesajı oynat');
  };

  const paintProgress = () => {
    const dur = (audio && isFinite(audio.duration) && audio.duration > 0) ? audio.duration : totalDur;
    const cur = audio ? audio.currentTime : 0;
    const ratio = dur > 0 ? Math.min(1, Math.max(0, cur / dur)) : 0;
    bars.forEach((bar, i) => bar.classList.toggle('played', (i + 0.5) / BARS <= ratio));
    time.textContent = `${secs(cur)} / ${secs(dur)}`;
  };

  const ensureAudio = async () => {
    if (audio) return audio;
    if (loadingUrl) return loadingUrl;
    loadingUrl = (async () => {
      const url = await mediaUrl(m.id);
      if (!url) {
        toast('Ses bulunamadı');
        loadingUrl = null;
        return null;
      }
      audio = new Audio(url);
      audio.preload = 'metadata';
      if (isFinite(audio.duration) && audio.duration > 0) totalDur = audio.duration;
      audio.addEventListener('loadedmetadata', () => {
        if (isFinite(audio.duration) && audio.duration > 0) totalDur = audio.duration;
        paintProgress();
      });
      audio.addEventListener('timeupdate', paintProgress);
      audio.addEventListener('ended', () => { setPlayIcon(false); audio.currentTime = 0; paintProgress(); });
      audio.addEventListener('pause', () => setPlayIcon(false));
      audio.addEventListener('play', () => setPlayIcon(true));
      loadingUrl = null;
      return audio;
    })();
    return loadingUrl;
  };

  play.addEventListener('click', async () => {
    const a = await ensureAudio();
    if (!a) return;
    if (a.paused) {
      if (voiceAudio && voiceAudio !== a) voiceAudio.pause();
      voiceAudio = a;
      try {
        await a.play();
      } catch (error) {
        toast('Ses oynatılamadı');
      }
    } else {
      a.pause();
    }
  });

  // Dalga formu: dokun veya sürükle -> o orana karşılık gelen saniyeye atla.
  const seekFromX = async (clientX) => {
    const a = await ensureAudio();
    if (!a) return;
    const dur = (isFinite(a.duration) && a.duration > 0) ? a.duration : totalDur;
    if (!(dur > 0)) return;
    const rect = wave.getBoundingClientRect();
    if (!rect.width) return;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    a.currentTime = ratio * dur;
    paintProgress();
  };

  let dragging = false;
  const onDrag = (event) => {
    if (!dragging) return;
    event.preventDefault();
    seekFromX(event.clientX);
  };
  wave.addEventListener('pointerdown', (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    dragging = true;
    try { wave.setPointerCapture(event.pointerId); } catch (error) { /* yok */ }
    seekFromX(event.clientX);
    event.stopPropagation();
  });
  wave.addEventListener('pointermove', onDrag);
  wave.addEventListener('pointerup', (event) => {
    if (!dragging) return;
    dragging = false;
    try { wave.releasePointerCapture(event.pointerId); } catch (error) { /* yok */ }
    seekFromX(event.clientX);
  });
  wave.addEventListener('pointercancel', () => { dragging = false; });
  // Klavye ile ulaşılabilirlik.
  wave.addEventListener('keydown', async (event) => {
    const a = await ensureAudio();
    if (!a) return;
    const dur = (isFinite(a.duration) && a.duration > 0) ? a.duration : totalDur;
    if (!(dur > 0)) return;
    if (event.key === 'ArrowLeft') { event.preventDefault(); a.currentTime = Math.max(0, (a.currentTime || 0) - 5); paintProgress(); }
    if (event.key === 'ArrowRight') { event.preventDefault(); a.currentTime = Math.min(dur, (a.currentTime || 0) + 5); paintProgress(); }
  });

  paintProgress();
}

function missingNote() {
  const note = document.createElement('span');
  note.className = 'media-missing';
  note.textContent = 'medya bulunamadı';
  return note;
}

let jumpTimer = null;

/* Alıntıya dokununca yanıtlanan mesaja kaydır ve kısa süre vurgula. */
function jumpToMessage(mid) {
  const box = $('#messages');
  if (!box || !mid) {
    toast('Orijinal mesaj bulunamadı');
    return;
  }
  const rows = [...box.querySelectorAll('.msg-row')];
  const target = rows.find((r) => r.dataset.mid === mid);
  if (!target) {
    toast('Orijinal mesaj bulunamadı');
    return;
  }
  target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  // Aradan sonra sohbet yine en altta kalsın.
  setTimeout(() => stickBottom(box), 900);
  box.querySelectorAll('.msg-row.flash').forEach((r) => r.classList.remove('flash'));
  target.classList.add('flash');
  clearTimeout(jumpTimer);
  jumpTimer = setTimeout(() => target.classList.remove('flash'), 1800);
}

/* Alıntı balonu: yalnız yanıtlanan mesajı taşır. */
let cloudObserver = null;

function cloudPath(w, h) {
  const r = 12;
  const x0 = r, y0 = r, x1 = w - r, y1 = h - r;
  const innerW = x1 - x0;
  const innerH = y1 - y0;
  if (innerW < 30 || innerH < 24) return '';
  const topN = Math.max(2, Math.ceil(innerW / 56));
  const sideN = Math.max(1, Math.ceil(innerH / 56));
  const cw = innerW / topN;
  const ch = innerH / sideN;
  const f = (n) => n.toFixed(1);
  let d = `M ${f(x0)} ${f(y0)}`;
  for (let i = 0; i < topN; i++) {
    d += ` A ${f(cw / 2)} ${r} 0 0 1 ${f(x0 + cw * (i + 1))} ${f(y0)}`;
  }
  for (let i = 0; i < sideN; i++) {
    d += ` A ${r} ${f(ch / 2)} 0 0 1 ${f(x1)} ${f(y0 + ch * (i + 1))}`;
  }
  for (let i = 0; i < topN; i++) {
    d += ` A ${f(cw / 2)} ${r} 0 0 1 ${f(x1 - cw * (i + 1))} ${f(y1)}`;
  }
  for (let i = 0; i < sideN; i++) {
    d += ` A ${r} ${f(ch / 2)} 0 0 1 ${f(x0)} ${f(y1 - ch * (i + 1))}`;
  }
  return d + ' Z';
}

function drawCloud(cloud) {
  const w = cloud.clientWidth;
  const h = cloud.clientHeight;
  if (w < 40 || h < 30) return;
  const shape = cloud.querySelector('.cloud-shape');
  const path = shape && shape.querySelector('path');
  if (!shape || !path) return;
  shape.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const d = cloudPath(w, h);
  if (d) path.setAttribute('d', d);
}

function watchCloud(cloud) {
  if (!window.ResizeObserver) return;
  if (!cloudObserver) {
    cloudObserver = new ResizeObserver((entries) => {
      entries.forEach((entry) => drawCloud(entry.target));
    });
  }
  cloudObserver.observe(cloud);
}

function buildQuoteSquare(reply, mine) {
  const box = document.createElement('button');
  box.type = 'button';
  box.className = `quote-square ${mine ? 'out' : 'in'}`;
  box.title = `${reply.name || reply.from}: ${reply.body} · Orijinal mesaja git`;
  const who = document.createElement('strong');
  who.textContent = `↩ ${reply.name || reply.from}`;
  const line = document.createElement('span');
  line.textContent = reply.body;
  box.append(who, line);
  box.addEventListener('click', (event) => {
    event.stopPropagation();
    jumpToMessage(reply.id);
  });
  return box;
}

/* Metin yanıtı: düşünme balonu yalnız yanıt metnini taşır. */
function buildReplyCloud(m) {
  const wrap = document.createElement('div');
  wrap.className = 'cloud-wrap reply-cloud';

  const cloud = document.createElement('div');
  cloud.className = 'cloud-body';

  const ns = 'http://www.w3.org/2000/svg';
  const shape = document.createElementNS(ns, 'svg');
  shape.setAttribute('class', 'cloud-shape');
  shape.setAttribute('aria-hidden', 'true');
  shape.append(document.createElementNS(ns, 'path'));

  const content = document.createElement('div');
  content.className = 'cloud-content';

  const replyText = document.createElement('div');
  replyText.className = 'cloud-reply';
  replyText.textContent = m.pending ? `${m.body} · ${localize('yükleniyor…')}` : m.body;
  content.append(replyText);

  cloud.append(shape, content);

  const dots = document.createElementNS(ns, 'svg');
  dots.setAttribute('class', 'cloud-dots');
  dots.setAttribute('viewBox', '0 0 46 22');
  dots.setAttribute('aria-hidden', 'true');
  dots.innerHTML = '<circle cx="7" cy="6" r="5.5"/><circle cx="21" cy="12" r="4"/><circle cx="32" cy="16.5" r="2.6"/>';

  wrap.append(cloud, dots);
  return { wrap, content };
}

function buildMsgRow(m, friend) {
  const mine = m.from === state.me.name;
  const who = mine ? state.me.name : friend;
  const profile = friendProfile(who);

  // Satır: yuvarlak profil resmi + isim + balon.
  const row = document.createElement('div');
  row.className = `msg-row ${mine ? 'out' : 'in'}`;
  row.dataset.mid = m.id || '';

  const avatar = document.createElement('div');
  avatar.className = 'avatar msg-avatar';
  avatarInto(avatar, who, profile);

  const body = document.createElement('div');
  body.className = 'msg-body';

  const name = document.createElement('span');
  name.className = 'msg-name';
  name.textContent = profile.alias || who;
  body.append(name);

  // Metin yanıtı düşünme balonunda; alıntı altta kare balonda.
  const replyCloud = m.reply && !m.media ? buildReplyCloud(m) : null;
  let el;
  let metaHost;
  if (replyCloud) {
    el = replyCloud.wrap;
    el.classList.add(mine ? 'out' : 'in');
    metaHost = replyCloud.content;
  } else {
    el = document.createElement('div');
    el.className = `msg ${mine ? 'out' : ''}${m.media ? ' has-media' : ''}`;
    if (m.media) {
      renderMedia(el, m);
    } else {
      el.textContent = m.pending ? `${m.body} · ${localize('yükleniyor…')}` : m.body;
    }
    metaHost = el;
  }

  const meta = document.createElement('span');
  meta.className = 'meta';
  const tick = mine ? (m.delivered ? ' · ✔✔' : m.failed ? '' : ' · ✔') : '';
  const metaText = document.createElement('span');
  metaText.textContent = m.failed
    ? `${clock(m.ts)} · bekliyor`
    : clock(m.ts) + tick + (m.edited ? ' · düzenlendi' : '');
  meta.append(metaText);
  if (mine && !m.failed && (m.read || m.delivered)) {
    const reader = friendProfile(friend);
    const who = reader.alias || friend;
    const seen = document.createElement('span');
    seen.className = `read-avatar${m.read ? ' is-read' : ''}`;
    seen.title = m.read ? `${who} okudu` : `${who} · iletildi`;
    seen.setAttribute('aria-label', seen.title);
    avatarInto(seen, friend, reader);
    meta.append(seen);
  }
  if (mine) {
    // Kendi mesajım: düzenle veya sil.
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'msg-more';
    more.textContent = '⋯';
    more.title = 'Mesaj işlemleri';
    more.setAttribute('aria-label', 'Mesaj işlemleri');
    more.addEventListener('click', (event) => {
      event.stopPropagation();
      openMsgMenu(friend, m.id);
    });
    meta.append(more);
  }
  metaHost.append(meta);

  // Uzun bas veya sağ tık: yanıtla (kendi mesajımda düzenle/sil de var).
  const pressTarget = replyCloud ? el.querySelector('.cloud-body') : el;
  let pressTimer = null;
  pressTarget.addEventListener('pointerdown', (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    if (event.target.closest('.msg-more')) return;
    clearTimeout(pressTimer);
    pressTimer = setTimeout(() => openMsgMenu(friend, m.id), 500);
  });
  pressTarget.addEventListener('pointerup', () => clearTimeout(pressTimer));
  pressTarget.addEventListener('pointerleave', () => clearTimeout(pressTimer));
  pressTarget.addEventListener('pointercancel', () => clearTimeout(pressTimer));
  pressTarget.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    openMsgMenu(friend, m.id);
  });

  body.append(el);
  if (m.reply) body.append(buildQuoteSquare(m.reply, mine));

  if (mine) row.append(body, avatar);
  else row.append(avatar, body);
  return row;
}

/* Sohbet listesini en alta yapıştır: hemen, bir sonraki karede ve yazı tipi/medya yüklenince. */
function stickBottom(box) {
  if (!box) return;
  box.dataset.stick = '1';
  box.dataset.programmatic = '1';
  box.scrollTop = box.scrollHeight;
  requestAnimationFrame(() => { box.dataset.programmatic = '1'; box.scrollTop = box.scrollHeight; });
  setTimeout(() => { if (box.dataset.stick === '1') { box.dataset.programmatic = '1'; box.scrollTop = box.scrollHeight; } }, 120);
  setTimeout(() => { if (box.dataset.stick === '1') { box.dataset.programmatic = '1'; box.scrollTop = box.scrollHeight; } }, 400);
}

/* Yeni satır eklendiğinde veya medya yüklendiğinde kaydırılmış olsa bile en alta iner. */
function keepChatBottom(box) {
  if (!box) return;
  box.dataset.stick = '1';
  box.dataset.programmatic = '1';
  box.scrollTop = box.scrollHeight;
  requestAnimationFrame(() => { box.dataset.stick = '1'; box.dataset.programmatic = '1'; box.scrollTop = box.scrollHeight; });
  setTimeout(() => { if (box.dataset.stick === '1') { box.dataset.programmatic = '1'; box.scrollTop = box.scrollHeight; } }, 120);
}

/* Listenin sonuna bir satır ekle; tüm listeyi silip yeniden çizme. */
function appendMsgRow(box, friend, m) {
  const el = buildMsgRow(m, friend);
  el.classList.add('msg-appear');
  box.append(el);
  el.querySelectorAll('.cloud-body').forEach((cloud) => {
    drawCloud(cloud);
    watchCloud(cloud);
  });
  el.querySelectorAll('img, video').forEach((media) => {
    media.addEventListener('load', toBottomSafe(box));
    media.addEventListener('loadedmetadata', toBottomSafe(box));
  });
  keepChatBottom(box);
  return el;
}

function toBottomSafe(box) {
  return () => { if (box && box.dataset.stick === '1') box.scrollTop = box.scrollHeight; };
}

/* Var olan satırı yerinde tazele (düzenleme, okundu, yüklenen medya, dil değişimi). */
function replaceMsgRow(box, friend, m) {
  const rows = [...box.querySelectorAll('.msg-row')];
  const old = m.id ? rows.find((r) => r.dataset.mid === m.id) : rows[rows.length - 1];
  if (!old) return null;
  const wasStick = box.dataset.stick === '1';
  const beforeH = box.scrollHeight - old.offsetHeight;
  const el = buildMsgRow(m, friend);
  old.replaceWith(el);
  el.querySelectorAll('.cloud-body').forEach((cloud) => {
    drawCloud(cloud);
    watchCloud(cloud);
  });
  el.querySelectorAll('img, video').forEach((media) => {
    media.addEventListener('load', toBottomSafe(box));
    media.addEventListener('loadedmetadata', toBottomSafe(box));
  });
  // Satır yüksekliği değiştiyse ve en alttaysa, en altta kal.
  if (wasStick) box.scrollTop = box.scrollHeight;
  else {
    const delta = (box.scrollHeight - el.offsetHeight) - beforeH; // diğer satırların toplam yükseklik farkı
    if (delta) box.scrollTop += delta;
  }
  // Kaydırma olayı stick bayrağını bozmasın.
  box.dataset.stick = wasStick ? '1' : '0';
  return el;
}

/* Tek mesajı yerinde tazele; satır yoksa listeyi yeniden çiz. */
function refreshMessage(friend, m) {
  if (state.peerName !== friend) { renderPeers(); return; }
  const box = $('#messages');
  if (!box || box.dataset.friend !== friend) { renderMessages(friend); return; }
  if (!replaceMsgRow(box, friend, m)) renderMessages(friend);
  keepChatBottom(box);
}

function appendSystemNote(friend, text) {
  if (state.peerName !== friend) return;
  const box = $('#messages');
  if (!box || box.dataset.friend !== friend) return;
  const el = document.createElement('div');
  el.className = 'msg system note';
  el.textContent = text;
  box.append(el);
  keepChatBottom(box);
}

/* Sohbete geçici "görülmedi" uyarısını kaldır ya da ekle (bildirimsel durum). */
function syncOfflineWarn(friend) {
  if (state.peerName !== friend) return;
  const box = $('#messages');
  if (!box || box.dataset.friend !== friend) return;
  const show = Boolean(DHT && DHT.down);
  const warn = box.querySelector('.msg.system.warn');
  if (show && !warn) {
    const el = document.createElement('div');
    el.className = 'msg system warn';
    el.textContent = 'Taşıyıcı sunucu şu an yok. Mesajlar doğrudan eşten eşe gider; eş çevrimdışıysa bu cihazda bekler.';
    box.append(el);
    keepChatBottom(box);
  } else if (!show && warn) {
    warn.remove();
  }
}

/* Sohbete yeni mesaj: mevcut listenin altına ekle, kaydırmayı bozma. */
function appendMessage(friend, m) {
  if (state.peerName !== friend) { renderPeers(); return; }
  const box = $('#messages');
  if (!box || box.dataset.friend !== friend) { renderMessages(friend); return; }
  // İlk mesaj geldiyse "şifreli" sistem yazısı listenin başından kalksın.
  box.querySelectorAll('.e2e-note').forEach((el) => el.remove());
  appendMsgRow(box, friend, m);
  markChatRead(friend);
}

function renderMessages(friend) {
  const box = $('#messages');
  if (cloudObserver) cloudObserver.disconnect();
  box.innerHTML = '';
  box.dataset.friend = friend;
  box.dataset.friend = friend;

  const list = loadMsgs(friend);
  if (list.length === 0) {
    const el = document.createElement('div');
    el.className = 'msg system e2e-note';
    el.textContent = 'Mesajlar uçtan uca şifreli · sunucu okuyamaz';
    box.append(el);
  }
  // Taşıyıcı düğüm yoksa açıkça söyle; mesajlar eşten eşe gider.
  if (DHT && DHT.down) {
    const warn = document.createElement('div');
    warn.className = 'msg system warn';
    warn.textContent = 'Taşıyıcı sunucu şu an yok. Mesajlar doğrudan eşten eşe gider; eş çevrimdışıysa bu cihazda bekler.';
    box.append(warn);
  }

  // Kronolojik sıra: yanıt her zaman sohbetin en altında kalır.
  list.forEach((m) => box.append(buildMsgRow(m, friend)));

  box.querySelectorAll('.cloud-body').forEach((cloud) => {
    drawCloud(cloud);
    watchCloud(cloud);
  });

  // Her zaman en alta in; yeni mesaj, medya veya yazı tipi yüklemesi yüksekliği değiştirirse de takip et.
  box.querySelectorAll('img, video').forEach((media) => {
    media.addEventListener('load', toBottomSafe(box));
    media.addEventListener('loadedmetadata', toBottomSafe(box));
  });
  stickBottom(box);
  markChatRead(friend);
}

async function sendMessage(text, reply) {
  const friend = state.peerName;
  if (!friend) return;

  const id = crypto.randomUUID();
  const msg = { from: state.me.name, body: text, ts: Date.now(), id, delivered: false };
  if (reply) msg.reply = reply;
  pushMsg(friend, msg);
  appendMessage(friend, msg);

  const payload = { kind: 'msg', id, body: text, ts: msg.ts };
  if (reply) payload.reply = reply;
  const sent = await relaySend(friend, payload);

  if (!sent) {
    const list = loadMsgs(friend);
    const last = list.find((m) => m.id === id);
    if (last) {
      last.failed = true;
      localStorage.setItem(msgsKey(friend), JSON.stringify(list));
      refreshMessage(friend, last);
    }
  }
}

/* ---------- mesaj düzenleme ve silme ---------- */
function findMyMessage(friend, id) {
  const item = loadMsgs(friend).find((m) => m.id === id);
  return item && item.from === state.me.name ? item : null;
}

function startEdit(friend, id) {
  const item = findMyMessage(friend, id);
  closeMsgMenu();
  if (!item || item.media) return;
  cancelReply();
  state.editing = { friend, id };
  const input = $('#msg-input');
  input.value = item.body;
  $('#edit-bar').hidden = false;
  $('#send-label').textContent = 'Kaydet';
  syncSendMode();
  input.focus();
}

function cancelEdit() {
  if (!state.editing) return;
  state.editing = null;
  $('#edit-bar').hidden = true;
  $('#send-label').textContent = 'Gönder';
  $('#msg-input').value = '';
  syncSendMode();
}

async function saveEdit(text) {
  const edit = state.editing;
  if (!edit) return;
  state.editing = null;
  $('#edit-bar').hidden = true;
  $('#send-label').textContent = 'Gönder';
  syncSendMode();
  const list = loadMsgs(edit.friend);
  const item = list.find((m) => m.id === edit.id && m.from === state.me.name);
  if (!item) return;
  item.body = text;
  item.edited = true;
  localStorage.setItem(msgsKey(edit.friend), JSON.stringify(list));
  if (state.peerName === edit.friend) refreshMessage(edit.friend, item);
  const payload = { kind: 'msg-edit', id: crypto.randomUUID(), ts: Date.now(), mid: edit.id, body: text };
  relaySend(edit.friend, payload);
}

async function deleteMessage(friend, id) {
  closeMsgMenu();
  if (state.editing && state.editing.friend === friend && state.editing.id === id) cancelEdit();
  const item = findMyMessage(friend, id);
  if (!item) return;
  const rest = loadMsgs(friend).filter((m) => m.id !== id);
  localStorage.setItem(msgsKey(friend), JSON.stringify(rest));
  state.msgs[friend] = rest;
  if (item.media) await storeDel('media', id);
  if (state.peerName === friend) renderMessages(friend);
  const payload = { kind: 'msg-delete', id: crypto.randomUUID(), ts: Date.now(), mid: id };
  relaySend(friend, payload);
  toast('Mesaj silindi');
}

async function deleteMyMessages(friend) {
  closeMsgMenu();
  if (state.editing && state.editing.friend === friend) cancelEdit();
  const list = loadMsgs(friend);
  const mine = list.filter((m) => m.from === state.me.name);
  if (!mine.length) {
    toast('Silinecek mesajın yok');
    return;
  }
  const rest = list.filter((m) => m.from !== state.me.name);
  localStorage.setItem(msgsKey(friend), JSON.stringify(rest));
  state.msgs[friend] = rest;
  for (const m of mine) {
    if (m.media) await storeDel('media', m.id);
  }
  if (state.peerName === friend) renderMessages(friend);
  const payload = { kind: 'msg-purge', id: crypto.randomUUID(), ts: Date.now() };
  relaySend(friend, payload);
  toast('Mesajların silindi');
}

/* ---------- medya gönderimi (resim, ses, video) ---------- */
// Büyük içerik şifrelenir, parçalara bölünür ve kuyruğa bırakılır.
// Önce küçük bir haber satırı gider: bildirim ve anlık görünüm için.
const PART_CHARS = 400000;
let voiceAudio = null;
let voiceRec = null;
let videoRec = null;

async function sendMedia(friend, item, note) {
  const { id, ts, meta } = item;
  const reply = state.reply;
  cancelReply();
  await storeSet('media', id, item.data);
  const record = { from: state.me.name, body: note, ts, id, delivered: false, media: meta };
  if (reply) record.reply = reply;
  pushMsg(friend, record);
  appendMessage(friend, record);

  const notePayload = { kind: 'media-note', id: `${id}:n`, mid: id, ts, note };
  if (reply) notePayload.reply = reply;
  relaySend(friend, notePayload);

  let ok = false;
  let parts = null;
  try {
    const envelope = await encryptPayload(friend, {
      kind: 'media',
      id,
      ts,
      mime: item.mime,
      dur: item.dur || 0,
      data: item.data,
      reply,
      from: state.me.name,
    });
    if (envelope) {
      const result = await sendMediaParts(friend, id, envelope);
      ok = result.ok;
      parts = result.parts;
    }
  } catch (error) {
    ok = false;
  }

  if (!ok) {
    const list = loadMsgs(friend);
    const last = list.find((m) => m.id === id);
    if (last) {
      last.failed = true;
      localStorage.setItem(msgsKey(friend), JSON.stringify(list));
      refreshMessage(friend, last);
    }
  } else if (parts && parts.length) {
    // Karşı taraf medyayı alıp onaylamadıysa bir süre sonra parçaları yeniden gönder.
    scheduleMediaRetry(friend, id, parts);
  }
}

/* Medya onayı (ack) gelmezse parçaları giden kutusuna koy; eş gelince gitsin. */
function scheduleMediaRetry(friend, mid, parts) {
  setTimeout(() => {
    try {
      const list = loadMsgs(friend);
      const msg = list.find((m) => m.id === mid);
      if (!msg || msg.delivered) return;
      if (!state.me || !state.me.name) return;
      (async () => {
        for (let i = 0; i < parts.length; i++) {
          const old = await storeGet('outbox', `${mid}:p${i}`);
          if (!old) await outboxAdd(friend, `${mid}:p${i}`, parts[i], true);
        }
        flushOutbox(friend).catch(() => {});
      })().catch(() => {});
    } catch (error) { /* yok */ }
  }, 12000);
}

/* Medya zarfını parçala ve eşe doğrudan gönder.
   Doğrudan bağlantı yoksa parça taşıyıcıya bırakılır; o da yoksa giden kutusunda bekler. */
async function sendMediaParts(friend, mid, envelope) {
  const full = envelope.ct;
  const total = Math.ceil(full.length / PART_CHARS);
  const parts = [];
  for (let i = 0; i < total; i++) {
    parts.push({
      v: 1,
      from: envelope.from,
      pub: envelope.pub,
      iv: envelope.iv,
      mid,
      p: i + 1,
      n: total,
      ct: full.slice(i * PART_CHARS, (i + 1) * PART_CHARS),
    });
  }

  // 1) Doğrudan eşe: tek bağlantıda bütün parçalar sırayla.
  let conn = null;
  try {
    conn = await connectTo(friend, 8000);
  } catch (error) {
    conn = null;
  }
  let sent = 0;
  if (conn) {
    try {
      for (const part of parts) {
        conn.send(part);
        sent++;
        await new Promise((done) => setTimeout(done, 0));
      }
    } catch (error) { /* kalan parçalar aşağıda ele alınır */ }
  }

  // 2) Doğrudan gitmeyen parçalar: taşıyıcıya bırak, olmazsa giden kutusuna koy.
  let waiting = false;
  for (let i = sent; i < parts.length; i++) {
    const part = parts[i];
    const partId = `${mid}:p${i}`;
    let queued = false;
    // Taşıyıcı düşmüşse her parça için boşuna bekleme; doğrudan giden kutusuna koy.
    if (!DHT.down) {
      try {
        queued = Boolean(await Promise.race([
          postBlob(friend, partId, JSON.stringify(part)),
          new Promise((resolve) => setTimeout(() => resolve(false), 5000)),
        ]));
      } catch (error) {
        queued = false;
      }
    }
    if (!queued) {
      await outboxAdd(friend, partId, part, true);
      waiting = true;
    }
  }
  if (conn) {
    await drainConn(conn);
    try { conn.close(); } catch (error) { /* yok */ }
  }
  return { ok: !waiting, parts };
}

/* Alt taraftaki gönder/mikrofon düğmesi: yazı varsa "Gönder", boşsa mikrofon. */
function installKankaMic(btn) {
  if (btn.querySelector('.kanka-retro-mic')) return;
  const css = document.createElement('style');
  css.textContent = `
    #composer #send-btn > .kanka-retro-mic { display:none !important; pointer-events:none; }
    #composer:not(.has-text) #send-btn { font-size:0 !important; background-image:none !important; }
    #composer:not(.has-text) #send-btn > :not(.kanka-retro-mic),
    #composer:not(.has-text) #send-btn::before,
    #composer:not(.has-text) #send-btn::after { display:none !important; }
    #composer:not(.has-text) #send-btn > .kanka-retro-mic {
      display:block !important; width:32px; height:32px; flex-shrink:0; margin:auto;
    }`;
  document.head.append(css);
  btn.insertAdjacentHTML('beforeend', `<span aria-hidden="true" class="kanka-retro-mic">
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="105 105 344 344" style="display:block!important;width:100%;height:100%;stroke:none">
      <defs><filter id="kanka-mic-alpha" color-interpolation-filters="sRGB">
        <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.2 0 0 0 1.18"/>
      </filter><mask id="kanka-mic-mask" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="105" y="105" width="344" height="344">
        <image width="554" height="554" filter="url(#kanka-mic-alpha)" href="data:image/webp;base64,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"/>
      </mask></defs>
      <rect x="105" y="105" width="344" height="344" fill="currentColor" mask="url(#kanka-mic-mask)"/>
    </svg></span>`);
}

function syncSendMode() {
  const composer = $('#composer');
  const input = $('#msg-input');
  if (!composer || !input) return;
  const has = Boolean(input.value.trim()) || Boolean(state.editing);
  composer.classList.toggle('has-text', has);
  const btn = $('#send-btn');
  if (btn) {
    installKankaMic(btn);
    btn.title = has ? 'Gönder' : 'Sesli mesaj';
    btn.setAttribute('aria-label', has ? 'Gönder' : 'Sesli mesaj kaydet');
  }
}

function closeCamMenu() {
  const menu = $('#cam-menu');
  if (menu) menu.hidden = true;
  const btn = $('#media-camera');
  if (btn) btn.setAttribute('aria-expanded', 'false');
}

/* Ataçla seçilen dosyalar: resim küçültülür, video olduğu gibi gönderilir. */
async function sendAttachFiles(files) {
  if (!state.peerName) {
    toast('Önce bir sohbet seç');
    return;
  }
  let skipped = 0;
  for (const file of files) {
    const type = String(file.type || '');
    if (type.startsWith('image/')) {
      await sendPhoto(file);
    } else if (type.startsWith('video/')) {
      await sendVideoFile(file);
    } else {
      skipped++;
    }
  }
  if (skipped) toast('Sadece fotoğraf veya video eklenebilir');
}

/* Dosyadan video gönder: en fazla 8 MB. */
const MAX_VIDEO_FILE = 8000000;

function videoFileDuration(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const el = document.createElement('video');
    const done = (value) => {
      URL.revokeObjectURL(url);
      resolve(value);
    };
    el.preload = 'metadata';
    el.onloadedmetadata = () => {
      const d = Math.round(Number(el.duration));
      done(Number.isFinite(d) && d > 0 ? d : 0);
    };
    el.onerror = () => done(0);
    el.src = url;
  });
}

async function sendVideoFile(file) {
  const friend = state.peerName;
  if (!friend || !file) return;
  if (!String(file.type || '').startsWith('video/')) {
    toast('Sadece video seç');
    return;
  }
  if (file.size > MAX_VIDEO_FILE) {
    toast('Video çok büyük (en fazla 8 MB)');
    return;
  }
  let data;
  let dur = 0;
  try {
    dur = await videoFileDuration(file);
    data = await blobToDataUrl(file);
  } catch (error) {
    toast('Video açılamadı');
    return;
  }
  const mime = String(file.type || 'video/mp4').split(';')[0].trim() || 'video/mp4';
  toast('Video gönderiliyor…');
  await sendMedia(friend, {
    id: crypto.randomUUID(),
    ts: Date.now(),
    mime,
    dur,
    data,
    meta: { kind: 'video', mime, dur },
  }, dur ? `🎥 Video (${secs(dur)})` : '🎥 Video');
}

/* Resmi küçült ve sıkıştır: en fazla 1280 piksel, JPEG. */
async function preparePhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('resim'));
      el.src = url;
    });
    const scale = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    let quality = 0.75;
    let data = canvas.toDataURL('image/jpeg', quality);
    while (data.length > 520000 && quality > 0.4) {
      quality -= 0.1;
      data = canvas.toDataURL('image/jpeg', quality);
    }
    return data;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function sendPhoto(file) {
  const friend = state.peerName;
  if (!friend || !file) return;
  if (!String(file.type || '').startsWith('image/')) {
    toast('Sadece resim seç');
    return;
  }
  let data;
  try {
    data = await preparePhoto(file);
  } catch (error) {
    toast('Resim açılamadı');
    return;
  }
  await sendMedia(friend, {
    id: crypto.randomUUID(),
    ts: Date.now(),
    mime: 'image/jpeg',
    dur: 0,
    data,
    meta: { kind: 'photo', mime: 'image/jpeg', dur: 0 },
  }, '📷 Fotoğraf');
}

/* ---------- profil düzenleme ---------- */
let profileDraft = null;
const CROP_SIZE = 240;

function loadAvatarImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const el = new Image();
    el.onload = () => resolve({ img: el, url });
    el.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('resim'));
    };
    el.src = url;
  });
}

/* Kırpılan alanı 256 piksel kare, küçük JPEG olarak kaydet. */
function encodeAvatarImage(img, sx, sy, sw, sh) {
  const canvas = document.createElement('canvas');
  const draw = (size) => {
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#eef7f6';
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, size, size);
  };
  draw(256);
  let quality = 0.8;
  let data = canvas.toDataURL('image/jpeg', quality);
  while (data.length > 30000 && quality > 0.4) {
    quality -= 0.1;
    data = canvas.toDataURL('image/jpeg', quality);
  }
  if (data.length > 60000) {
    draw(128);
    quality = 0.7;
    data = canvas.toDataURL('image/jpeg', quality);
    while (data.length > 60000 && quality > 0.3) {
      quality -= 0.1;
      data = canvas.toDataURL('image/jpeg', quality);
    }
  }
  return data;
}

function cropBaseScale(crop) {
  return Math.max(CROP_SIZE / crop.img.naturalWidth, CROP_SIZE / crop.img.naturalHeight);
}

function cropClamp(crop) {
  const k = cropBaseScale(crop) * crop.zoom;
  const w = crop.img.naturalWidth * k;
  const h = crop.img.naturalHeight * k;
  crop.x = Math.min(0, Math.max(CROP_SIZE - w, crop.x));
  crop.y = Math.min(0, Math.max(CROP_SIZE - h, crop.y));
}

function drawCropPreview(crop) {
  const preview = $('#profile-preview');
  if (!preview) return;
  let canvas = preview.querySelector('canvas');
  if (!canvas) {
    preview.textContent = '';
    canvas = document.createElement('canvas');
    canvas.width = 156;
    canvas.height = 156;
    preview.append(canvas);
  }
  const ctx = canvas.getContext('2d');
  const k = cropBaseScale(crop) * crop.zoom;
  const side = CROP_SIZE / k;
  const sx = Math.max(0, Math.min(crop.img.naturalWidth - side, -crop.x / k));
  const sy = Math.max(0, Math.min(crop.img.naturalHeight - side, -crop.y / k));
  ctx.fillStyle = '#eef7f6';
  ctx.fillRect(0, 0, 156, 156);
  ctx.drawImage(crop.img, sx, sy, side, side, 0, 0, 156, 156);
}

function cropRender() {
  const crop = profileDraft && profileDraft.crop;
  if (!crop || !crop.imgEl) return;
  const k = cropBaseScale(crop) * crop.zoom;
  crop.imgEl.style.width = `${crop.img.naturalWidth * k}px`;
  crop.imgEl.style.height = `${crop.img.naturalHeight * k}px`;
  crop.imgEl.style.transform = `translate(${crop.x}px, ${crop.y}px)`;
  const slider = $('#profile-zoom');
  if (slider && Math.abs(Number(slider.value) - crop.zoom) > 0.005) slider.value = String(crop.zoom);
  drawCropPreview(crop);
}

function cropZoomTo(zoom, anchorX, anchorY) {
  const crop = profileDraft && profileDraft.crop;
  if (!crop) return;
  const ax = anchorX === undefined ? CROP_SIZE / 2 : anchorX;
  const ay = anchorY === undefined ? CROP_SIZE / 2 : anchorY;
  const base = cropBaseScale(crop);
  const oldK = base * crop.zoom;
  const newZoom = Math.min(3, Math.max(1, zoom));
  const newK = base * newZoom;
  const ix = (ax - crop.x) / oldK;
  const iy = (ay - crop.y) / oldK;
  crop.zoom = newZoom;
  crop.x = ax - ix * newK;
  crop.y = ay - iy * newK;
  cropClamp(crop);
  cropRender();
}

/* Kırpma alanı: sürükle-kaydır, iki parmakla yakınlaştır, tekerlek ile yakınlaştır. */
function setupCropGestures(stage) {
  const points = new Map();
  let gesture = null;
  const local = (event) => {
    const rect = stage.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };
  const startPan = (p) => {
    const crop = profileDraft.crop;
    gesture = { type: 'pan', startX: p.x, startY: p.y, x: crop.x, y: crop.y };
  };
  const startPinch = () => {
    const [a, b] = [...points.values()];
    const crop = profileDraft.crop;
    gesture = {
      type: 'pinch',
      dist: Math.hypot(a.x - b.x, a.y - b.y) || 1,
      mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      zoom: crop.zoom,
      x: crop.x,
      y: crop.y,
    };
  };
  const release = (event) => {
    if (!points.has(event.pointerId)) return;
    points.delete(event.pointerId);
    if (points.size === 0) {
      gesture = null;
    } else if (points.size === 1 && profileDraft && profileDraft.crop) {
      startPan([...points.values()][0]);
    }
  };

  stage.addEventListener('pointerdown', (event) => {
    const crop = profileDraft && profileDraft.crop;
    if (!crop) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    try { stage.setPointerCapture(event.pointerId); } catch (error) { /* yok */ }
    const p = local(event);
    points.set(event.pointerId, p);
    if (points.size === 1) {
      startPan(p);
    } else if (points.size === 2) {
      startPinch();
    }
  });

  stage.addEventListener('pointermove', (event) => {
    const crop = profileDraft && profileDraft.crop;
    if (!crop || !points.has(event.pointerId) || !gesture) return;
    event.preventDefault();
    const p = local(event);
    points.set(event.pointerId, p);
    if (gesture.type === 'pan' && points.size === 1) {
      crop.x = gesture.x + (p.x - gesture.startX);
      crop.y = gesture.y + (p.y - gesture.startY);
      cropClamp(crop);
      cropRender();
    } else if (gesture.type === 'pinch' && points.size >= 2) {
      const [a, b] = [...points.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const base = cropBaseScale(crop);
      const zoom = Math.min(3, Math.max(1, gesture.zoom * dist / gesture.dist));
      const ix = (gesture.mid.x - gesture.x) / (base * gesture.zoom);
      const iy = (gesture.mid.y - gesture.y) / (base * gesture.zoom);
      crop.zoom = zoom;
      crop.x = mid.x - ix * base * zoom;
      crop.y = mid.y - iy * base * zoom;
      cropClamp(crop);
      cropRender();
    }
  });

  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);
  stage.addEventListener('lostpointercapture', release);
  stage.addEventListener('wheel', (event) => {
    const crop = profileDraft && profileDraft.crop;
    if (!crop) return;
    event.preventDefault();
    const p = local(event);
    cropZoomTo(crop.zoom * (event.deltaY < 0 ? 1.1 : 0.9), p.x, p.y);
  }, { passive: false });
}

function renderProfilePreview() {
  const preview = $('#profile-preview');
  const crop = profileDraft && profileDraft.crop;
  const wrap = $('#profile-crop-wrap');
  if (wrap) wrap.hidden = !crop;
  const pick = $('#profile-pick');
  if (pick) {
    pick.textContent = crop
      ? 'Başka fotoğraf seç'
      : profileDraft && profileDraft.photo ? 'Fotoğrafı değiştir' : 'Fotoğraf seç';
  }
  if (crop) {
    drawCropPreview(crop);
  } else {
    preview.textContent = '';
    const photo = profileDraft && profileDraft.photo;
    if (photo) {
      const img = document.createElement('img');
      img.src = photo;
      img.alt = '';
      preview.append(img);
    } else {
      preview.textContent = initial(state.me.name);
    }
  }
  $('#profile-clear').hidden = !(profileDraft && (profileDraft.photo || crop));
}

function clearProfileCrop() {
  if (!profileDraft) return;
  if (profileDraft.crop && profileDraft.crop.url) URL.revokeObjectURL(profileDraft.crop.url);
  profileDraft.crop = null;
  const stage = $('#profile-crop');
  if (stage) stage.textContent = '';
  const wrap = $('#profile-crop-wrap');
  if (wrap) wrap.hidden = true;
}

function openProfileModal() {
  profileDraft = { alias: state.profile.alias || '', photo: state.profile.photo || '', crop: null };
  $('#profile-alias').value = profileDraft.alias;
  profileDraft.crop = null;
  const stage = $('#profile-crop');
  if (stage) stage.textContent = '';
  $('#profile-modal').hidden = false;
  renderProfilePreview();
}

function closeProfileModal() {
  clearProfileCrop();
  $('#profile-modal').hidden = true;
  profileDraft = null;
}

async function onProfileFile(event) {
  const file = event.target.files && event.target.files[0];
  event.target.value = '';
  if (!file) return;
  if (!String(file.type || '').startsWith('image/')) {
    toast('Sadece resim seç');
    return;
  }
  try {
    const { img, url } = await loadAvatarImage(file);
    if (!profileDraft) {
      URL.revokeObjectURL(url);
      return;
    }
    clearProfileCrop();
    const stage = $('#profile-crop');
    const imgEl = document.createElement('img');
    imgEl.src = url;
    imgEl.alt = '';
    imgEl.draggable = false;
    stage.textContent = '';
    stage.append(imgEl);
    const base = Math.max(CROP_SIZE / img.naturalWidth, CROP_SIZE / img.naturalHeight);
    profileDraft.crop = {
      img,
      imgEl,
      url,
      zoom: 1,
      x: (CROP_SIZE - img.naturalWidth * base) / 2,
      y: (CROP_SIZE - img.naturalHeight * base) / 2,
    };
    const slider = $('#profile-zoom');
    if (slider) slider.value = '1';
    cropRender();
    renderProfilePreview();
  } catch (error) {
    toast('Resim açılamadı');
  }
}

function saveProfileModal() {
  if (!profileDraft) return;
  const alias = cleanAlias($('#profile-alias').value);
  let photo = profileDraft.photo || '';
  if (profileDraft.crop) {
    const crop = profileDraft.crop;
    const k = cropBaseScale(crop) * crop.zoom;
    const side = CROP_SIZE / k;
    const sx = Math.max(0, Math.min(crop.img.naturalWidth - side, -crop.x / k));
    const sy = Math.max(0, Math.min(crop.img.naturalHeight - side, -crop.y / k));
    photo = encodeAvatarImage(crop.img, sx, sy, side, side);
  }
  const changed = alias !== (state.profile.alias || '') || photo !== (state.profile.photo || '');
  state.profile = { alias, photo };
  saveMyProfile();
  closeProfileModal();
  renderMe();
  renderPeers();
  if (state.peerName) {
    const box = $('#messages');
    if (box && box.dataset.friend === state.peerName) {
      const list = loadMsgs(state.peerName);
      list.forEach((m) => replaceMsgRow(box, state.peerName, m));
      stickBottom(box);
    } else renderMessages(state.peerName);
  }
  if (!$('#live').hidden) renderTiles();
  if (changed) {
    shareProfileAll();
    toast('Profil kaydedildi');
  } else {
    toast('Değişiklik yok');
  }
}

function startRecorder(stream, kind) {
  const types = kind === 'audio'
    ? ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4']
    : ['video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];
  for (const type of types) {
    if (typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(type)) {
      return new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 400000, audioBitsPerSecond: 32000 });
    }
  }
  return new MediaRecorder(stream);
}

function canRecord() {
  return Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
}

function showRecBar(on) {
  $('#rec-bar').hidden = !on;
  $('#composer').hidden = on;
}

/* --- sesli mesaj --- */
async function toggleVoice() {
  if (voiceRec) {
    stopVoice(true);
    return;
  }
  if (!state.peerName) {
    toast('Önce bir sohbet seç');
    return;
  }
  if (!canRecord()) {
    toast('Bu cihaz ses kaydını desteklemiyor');
    return;
  }
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (error) {
    toast('Mikrofon izni gerekli');
    return;
  }
  let rec;
  try {
    rec = startRecorder(stream, 'audio');
  } catch (error) {
    stream.getTracks().forEach((t) => t.stop());
    toast('Ses kaydı başlatılamadı');
    return;
  }
  const live = { recorder: rec, stream, chunks: [], start: Date.now(), cancelled: false };
  voiceRec = live;
  rec.ondataavailable = (event) => {
    if (event.data && event.data.size) live.chunks.push(event.data);
  };
  rec.onstop = async () => {
    if (voiceRec === live) voiceRec = null;
    live.stream.getTracks().forEach((t) => t.stop());
    clearInterval(live.timer);
    showRecBar(false);
    if (live.cancelled) return;
    const seconds = Math.max(1, Math.round((Date.now() - live.start) / 1000));
    const blob = new Blob(live.chunks, { type: rec.mimeType || 'audio/webm' });
    if (!blob.size) {
      toast('Kayıt boş');
      return;
    }
    const friend = state.peerName;
    if (!friend) return;
    await sendMedia(friend, {
      id: crypto.randomUUID(),
      ts: Date.now(),
      mime: 'audio/webm',
      dur: seconds,
      data: await blobToDataUrl(blob),
      meta: { kind: 'audio', mime: 'audio/webm', dur: seconds },
    }, `🎤 Sesli mesaj (${secs(seconds)})`);
  };
  rec.start();
  showRecBar(true);
  $('#rec-time').textContent = '0:00';
  live.timer = setInterval(() => {
    if (voiceRec !== live) return;
    const s = Math.floor((Date.now() - live.start) / 1000);
    $('#rec-time').textContent = secs(s);
    if (s >= 90) stopVoice(true);
  }, 250);
}

function stopVoice(send) {
  const live = voiceRec;
  if (!live) return;
  live.cancelled = !send;
  clearInterval(live.timer);
  try {
    if (live.recorder.state !== 'inactive') live.recorder.stop();
  } catch (error) { /* yok */ }
}

/* --- anlık fotoğraf (uygulama içi kamera) --- */
let photoCam = null;
let photoFacing = 'environment';

function photoStream(facing) {
  return navigator.mediaDevices.getUserMedia({
    video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 1280 } },
    audio: false,
  });
}

async function openPhotoCamera() {
  if (!state.peerName) {
    toast('Önce bir sohbet seç');
    return;
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    toast('Bu cihaz kamerayı desteklemiyor');
    return;
  }
  let stream;
  photoFacing = 'environment';
  try {
    stream = await photoStream(photoFacing);
  } catch (error) {
    toast('Kamera izni gerekli');
    return;
  }
  if (photoCam) closePhotoCamera();
  photoCam = stream;
  $('#pcam-preview').srcObject = stream;
  $('#photo-cam').hidden = false;
}

function closePhotoCamera() {
  if (photoCam) {
    photoCam.getTracks().forEach((t) => t.stop());
    photoCam = null;
  }
  const video = $('#pcam-preview');
  if (video) video.srcObject = null;
  const box = $('#photo-cam');
  if (box) box.hidden = true;
}

/* Ön/arka kamerayı değiştir; eski kamerayı kapatmadan yenisini açma. */
async function flipPhotoCamera() {
  if (!photoCam) return;
  const next = photoFacing === 'environment' ? 'user' : 'environment';
  const prev = photoFacing;
  photoCam.getTracks().forEach((t) => t.stop());
  photoCam = null;
  let stream = null;
  try {
    stream = await photoStream(next);
  } catch (error) {
    stream = null;
  }
  if (!stream) {
    try {
      stream = await photoStream(prev);
    } catch (error) {
      closePhotoCamera();
      return;
    }
    toast('Bu cihazda ikinci kamera yok');
  } else {
    photoFacing = next;
  }
  photoCam = stream;
  const video = $('#pcam-preview');
  if (video) {
    video.srcObject = stream;
    $('#photo-cam').hidden = false;
  }
}

async function takePhotoShot() {
  const video = $('#pcam-preview');
  const friend = state.peerName;
  if (!photoCam || !video || !friend) return;
  const w = video.videoWidth || 0;
  const h = video.videoHeight || 0;
  if (!w || !h) {
    toast('Kamera henüz hazır değil, biraz bekle');
    return;
  }
  const scale = Math.min(1, 1280 / Math.max(w, h));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w * scale));
  canvas.height = Math.max(1, Math.round(h * scale));
  const ctx = canvas.getContext('2d');
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  let quality = 0.75;
  let data = canvas.toDataURL('image/jpeg', quality);
  while (data.length > 520000 && quality > 0.4) {
    quality -= 0.1;
    data = canvas.toDataURL('image/jpeg', quality);
  }
  closePhotoCamera();
  await sendMedia(friend, {
    id: crypto.randomUUID(),
    ts: Date.now(),
    mime: 'image/jpeg',
    dur: 0,
    data,
    meta: { kind: 'photo', mime: 'image/jpeg', dur: 0 },
  }, '📷 Fotoğraf');
}

/* --- video kaydı --- */
let videoFacing = 'user';

function videoStream(facing) {
  return navigator.mediaDevices.getUserMedia({
    video: { facingMode: { ideal: facing }, width: { ideal: 640 }, height: { ideal: 480 } },
    audio: true,
  });
}

async function openVideoRecorder() {
  if (!state.peerName) {
    toast('Önce bir sohbet seç');
    return;
  }
  if (!canRecord()) {
    toast('Bu cihaz video kaydını desteklemiyor');
    return;
  }
  if (videoRec) cancelVideoRecorder();
  videoFacing = 'user';
  let stream;
  try {
    stream = await videoStream(videoFacing);
  } catch (error) {
    toast('Kamera izni gerekli');
    return;
  }
  if (videoRec) {
    stream.getTracks().forEach((t) => t.stop());
    return;
  }
  videoRec = { stream, recorder: null, chunks: [], start: 0, cancelled: false };
  $('#rec-preview').srcObject = stream;
  $('#vrec-time').textContent = '0:00';
  $('#vrec-start').hidden = false;
  $('#vrec-stop').hidden = true;
  $('#video-rec').hidden = false;
}

/* Video kaydında ön/arka kamerayı değiştir; kayıt sırasında değiştirilmez. */
async function flipVideoCamera() {
  const live = videoRec;
  if (!live) return;
  if (live.recorder) {
    toast('Kayıt sırasında kamera değişmez');
    return;
  }
  const next = videoFacing === 'user' ? 'environment' : 'user';
  const prev = videoFacing;
  live.stream.getTracks().forEach((t) => t.stop());
  let stream = null;
  try {
    stream = await videoStream(next);
  } catch (error) {
    stream = null;
  }
  if (!stream) {
    try {
      stream = await videoStream(prev);
    } catch (error) {
      cancelVideoRecorder();
      return;
    }
    toast('Bu cihazda ikinci kamera yok');
  } else {
    videoFacing = next;
  }
  if (videoRec !== live) {
    stream.getTracks().forEach((t) => t.stop());
    return;
  }
  live.stream = stream;
  const video = $('#rec-preview');
  if (video) video.srcObject = stream;
}

/* Kamera açıkken uygulama arka plana geçince veya geri tuşuna basınca kamerayı kapat. */
function releaseCameras() {
  if (photoCam) closePhotoCamera();
  if (videoRec) cancelVideoRecorder();
}

function startVideoRecording() {
  const live = videoRec;
  if (!live || live.recorder) return;
  let recorder;
  try {
    recorder = startRecorder(live.stream, 'video');
  } catch (error) {
    toast('Video kaydı başlatılamadı');
    return;
  }
  live.recorder = recorder;
  live.chunks = [];
  live.start = Date.now();
  recorder.ondataavailable = (event) => {
    if (event.data && event.data.size) live.chunks.push(event.data);
  };
  recorder.onstop = async () => {
    live.stream.getTracks().forEach((t) => t.stop());
    clearInterval(live.timer);
    if (videoRec === live) videoRec = null;
    $('#video-rec').hidden = true;
    $('#rec-preview').srcObject = null;
    if (live.cancelled) return;
    const seconds = Math.max(1, Math.round((Date.now() - live.start) / 1000));
    const blob = new Blob(live.chunks, { type: recorder.mimeType || 'video/webm' });
    if (!blob.size) {
      toast('Kayıt boş');
      return;
    }
    const data = await blobToDataUrl(blob);
    if (data.length > 2400000) {
      toast('Video çok büyük, daha kısa dene');
      return;
    }
    const friend = state.peerName;
    if (!friend) return;
    await sendMedia(friend, {
      id: crypto.randomUUID(),
      ts: Date.now(),
      mime: 'video/webm',
      dur: seconds,
      data,
      meta: { kind: 'video', mime: 'video/webm', dur: seconds },
    }, `🎥 Video (${secs(seconds)})`);
  };
  recorder.start();
  $('#vrec-start').hidden = true;
  $('#vrec-stop').hidden = false;
  live.timer = setInterval(() => {
    if (videoRec !== live || !live.recorder) return;
    const s = Math.floor((Date.now() - live.start) / 1000);
    $('#vrec-time').textContent = secs(s);
    if (s >= 12) stopVideoRecording(true);
  }, 250);
}

function stopVideoRecording(send) {
  const live = videoRec;
  if (!live || !live.recorder || live.recorder.state === 'inactive') return;
  live.cancelled = !send;
  try {
    live.recorder.stop();
  } catch (error) { /* yok */ }
}

function cancelVideoRecorder() {
  const live = videoRec;
  if (!live) return;
  if (live.recorder && live.recorder.state !== 'inactive') {
    live.cancelled = true;
    try {
      live.recorder.stop();
    } catch (error) { /* yok */ }
    return;
  }
  live.stream.getTracks().forEach((t) => t.stop());
  clearInterval(live.timer);
  videoRec = null;
  $('#rec-preview').srcObject = null;
  $('#video-rec').hidden = true;
}

/* ---------- arama ---------- */
async function startCall(video) {
  const friend = state.peerName;
  if (!friend) return;

  if (!state.online[friend]) {
    toast('Kişi çevrimdışı. Arama için uygulaması açık olmalı.');
    return;
  }

  const room = String(100000 + Math.floor(Math.random() * 900000));

  live.room = room;
  live.friend = friend;
  live.owner = true;
  showLive();
  $('#live-code').textContent = room;
  $('#live-title').textContent = friendProfile(friend).alias || friend;
  $('#live-sub').textContent = video ? 'Görüntülü arama' : 'Sesli arama';
  setLiveStatus('Hazırlanıyor…');

  live.local = await getLocalMedia(video);
  if (live.local) {
    const localVideo = $('#local-video');
    localVideo.srcObject = live.local;
    localVideo.muted = true;
    localVideo.play().catch(() => {});
  }

  setupRtc(friend);

  // Davet şifreli kuyruktan gider; mesaj gibi her zaman ulaşır.
  const queued = await callSignal(friend, { kind: 'call', room, video });
  if (!queued) {
    setLiveStatus('Davet gönderilemedi. İnterneti kontrol et.');
    toast('Davet gitmedi');
    return;
  }
  setLiveStatus('Çalıyor… Kabul bekleniyor');
  live.ringTimer = setTimeout(() => {
    if (live.rtc && live.rtcId === friend && !live.rtcStarted) {
      toast('Arama açılmadı');
      hangUp();
    }
  }, 45000);
}

function showIncomingCall(name, room, video) {
  state.incoming = { name, room, video };
  avatarInto($('#incoming-art'), name, friendProfile(name));
  $('#incoming-name').textContent = friendProfile(name).alias || name;
  $('#incoming-kind').textContent = video ? 'Görüntülü arama' : 'Sesli arama';
  $('#incoming').hidden = false;
}

async function acceptIncoming() {
  const call = state.incoming;
  $('#incoming').hidden = true;
  state.incoming = null;
  if (!call) return;

  state.peerName = call.name;
  $('#empty').hidden = true;
  $('#convo').hidden = true;

  live.room = call.room;
  live.friend = call.name;
  live.owner = false;
  showLive();
  $('#live-code').textContent = call.room;
  $('#live-title').textContent = friendProfile(call.name).alias || call.name;
  $('#live-sub').textContent = call.video ? 'Görüntülü arama' : 'Sesli arama';
  setLiveStatus('Hazırlanıyor…');

  live.local = await getLocalMedia(call.video);
  if (live.local) {
    const localVideo = $('#local-video');
    localVideo.srcObject = live.local;
    localVideo.muted = true;
    localVideo.play().catch(() => {});
  }

  setupRtc(call.name);
  setLiveStatus('Bağlanıyor…');
  const sent = await callSignal(call.name, { kind: 'call-accept', room: call.room });
  if (!sent) {
    setLiveStatus('Kabul gönderilemedi. İnterneti kontrol et.');
    return;
  }
  live.connectTimer = setTimeout(() => {
    if (live.rtc && live.rtcId === call.name && !live.rtcRemoteSet) {
      setLiveStatus('Arama kurulamadı. Tekrar dene.');
    }
  }, 15000);
}

async function rejectIncoming() {
  const call = state.incoming;
  $('#incoming').hidden = true;
  state.incoming = null;
  if (!call) return;
  await callSignal(call.name, { kind: 'call-reject' });
}

/* ---------- konferans (WebRTC, en fazla 4 kişi) ---------- */
const live = {
  peer: null,
  owner: false,
  room: '',
  myId: '',
  local: null,
  friend: null,
  members: new Map(), // id -> ad
  conns: new Map(), // owner: id -> veri bağlantısı
  conn: null, // konuk: oda bağlantısı
  calls: new Map(), // id -> medya bağlantısı
  slots: new Map(), // id -> 1..3
  media: new Map(), // id -> akış
  aliases: new Map(), // id -> görünen ad
  photos: new Map(), // id -> profil fotoğrafı
  cam: new Map(), // id -> kamera açık mı
  rejected: false, // oda dolu
  rtc: null, // birebir arama: WebRTC bağlantısı
  rtcId: '', // birebir arama: karşı tarafın Kanka adı
  rtcStarted: false, // teklif gönderildi mi
  rtcRemoteSet: false, // karşı tarafın oturumu kuruldu mu
  ringTimer: null,
  connectTimer: null,
};

/* ---------- birebir arama: sinyal şifreli kuyruktan ---------- */
const RTC_CONFIG = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun.cloudflare.com:3478' },
  ],
};

/* Birebir arama sinyali: doğrudan bağlantı + kuyruk birlikte denenir. */
async function callSignal(friend, payload) {
  const item = { ...payload, id: crypto.randomUUID(), ts: Date.now(), from: state.me.name };
  return relaySend(friend, item).catch(() => false);
}

function clearCallTimers() {
  clearTimeout(live.ringTimer);
  clearTimeout(live.connectTimer);
  live.ringTimer = null;
  live.connectTimer = null;
}

function closeRtc() {
  clearCallTimers();
  const rtc = live.rtc;
  live.rtc = null;
  live.rtcId = '';
  live.rtcStarted = false;
  live.rtcRemoteSet = false;
  if (!rtc) return;
  rtc.onicecandidate = null;
  rtc.ontrack = null;
  rtc.onconnectionstatechange = null;
  try { rtc.close(); } catch (error) { /* yok */ }
}

function setupRtc(friend) {
  closeRtc();
  const rtc = new RTCPeerConnection(RTC_CONFIG);
  live.rtc = rtc;
  live.rtcId = friend;
  live.myId = state.me.name;
  const profile = friendProfile(friend);
  live.members.set(state.me.name, state.me.name);
  live.members.set(friend, friend);
  live.aliases.set(state.me.name, state.profile.alias || '');
  live.aliases.set(friend, profile.alias || '');
  live.photos.set(state.me.name, state.profile.photo || '');
  live.photos.set(friend, profile.photo || '');
  live.cam.set(state.me.name, localHasVideo());
  live.cam.set(friend, true);

  if (live.local) {
    live.local.getTracks().forEach((track) => rtc.addTrack(track, live.local));
  }

  rtc.ontrack = (event) => {
    if (live.rtc !== rtc) return;
    const stream = event.streams[0] || new MediaStream([event.track]);
    attachStream(friend, stream);
  };

  rtc.onconnectionstatechange = () => {
    if (live.rtc !== rtc) return;
    const status = rtc.connectionState;
    if (status === 'connected') {
      clearTimeout(live.connectTimer);
      live.connectTimer = null;
      setLiveStatus('Görüşme açık');
    } else if (status === 'disconnected') {
      setLiveStatus('Bağlantı zayıf…');
    } else if (status === 'failed') {
      setLiveStatus('Bağlantı kurulamadı. Tekrar dene.');
    }
  };

  renderTiles();
  return rtc;
}

/* Buz toplanmasını bekle (en çok 2,5 sn). Teklif tek istekle gitsin. */
function waitIce(rtc, timeoutMs = 2500) {
  return new Promise((resolve) => {
    if (rtc.iceGatheringState === 'complete') {
      resolve();
      return;
    }
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      rtc.removeEventListener('icegatheringstatechange', check);
      clearTimeout(timer);
      resolve();
    };
    const check = () => {
      if (rtc.iceGatheringState === 'complete') finish();
    };
    rtc.addEventListener('icegatheringstatechange', check);
    const timer = setTimeout(finish, timeoutMs);
  });
}

async function sendCallOffer(friend) {
  const rtc = live.rtc;
  if (!rtc || live.rtcId !== friend || live.rtcStarted) return;
  live.rtcStarted = true;
  setLiveStatus('Bağlanıyor…');
  try {
    const offer = await rtc.createOffer();
    await rtc.setLocalDescription(offer);
    await waitIce(rtc);
    await callSignal(friend, { kind: 'rtc-offer', room: live.room, sdp: String(rtc.localDescription.sdp || '') });
  } catch (error) {
    setLiveStatus('Arama kurulamadı. Tekrar dene.');
  }
}

async function handleCallOffer(from, data) {
  const rtc = live.rtc;
  if (!rtc || live.rtcId !== from) return;
  try {
    await rtc.setRemoteDescription({ type: 'offer', sdp: String(data.sdp || '') });
    live.rtcRemoteSet = true;
    clearTimeout(live.connectTimer);
    live.connectTimer = null;
    const answer = await rtc.createAnswer();
    await rtc.setLocalDescription(answer);
    await waitIce(rtc);
    await callSignal(from, { kind: 'rtc-answer', room: live.room, sdp: String(rtc.localDescription.sdp || '') });
    setLiveStatus(rtc.connectionState === 'connected' ? 'Görüşme açık' : 'Bağlanıyor…');
  } catch (error) {
    setLiveStatus('Arama kurulamadı. Tekrar dene.');
  }
}

async function handleCallAnswer(from, data) {
  const rtc = live.rtc;
  if (!rtc || live.rtcId !== from) return;
  try {
    await rtc.setRemoteDescription({ type: 'answer', sdp: String(data.sdp || '') });
    live.rtcRemoteSet = true;
  } catch (error) {
    setLiveStatus('Arama kurulamadı. Tekrar dene.');
  }
}

function setLiveStatus(text) {
  $('#live-status').textContent = text;
}

/** Kişi sınırı: birebir arama 2, konferans 4. */
const liveCap = () => (live.friend ? 2 : 4);

/** Yerel kameram açık ve görüntü veriyor mu? */
function localHasVideo() {
  const track = live.local && live.local.getVideoTracks()[0];
  return Boolean(track && track.readyState === 'live' && track.enabled);
}

/** Karede görünecek ad: görünen ad varsa o, yoksa Kanka adı. */
function liveName(id) {
  if (id === live.myId) return state.profile.alias || state.me.name;
  return live.aliases.get(id) || live.members.get(id) || 'Katılımcı';
}

/** Karede görünecek profil: önce odadaki bilgi, yoksa arkadaş önbelleği. */
function liveProfile(id) {
  if (id === live.myId) return state.profile;
  const alias = live.aliases.get(id) || '';
  const photo = live.photos.get(id) || '';
  if (alias || photo) return { alias, photo };
  const name = live.members.get(id);
  return name && isFriend(name) ? friendProfile(name) : { alias: '', photo: '' };
}

function slotId(slot) {
  for (const [id, value] of live.slots) {
    if (value === slot) return id;
  }
  return null;
}

function sendCamState(on) {
  if (!live.myId) return;
  const payload = { kind: 'cam', id: live.myId, on };
  if (live.owner) {
    live.conns.forEach((conn) => {
      try { conn.send(payload); } catch (error) { /* yok */ }
    });
  } else if (live.conn) {
    try { live.conn.send(payload); } catch (error) { /* yok */ }
  }
}

async function getLocalMedia(wantVideo) {
  try {
    return await navigator.mediaDevices.getUserMedia({ audio: true, video: wantVideo });
  } catch (error) {
    try {
      return await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    } catch (error2) {
      return null;
    }
  }
}

function showLive() {
  clearFeedMedia();
  $('#empty').hidden = true;
  $('#convo').hidden = true;
  $('#live').hidden = false;
  $('#live-join').hidden = true;
  $('#live-room').hidden = false;
  syncChatMode();
  if (window.matchMedia('(max-width: 900px)').matches) {
    $('#app').classList.remove('list-open');
  }
}

function closeLive() {
  leaveLive();
  $('#live').hidden = true;
  if (state.peerName) $('#convo').hidden = false;
  else $('#empty').hidden = false;
  syncChatMode();
  if (state.peerName) markChatRead(state.peerName);
}

function setTileAvatar(tile, name, profile) {
  const holder = tile.querySelector('.tile-avatar');
  if (!holder) return;
  avatarInto(holder, name, profile);
}

function renderTiles() {
  const used = new Set(live.slots.values());
  const visible = [];

  // Kendi karem: kamera kapalıysa veya sesli aramadaysa profil fotoğrafı görünür.
  const local = document.querySelector('.video-tile[data-slot="0"]');
  if (local) {
    local.hidden = false;
    local.classList.remove('wide');
    local.classList.toggle('no-video', !localHasVideo());
    setTileAvatar(local, state.me.name, state.profile);
    visible.push(local);
  }

  for (let i = 1; i <= 3; i++) {
    const tile = document.querySelector(`.video-tile[data-slot="${i}"]`);
    if (!tile) continue;
    const busy = used.has(i);
    tile.hidden = !busy;
    tile.classList.remove('wide');
    if (busy) {
      const id = slotId(i);
      const stream = id ? live.media.get(id) : null;
      const track = stream && stream.getVideoTracks ? stream.getVideoTracks()[0] : null;
      const hasVideo = Boolean(track && track.readyState === 'live');
      const camOn = live.cam.has(id) ? Boolean(live.cam.get(id)) : hasVideo;
      tile.classList.toggle('no-video', !(hasVideo && camOn));
      setTileAvatar(tile, live.members.get(id) || 'Katılımcı', liveProfile(id));
      const label = document.getElementById(`remote-label-${i}`);
      if (label) label.textContent = liveName(id);
      visible.push(tile);
    } else {
      tile.classList.remove('no-video');
      const video = document.getElementById(`remote-video-${i}`);
      if (video) video.srcObject = null;
      const label = document.getElementById(`remote-label-${i}`);
      if (label) label.textContent = 'Bekleniyor…';
    }
  }
  // Üç kişi: üçüncü kare altta geniş durur.
  if (visible.length === 3) visible[2].classList.add('wide');
  const grid = $('#video-grid');
  if (grid) grid.dataset.count = String(Math.max(1, visible.length));
}

function leaveLive() {
  closeRtc();
  live.calls.forEach((call) => {
    try { call.close(); } catch (error) { /* yok */ }
  });
  live.conns.forEach((conn) => {
    try { conn.close(); } catch (error) { /* yok */ }
  });
  if (live.conn) {
    try { live.conn.close(); } catch (error) { /* yok */ }
  }
  if (live.peer) {
    try { live.peer.destroy(); } catch (error) { /* yok */ }
  }
  if (live.local) live.local.getTracks().forEach((track) => track.stop());

  live.peer = null;
  live.owner = false;
  live.room = '';
  live.myId = '';
  live.local = null;
  live.friend = null;
  live.conn = null;
  live.rejected = false;
  live.members.clear();
  live.conns.clear();
  live.calls.clear();
  live.slots.clear();
  live.media.clear();
  live.aliases.clear();
  live.photos.clear();
  live.cam.clear();

  $('#local-video').srcObject = null;
  for (let i = 1; i <= 3; i++) {
    const video = document.getElementById(`remote-video-${i}`);
    if (video) video.srcObject = null;
    const label = document.getElementById(`remote-label-${i}`);
    if (label) label.textContent = 'Bekleniyor…';
  }
  renderTiles();
  $('#live-mute').classList.remove('off');
  $('#live-cam').classList.remove('off');
  $('#live-join').hidden = false;
  $('#live-room').hidden = true;
  setLiveStatus('Oda hazırlanıyor…');
}

function rosterArray() {
  return [...live.members.entries()].map(([id, name]) => ({
    id,
    name,
    alias: id === live.myId ? state.profile.alias || '' : (live.aliases.get(id) || ''),
    photo: id === live.myId ? state.profile.photo || '' : (live.photos.get(id) || ''),
    cam: live.cam.has(id) ? Boolean(live.cam.get(id)) : true,
  }));
}

function memberName(id) {
  return live.members.get(id) || 'Katılımcı';
}

function slotFor(id) {
  if (live.slots.has(id)) return live.slots.get(id);
  const used = new Set(live.slots.values());
  for (let i = 1; i <= 3; i++) {
    if (!used.has(i)) {
      live.slots.set(id, i);
      return i;
    }
  }
  return 1;
}

function releaseSlot(id) {
  const slot = live.slots.get(id);
  live.slots.delete(id);
  live.media.delete(id);
  renderTiles();
  if (slot) renderTiles();
}

function attachStream(id, stream) {
  live.media.set(id, stream);
  const slot = slotFor(id);
  const video = document.getElementById(`remote-video-${slot}`);
  if (!video) return;
  video.srcObject = stream;
  video.play().catch(() => {});
  const label = document.getElementById(`remote-label-${slot}`);
  if (label) label.textContent = memberName(id);
  renderTiles();
}

function bindCall(call) {
  const id = call.peer;
  live.calls.set(id, call);
  call.on('stream', (stream) => attachStream(id, stream));
  call.on('close', () => {
    live.calls.delete(id);
    releaseSlot(id);
  });
  call.on('error', () => { /* bağlantı düştü */ });
}

function answerCall(call) {
  if (live.local) call.answer(live.local);
  else call.answer();
  bindCall(call);
}

function callPeer(id) {
  if (!live.local || live.calls.has(id) || !live.peer) return;
  try {
    bindCall(live.peer.call(id, live.local));
  } catch (error) {
    /* bağlantı kurulamadı */
  }
}

function applyRoster(members) {
  const ids = new Set(members.map((m) => m.id));

  [...live.members.keys()].forEach((id) => {
    if (ids.has(id)) return;
    live.members.delete(id);
    const call = live.calls.get(id);
    if (call) {
      try { call.close(); } catch (error) { /* yok */ }
      live.calls.delete(id);
    }
    releaseSlot(id);
  });

  members.forEach((member) => {
    live.members.set(member.id, String(member.name || 'Katılımcı'));
    if (member.alias !== undefined) live.aliases.set(member.id, cleanAlias(member.alias));
    if (member.photo !== undefined) live.photos.set(member.id, cleanPhoto(member.photo));
    if (typeof member.cam === 'boolean') live.cam.set(member.id, member.cam);
  });
  renderTiles();

  const active = live.calls.size;
  setLiveStatus(`${live.members.size}/${liveCap()} kişi · ${active > 0 ? 'görüşme açık' : 'bekleniyor'}`);

  // Eşleşme kuralı: küçük kimlik büyük olana bağlanır. Böylece çift arama olmaz.
  members.forEach((member) => {
    if (member.id === live.myId) return;
    if (live.calls.has(member.id)) return;
    if (live.myId && live.myId < member.id) callPeer(member.id);
  });
}

function broadcastRoom(payload) {
  live.conns.forEach((conn) => {
    try { conn.send(payload); } catch (error) { /* yok */ }
  });
}

function broadcastRoster() {
  broadcastRoom({ kind: 'roster', members: rosterArray() });
}

function bindRoomConn(conn) {
  conn.on('data', (data) => {
    if (!data) return;

    // Kamera aç/kapa haberi: odadaki herkese dağıt.
    if (data.kind === 'cam') {
      const id = conn._memberId;
      if (!id) return;
      live.cam.set(id, Boolean(data.on));
      broadcastRoom({ kind: 'cam', id, on: Boolean(data.on) });
      renderTiles();
      return;
    }

    if (data.kind !== 'join') return;

    if (!live.members.has(data.id) && live.members.size >= 4) {
      try { conn.send({ kind: 'full' }); } catch (error) { /* yok */ }
      conn.close();
      return;
    }

    conn._memberId = data.id;
    live.conns.set(data.id, conn);
    live.members.set(data.id, String(data.name || 'Katılımcı'));
    live.aliases.set(data.id, cleanAlias(data.alias));
    live.photos.set(data.id, cleanPhoto(data.photo));
    live.cam.set(data.id, Boolean(data.cam));

    try {
      conn.send({ kind: 'roster', members: rosterArray() });
    } catch (error) { /* yok */ }

    applyRoster(rosterArray());
    broadcastRoster();
  });

  conn.on('close', () => {
    const id = conn._memberId;
    if (!id) return;
    live.conns.delete(id);
    live.members.delete(id);
    const call = live.calls.get(id);
    if (call) {
      try { call.close(); } catch (error) { /* yok */ }
      live.calls.delete(id);
    }
    releaseSlot(id);
    applyRoster(rosterArray());
    broadcastRoster();
  });
}

function startAsOwner(room, wantVideo, friend) {
  live.owner = true;
  const peerId = 'knk-room-' + room;
  const peer = new Peer(peerId, PEER_OPTIONS);
  live.peer = peer;

  return new Promise((resolve) => {
    let done = false;
    const settle = () => {
      if (done) return;
      done = true;
      resolve();
    };

    peer.on('open', () => {
      live.myId = peerId;
      live.members.set(peerId, state.me.name);
      live.cam.set(peerId, localHasVideo());
      renderTiles();
      setLiveStatus(`Oda açık · 1/${liveCap()} kişi`);
      settle();
    });

    peer.on('error', (error) => {
      if (error.type === 'unavailable-id') {
        // Oda zaten açık: konuk olarak katıl.
        peer.destroy();
        startAsGuest(room, wantVideo, friend).then(resolve);
        return;
      }
      if (error.type === 'peer-unavailable') return;
      setLiveStatus('Bağlantı hatası: ' + error.type);
      settle();
    });

    peer.on('call', answerCall);
    peer.on('connection', bindRoomConn);
  });
}

function startAsGuest(room, wantVideo, friend) {
  live.owner = false;
  const peer = new Peer(PEER_OPTIONS);
  live.peer = peer;

  return new Promise((resolve) => {
    let done = false;
    const settle = () => {
      if (done) return;
      done = true;
      resolve();
    };

    peer.on('open', (id) => {
      live.myId = id;
      live.cam.set(id, localHasVideo());
      renderTiles();
      setLiveStatus('Odaya katılınıyor…');

      const conn = peer.connect('knk-room-' + room, { reliable: true });
      live.conn = conn;

      conn.on('open', () => {
        conn.send({
          kind: 'join',
          id,
          name: state.me.name,
          alias: state.profile.alias || '',
          photo: state.profile.photo || '',
          cam: localHasVideo(),
        });
        setLiveStatus(`1/${liveCap()} kişi · bekleniyor`);
        settle();
      });

      conn.on('data', (data) => {
        if (!data) return;
        if (data.kind === 'roster') applyRoster(data.members);
        else if (data.kind === 'cam') {
          live.cam.set(data.id, Boolean(data.on));
          renderTiles();
        } else if (data.kind === 'full') {
          live.rejected = true;
          setLiveStatus('Oda dolu · en fazla 4 kişi');
        }
      });

      conn.on('close', () => {
        if (live.rejected) {
          setLiveStatus('Oda dolu · en fazla 4 kişi');
          setTimeout(() => {
            live.rejected = false;
            closeLive();
          }, 2200);
          return;
        }
        live.members.clear();
        live.calls.forEach((call) => {
          try { call.close(); } catch (error) { /* yok */ }
        });
        live.calls.clear();
        live.slots.clear();
        live.aliases.clear();
        live.photos.clear();
        const mine = live.myId;
        live.cam.clear();
        if (mine) live.cam.set(mine, localHasVideo());
        renderTiles();
        setLiveStatus('Oda kapandı');
      });

      conn.on('error', () => setLiveStatus('Odaya bağlanılamadı'));
      setTimeout(settle, 4000);
    });

    peer.on('error', (error) => {
      if (error.type === 'peer-unavailable') {
        setLiveStatus('Oda bulunamadı. Kodu kontrol et.');
        settle();
        return;
      }
      setLiveStatus('Bağlantı hatası: ' + error.type);
      settle();
    });

    peer.on('call', answerCall);
    setTimeout(settle, 8000);
  });
}

async function openLiveRoom(room, role, wantVideo, friend) {
  live.room = room;
  live.friend = friend || null;
  showLive();
  $('#live-code').textContent = room;
  $('#live-title').textContent = friend ? (friendProfile(friend).alias || friend) : 'Konferans';
  setLiveStatus('Hazırlanıyor…');

  live.local = await getLocalMedia(wantVideo);
  if (live.local) {
    const localVideo = $('#local-video');
    localVideo.srcObject = live.local;
    localVideo.muted = true;
    localVideo.play().catch(() => {});
  }

  if (role === 'host') await startAsOwner(room, wantVideo, friend);
  else await startAsGuest(room, wantVideo, friend);

  renderTiles();
}

/* Arama bağlantısını kapat ve karşı tarafa haber ver. */
async function hangUp() {
  const friend = live.friend;
  if (friend) await callSignal(friend, { kind: 'call-end' });
  closeLive();
}

function toggleLiveMute() {
  const track = live.local && live.local.getAudioTracks()[0];
  if (!track) {
    toast('Mikrofon bulunamadı');
    return;
  }
  track.enabled = !track.enabled;
  $('#live-mute').classList.toggle('off', !track.enabled);
  toast(track.enabled ? 'Mikrofon açık' : 'Mikrofon kapalı');
}

function toggleLiveCam() {
  const track = live.local && live.local.getVideoTracks()[0];
  if (!track) {
    toast('Kamera bulunamadı');
    return;
  }
  track.enabled = !track.enabled;
  $('#live-cam').classList.toggle('off', !track.enabled);
  toast(track.enabled ? 'Kamera açık' : 'Kamera kapalı');
  live.cam.set(live.myId, track.enabled);
  sendCamState(track.enabled);
  if (live.rtc && live.rtcId) callSignal(live.rtcId, { kind: 'call-cam', on: track.enabled });
  renderTiles();
}

/* ---------- belgeler ve bilgi (yalnız yerel) ---------- */
function docsFor(friend) {
  state.docs[friend] ??= [
    { id: 'd1', title: 'Toplantı notları', body: 'Bu belge yalnız bu cihazda durur.\n', updated: 'az önce' },
  ];
  return state.docs[friend];
}

function renderDocs(friend) {
  const box = $('#docs');
  box.innerHTML = '';

  docsFor(friend).forEach((doc) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'doc-card';
    card.innerHTML = `<div class="ico">▤</div><div class="grow"><strong>${doc.title}</strong><small>${doc.updated}</small></div>`;
    card.addEventListener('click', () => editDoc(friend, doc.id));
    box.append(card);
  });

  const add = document.createElement('button');
  add.type = 'button';
  add.className = 'doc-card';
  add.innerHTML = '<div class="ico">+</div><div class="grow"><strong>Yeni belge</strong><small>yalnız bu cihazda</small></div>';
  add.addEventListener('click', () => {
    const doc = { id: `d${Date.now()}`, title: 'Yeni belge', body: '', updated: 'az önce' };
    docsFor(friend).unshift(doc);
    renderDocs(friend);
    editDoc(friend, doc.id);
  });
  box.append(add);
  renderCloudDocs(box);
}

/* ---------- bulut dosyaları (Kanka sunucusundaki FileBrowser) ---------- */
let cloudDocs = { files: [], busy: false };

function cloudDocKey() {
  return `kanka.docs.key.${state.me && state.me.name ? state.me.name : 'anon'}`;
}
function cloudDocsKey() {
  try { return localStorage.getItem(cloudDocKey()) || ''; } catch (error) { return ''; }
}
function cloudDocsBase() {
  const home = (window.KankaDht && window.KankaDht.home) ? window.KankaDht.home : 'https://kanka-relay.fly.dev';
  return String(home || 'https://kanka-relay.fly.dev').replace(/\/+$/, '');
}
function cloudDocsFileIcon(name) {
  const ext = String(name || '').toLowerCase().split('.').pop() || '';
  if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'heic'].includes(ext)) return '🖼️';
  if (['mp4', 'webm', 'mov', 'mkv', 'avi'].includes(ext)) return '🎬';
  if (ext === 'pdf') return '📄';
  if (['mp3', 'wav', 'ogg', 'm4a', 'aac', 'flac'].includes(ext)) return '🎵';
  return '📎';
}
function cloudDocsSize(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

function renderCloudDocs(container) {
  const box = document.createElement('div');
  box.className = 'doc-cloud';
  const head = document.createElement('div');
  head.className = 'doc-cloud-head';
  const title = document.createElement('strong');
  title.textContent = '☁ Bulut';
  const badge = document.createElement('span');
  badge.className = 'badge';
  badge.textContent = cloudDocs.ok === true ? 'bağlı' : cloudDocs.ok === false ? 'bağlantı yok' : 'bağlanıyor…';
  head.append(title, badge);
  box.append(head);

  if (!cloudDocs.ok && cloudDocsKey()) {
    const drop = document.createElement('button');
    drop.type = 'button';
    drop.className = 'btn ghost';
    drop.textContent = 'Anahtarı sil';
    drop.addEventListener('click', () => {
      try { localStorage.removeItem(cloudDocKey()); } catch (error) { /* yok */ }
      cloudDocs.files = [];
      cloudDocs.error = '';
      cloudDocs.ok = undefined;
      rerenderDocsForCloud();
    });
    box.append(drop);
  }

  if (!cloudDocs.ok && !cloudDocsKey() && cloudDocs.legacy !== false) {
    const form = document.createElement('div');
    form.className = 'doc-cloud-key';
    const input = document.createElement('input');
    input.type = 'password';
    input.placeholder = 'Bulut anahtarı';
    input.autocomplete = 'off';
    input.value = cloudDocs.keyDraft || '';
    const save = document.createElement('button');
    save.type = 'button';
    save.className = 'btn primary';
    save.textContent = 'Kaydet';
    save.addEventListener('click', () => {
      const value = input.value.trim();
      if (!value) return;
      try { localStorage.setItem(cloudDocKey(), value); } catch (error) { /* yok */ }
      cloudDocs.keyDraft = '';
      toast('Bulut anahtarı kaydedildi');
      const docs = $('#docs');
      if (docs) renderDocs($('#doc-editor').dataset.friend || state.peerName);
      cloudDocsCheck();
    });
    input.addEventListener('input', () => { cloudDocs.keyDraft = input.value; });
    form.append(input, save);
    box.append(form);
    const hint = document.createElement('small');
    hint.textContent = 'Anahtar sunucudaki DOCS_SECRET ile aynı olmalı.';
    box.append(hint);
    container.append(box);
    return;
  }

  const bar = document.createElement('div');
  bar.className = 'doc-cloud-bar';
  const pick = document.createElement('input');
  pick.type = 'file';
  pick.hidden = true;
  pick.accept = 'image/*,video/*,audio/*,application/pdf,*/*';
  pick.addEventListener('change', () => {
    const file = pick.files && pick.files[0];
    pick.value = '';
    if (file) uploadCloudDoc(file);
  });
  const upload = document.createElement('button');
  upload.type = 'button';
  upload.className = 'btn primary';
  upload.textContent = 'Yükle';
  upload.disabled = cloudDocs.busy;
  upload.addEventListener('click', () => pick.click());
  const refresh = document.createElement('button');
  refresh.type = 'button';
  refresh.className = 'btn ghost';
  refresh.textContent = 'Yenile';
  refresh.disabled = cloudDocs.busy;
  refresh.addEventListener('click', () => loadCloudDocs(true));
  bar.append(pick, upload, refresh);
  if (cloudDocs.ok) box.append(bar);

  if (cloudDocs.error) {
    const err = document.createElement('small');
    err.className = 'doc-cloud-err';
    err.textContent = cloudDocs.error;
    box.append(err);
  }
  if (cloudDocs.ok && !cloudDocs.files.length) {
    const empty = document.createElement('small');
    empty.textContent = cloudDocs.busy ? 'Yükleniyor…' : 'Bulutta dosya yok';
    box.append(empty);
  }
  cloudDocs.files.forEach((file) => {
    const row = document.createElement('div');
    row.className = 'doc-card doc-cloud-row';
    const ico = document.createElement('div');
    ico.className = 'ico';
    ico.textContent = cloudDocsFileIcon(file.name);
    const grow = document.createElement('div');
    grow.className = 'grow';
    const name = document.createElement('strong');
    name.textContent = file.name;
    const meta = document.createElement('small');
    meta.textContent = cloudDocsSize(file.size);
    grow.append(name, meta);
    grow.addEventListener('click', () => openCloudDoc(file.name));
    const actions = document.createElement('div');
    actions.className = 'doc-cloud-actions';
    const share = document.createElement('button');
    share.type = 'button';
    share.className = 'btn ghost';
    share.textContent = 'Paylaş';
    share.addEventListener('click', () => shareCloudDoc(file.name));
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'btn ghost';
    remove.textContent = 'Kaldır';
    remove.addEventListener('click', () => removeCloudDoc(file.name));
    actions.append(share, remove);
    row.append(ico, grow, actions);
    box.append(row);
  });
  container.append(box);
}

/* Bulut girişi: kullanıcı adı adına kayıtlı açık anahtarla imzalanır (kasa kaydı).
   Cihaz anahtarı bu cihazda kalır; sunucu yalnız imzayı doğrular. */
async function cloudDocsSign(method, path, ts) {
  const me = state.me;
  if (!me || !me.name || !me.entity || !me.listKey || !DHT || !DHT.sign) return null;
  return DHT.sign(me.listKey, `kanka-docs|${method}|${path}|${ts}`);
}

async function cloudDocsFetch(path, options = {}, timeout = 30000) {
  const method = String(options.method || 'GET').toUpperCase();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const me = state.me;
    const makeHeaders = async () => {
      const headers = { ...(options.headers || {}) };
      const key = cloudDocsKey();
      if (key) { headers['x-docs-key'] = key; return headers; }
      const ts = Date.now();
      const sig = await cloudDocsSign(method, path, ts);
      if (sig && me) {
        headers['x-kanka-entity'] = me.name;
        headers['x-kanka-ts'] = String(ts);
        headers['x-kanka-sig'] = sig;
      }
      return headers;
    };
    let res = await fetch(cloudDocsBase() + path, { ...options, method, headers: await makeHeaders(), signal: controller.signal });
    // Sunucu saati kaymışsa imza geçersiz olur: bir kez daha dene.
    if (res.status === 403 && !cloudDocsKey()) {
      res = await fetch(cloudDocsBase() + path, { ...options, method, headers: await makeHeaders(), signal: controller.signal });
    }
    return res;
  } finally {
    clearTimeout(timer);
  }
}

async function cloudDocsCheck() {
  try {
    const res = await fetch(cloudDocsBase() + '/docs/check', { method: 'POST' });
    const data = await res.json().catch(() => ({}));
    cloudDocs.ok = Boolean(data && data.ok);
    cloudDocs.legacy = data && data.legacy !== false;
  } catch (error) { cloudDocs.ok = false; }
  rerenderDocsForCloud();
}

async function loadCloudDocs(force) {
  if (cloudDocs.ok === false) return;
  cloudDocs.busy = true;
  try {
    const res = await cloudDocsFetch('/docs/list', {}, 15000);
    if (res.status === 403) {
      cloudDocs.error = 'Anahtar yanlış';
      cloudDocs.files = [];
    } else if (res.status === 503) {
      cloudDocs.error = 'Bulut sunucusu kapalı';
      cloudDocs.files = [];
    } else if (!res.ok) {
      cloudDocs.error = 'Bulut bağlantısı yok';
      cloudDocs.files = [];
    } else {
      const data = await res.json();
      cloudDocs.files = Array.isArray(data.items) ? data.items : [];
      cloudDocs.error = '';
    }
  } catch (error) {
    cloudDocs.error = 'Bulut bağlantısı yok';
  } finally {
    cloudDocs.busy = false;
    const docs = $('#docs');
    if (docs && !docs.hidden && ($('#doc-editor').dataset.friend || state.peerName)) renderDocs($('#doc-editor').dataset.friend || state.peerName);
  }
}

function rerenderDocsForCloud() {
  const docs = $('#docs');
  const friend = $('#doc-editor').dataset.friend || state.peerName;
  if (docs && !docs.hidden && friend) renderDocs(friend);
}

async function uploadCloudDoc(file) {
  if (!file || cloudDocs.ok === false) return;
  if (file.size > 200 * 1024 * 1024) { toast('Dosya 200 MB sınırından büyük'); return; }
  cloudDocs.busy = true;
  cloudDocs.error = '';
  rerenderDocsForCloud();
  try {
    const res = await cloudDocsFetch('/docs/upload?name=' + encodeURIComponent(file.name), {
      method: 'PUT', headers: { 'content-type': 'application/octet-stream' }, body: file,
    }, 180000);
    if (!res.ok) throw new Error('upload ' + res.status);
    toast('Buluta yüklendi');
    await loadCloudDocs(true);
  } catch (error) {
    cloudDocs.busy = false;
    toast(/no key/.test(String(error.message)) ? 'Anahtar yok' : 'Buluta yüklenemedi');
    rerenderDocsForCloud();
  }
}

async function openCloudDoc(name) {
  try {
    const res = await cloudDocsFetch('/docs/raw?name=' + encodeURIComponent(name), {}, 60000);
    if (!res.ok) { toast('Bulut bağlantısı yok'); return; }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const win = window.open(url, '_blank');
    if (!win) {
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      document.body.append(a);
      a.click();
      a.remove();
    }
    setTimeout(() => URL.revokeObjectURL(url), 120000);
  } catch (error) {
    toast('Bulut bağlantısı yok');
  }
}

async function shareCloudDoc(name) {
  try {
    const res = await cloudDocsFetch('/docs/share', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name }) }, 20000);
    if (!res.ok) { toast('Bulut bağlantısı yok'); return; }
    const data = await res.json();
    if (!data.id) { toast('Bulut bağlantısı yok'); return; }
    const link = cloudDocsBase() + '/f/' + data.id;
    try { await navigator.clipboard.writeText(link); toast('Bağlantı kopyalandı'); } catch (error) { toast(link); }
  } catch (error) {
    toast('Bulut bağlantısı yok');
  }
}

async function removeCloudDoc(name) {
  if (!window.confirm(`"${name}" buluttan silinsin mi?`)) return;
  try {
    const res = await cloudDocsFetch('/docs/remove?name=' + encodeURIComponent(name), { method: 'DELETE' }, 20000);
    if (!res.ok) { toast('Bulut bağlantısı yok'); return; }
    await loadCloudDocs(true);
  } catch (error) {
    toast('Bulut bağlantısı yok');
  }
}

function editDoc(friend, id) {
  const doc = docsFor(friend).find((d) => d.id === id);
  if (!doc) return;
  $('#docs').hidden = true;
  $('#doc-editor').hidden = false;
  $('#doc-title').value = doc.title;
  $('#doc-body').value = doc.body;
  $('#doc-editor').dataset.id = id;
  $('#doc-editor').dataset.friend = friend;
  $('#doc-body').focus();
}

function saveDoc() {
  const editor = $('#doc-editor');
  const friend = editor.dataset.friend;
  const doc = docsFor(friend).find((d) => d.id === editor.dataset.id);
  if (!doc) return;
  doc.title = $('#doc-title').value.trim() || 'Adsız belge';
  doc.body = $('#doc-body').value;
  doc.updated = 'az önce kaydedildi';
  editor.hidden = true;
  $('#docs').hidden = false;
  renderDocs(friend);
  toast('Belge kaydedildi (yalnız bu cihaz)');
}

function renderPerms(friend) {
  const box = $('#perms');
  box.innerHTML = '';
  const rows = [
    ['Kimlik', 'Kullanıcı adı adres, cihaz parmak izi kimlik'],
    ['Bağlantı', 'WebRTC · DTLS ile şifreli'],
    ['Mesaj kaydı', 'Yalnız bu iki cihazda'],
    ['Sunucu', 'İçerik görmez, kayıt tutmaz'],
    ['Çevrimdışı mesaj', 'Yok: iki taraf da açık olmalı'],
  ];
  rows.forEach(([title, desc]) => {
    const row = document.createElement('div');
    row.className = 'perm';
    row.innerHTML = `<div class="grow"><strong>${title}</strong><small class="role">${desc}</small></div>`;
    box.append(row);
  });
}

/* ---------- sosyal akış ---------- */
const FEED_EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🔥'];
const FEED_MAX_POSTS = 60;
const FEED_MAX_COMMENTS = 100;
let feedObserver = null;
let feedAdding = false;
const feedRepairTried = new Set();

function feedKey(friend) {
  return `kanka.feed.${state.me.name}.${friend}`;
}
function feedCleanBody(value) {
  return String(value || '')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
    .trim()
    .slice(0, 300);
}
function feedInfo(platform, label, embed, shape, href) {
  return { platform, label, embed, shape, href, vertical: shape === 'vertical' };
}

/* Desteklenen sosyal medya linkini platform, gömme adresi ve biçime çevir. */
function socialUrlInfo(raw) {
  const text = String(raw || '').trim();
  if (!text) return null;
  let candidate = '';
  const match = text.match(/https?:\/\/[^\s<>"']+/i);
  if (match) candidate = match[0];
  else if (/^[\w.-]+\.[a-z]{2,}(\/|\?|$)/i.test(text)) candidate = text.split(/\s+/)[0];
  candidate = candidate.replace(/[),.;!?]+$/, '');
  if (!candidate) return null;
  let u;
  try { u = new URL(candidate); } catch (error) { return null; }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
  const host = u.hostname.toLowerCase().replace(/^(www\.|m\.|mobile\.|web\.)/, '');
  const path = u.pathname.replace(/\/+$/, '') || '';

  // YouTube: watch, youtu.be, shorts, live, embed
  if (host === 'youtu.be') {
    const id = path.split('/')[1] || '';
    if (/^[A-Za-z0-9_-]{6,20}$/.test(id)) {
      return feedInfo('youtube', 'YouTube', `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&playsinline=1&rel=0&loop=1&playlist=${id}`, 'wide', `https://www.youtube.com/watch?v=${id}`);
    }
  }
  if (host === 'youtube.com' || host === 'music.youtube.com' || host === 'youtube-nocookie.com') {
    let id = '';
    if (path === '/watch') id = u.searchParams.get('v') || '';
    else {
      const m = path.match(/^\/(shorts|live|embed|v)\/([A-Za-z0-9_-]{6,20})/);
      if (m) id = m[2];
    }
    if (/^[A-Za-z0-9_-]{6,20}$/.test(id)) {
      const vertical = /^\/shorts\//.test(path);
      return feedInfo('youtube', 'YouTube', `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&playsinline=1&rel=0&loop=1&playlist=${id}`, vertical ? 'vertical' : 'wide', `https://www.youtube.com/watch?v=${id}`);
    }
  }

  // TikTok: /@kullanici/video/ID veya /photo/ID
  if (host === 'tiktok.com') {
    const m = u.pathname.match(/\/(?:video|photo|embed\/v2|player\/v1)\/(\d{6,25})/) || u.pathname.match(/\/(\d{6,25})(?:\/|$)/);
    const id = m ? m[1] : '';
    if (/^\d{6,25}$/.test(id)) {
      return feedInfo('tiktok', 'TikTok', `https://www.tiktok.com/player/v1/${id}?autoplay=1&muted=1&loop=1&controls=1&rel=0&description=0&music_info=0`, 'vertical', `https://www.tiktok.com/player/v1/${id}`);
    }
  }

  // Instagram: reel, p, tv
  if (host === 'instagram.com' || host === 'instagr.am') {
    const m = u.pathname.match(/\/(reel|reels|p|tv)\/([A-Za-z0-9_-]{5,20})/);
    if (m) {
      const kind = m[1] === 'reels' ? 'reel' : m[1];
      const code = m[2];
      const href = `https://www.instagram.com/${kind}/${code}/`;
      const embed = `https://www.instagram.com/${kind}/${code}/embed/`;
      return feedInfo('instagram', 'Instagram', embed, kind === 'reel' ? 'vertical' : 'portrait', href);
    }
  }

  // Facebook: video, watch, reel, share
  if (host === 'facebook.com' || host === 'fb.watch' || host === 'fb.me') {
    const isVideo = host === 'fb.watch' || host === 'fb.me' || /\/(watch|reel|reels|videos?|video|share)\b/i.test(u.pathname) || u.searchParams.has('v');
    if (isVideo) {
      let href = u.href;
      if (host === 'facebook.com') {
        if (path === '/watch' && u.searchParams.get('v')) href = `https://www.facebook.com/watch/?v=${encodeURIComponent(u.searchParams.get('v'))}`;
        else if (path === '/video.php' && u.searchParams.get('v')) href = `https://www.facebook.com/video.php?v=${encodeURIComponent(u.searchParams.get('v'))}`;
        else href = `https://www.facebook.com${u.pathname}`;
      }
      const embed = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(href)}&show_text=false&autoplay=true&allowfullscreen=true`;
      const vertical = /\/reels?\//i.test(u.pathname);
      return feedInfo('facebook', 'Facebook', embed, vertical ? 'vertical' : 'wide', href);
    }
  }

  // X / Twitter: /kullanici/status/ID
  if (host === 'x.com' || host === 'twitter.com') {
    const m = u.pathname.match(/\/status(?:es)?\/(\d{8,25})/);
    if (m) {
      const id = m[1];
      return feedInfo('x', 'X', `https://platform.twitter.com/embed/Tweet.html?id=${id}&theme=dark&dnt=true`, 'tweet', `https://x.com/i/web/status/${id}`);
    }
  }
  return null;
}

function socialHostInfo(raw) {
  const text = String(raw || '').trim();
  if (!text) return null;
  const match = text.match(/https?:\/\/[^\s<>"']+/i);
  let candidate = match ? match[0] : text.split(/\s+/)[0];
  candidate = candidate.replace(/[),.;!?]+$/, '');
  if (!/^https?:\/\//i.test(candidate)) candidate = `https://${candidate}`;
  try {
    const u = new URL(candidate);
    return { host: u.hostname.toLowerCase(), href: u.href, path: u.pathname };
  } catch (error) { return null; }
}
function socialResolvable(raw) {
  const meta = socialHostInfo(raw);
  if (!meta) return false;
  return /(^|\.)(tiktok\.com|instagram\.com|instagr\.am|facebook\.com|fb\.watch|fb\.me|x\.com|twitter\.com|t\.co|youtu\.be|youtube\.com)$/i.test(meta.host);
}
function feedNeedsResolve(raw) {
  const meta = socialHostInfo(raw);
  if (!meta) return false;
  const host = meta.host.replace(/^(www\.|m\.|mobile\.|web\.)/, '');
  if (/^(vm\.|vt\.)tiktok\.com$/.test(host) || host === 't.co' || host === 'fb.watch' || host === 'fb.me' || host === 'instagr.am') return true;
  if (/(^|\.)tiktok\.com$/.test(host) && /^\/t\//.test(meta.path)) return true;
  if (/(^|\.)facebook\.com$/.test(host) && /^\/share\//.test(meta.path)) return true;
  return false;
}
/* Facebook paylaşım/kısa linkleri gömülemez; yalnız gerçek video adresi gömülür. */
function feedInfoEmbeddable(info) {
  if (!info) return false;
  if (info.platform !== 'facebook') return true;
  try {
    const u = new URL(info.href);
    const host = u.hostname.toLowerCase().replace(/^(www\.|m\.|mobile\.|web\.)/, '');
    if (host !== 'facebook.com') return false;
    if (/^\/share\//i.test(u.pathname)) return false;
    return /^\/watch(\/|$)/i.test(u.pathname) || /^\/video\.php$/i.test(u.pathname) || /\/(reel|reels|videos?)\/[A-Za-z0-9]+/i.test(u.pathname);
  } catch (error) { return false; }
}
async function resolveSocialLink(raw) {
  if (!socialResolvable(raw)) return '';
  const meta = socialHostInfo(raw);
  if (!meta) return '';
  try {
    const res = await fetch(`/api/resolve?url=${encodeURIComponent(meta.href)}`, { cache: 'no-store' });
    if (!res.ok) return '';
    const data = await res.json();
    return data && typeof data.url === 'string' ? data.url : '';
  } catch (error) { return ''; }
}

function cleanFeedComment(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = String(raw.id || '').slice(0, 80);
  const body = feedCleanBody(raw.body);
  const from = normalizeName(raw.from || '');
  if (!id || !body || !from) return null;
  return { id, from, name: cleanAlias(raw.name), body, ts: Number(raw.ts) || Date.now() };
}
function cleanFeedPost(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = String(raw.id || '').slice(0, 80);
  const from = normalizeName(raw.from || '');
  const info = socialUrlInfo(raw.url);
  if (!id || !from || !info) return null;
  const post = {
    id, from,
    url: info.href,
    name: cleanAlias(raw.name),
    ts: Number(raw.ts) || Date.now(),
    comments: [],
    likes: [],
    reactions: {},
  };
  if (Array.isArray(raw.comments)) {
    raw.comments.slice(-FEED_MAX_COMMENTS).forEach((c) => {
      const item = cleanFeedComment(c);
      if (item && !post.comments.some((x) => x.id === item.id)) post.comments.push(item);
    });
  }
  if (Array.isArray(raw.likes)) {
    post.likes = [...new Set(raw.likes.map((n) => normalizeName(n)).filter(Boolean))];
  }
  if (raw.reactions && typeof raw.reactions === 'object') {
    FEED_EMOJIS.forEach((emoji) => {
      const list = raw.reactions[emoji];
      if (!Array.isArray(list)) return;
      const people = [...new Set(list.map((n) => normalizeName(n)).filter(Boolean))];
      if (people.length) post.reactions[emoji] = people;
    });
  }
  return post;
}
function feedFor(friend) {
  if (!state.feeds[friend]) {
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(feedKey(friend))) || []; } catch (error) { saved = []; }
    state.feeds[friend] = Array.isArray(saved) ? saved.map(cleanFeedPost).filter(Boolean).slice(0, FEED_MAX_POSTS) : [];
  }
  return state.feeds[friend];
}
function saveFeed(friend) {
  if (feedFor(friend).length > FEED_MAX_POSTS) state.feeds[friend] = state.feeds[friend].slice(0, FEED_MAX_POSTS);
  try { localStorage.setItem(feedKey(friend), JSON.stringify(state.feeds[friend])); } catch (error) { /* yok */ }
}
function feedPost(friend, id) {
  return feedFor(friend).find((p) => p.id === id) || null;
}
function feedAuthor(friend, item) {
  const name = item.from === state.me.name ? state.me.name : normalizeName(item.from || '') || friend;
  const profile = friendProfile(name);
  return (profile && profile.alias) || item.name || name;
}
function feedTime(ts) {
  const date = new Date(ts);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) return clock(ts);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}.${month} ${clock(ts)}`;
}
async function feedSend(friend, payload) {
  const packet = { ...payload, id: payload.id || crypto.randomUUID() };
  // Yeni video bildirimi: sessiz değil. Karşı taraf kapalıysa sunucu bildirim gönderir.
  const silent = payload.kind !== 'feed-post';
  let queued = false;
  try { queued = await relaySend(friend, packet, silent); } catch (error) { queued = false; }
  return queued;
}

function feedPanelActive() {
  const panel = document.querySelector('.panel[data-panel="feed"]');
  return Boolean(panel && panel.classList.contains('active'));
}
function clearFeedMedia() {
  if (feedObserver) { feedObserver.disconnect(); feedObserver = null; }
  const box = $('#feed');
  if (box) box.innerHTML = '';
}
function loadFeedFrame(frame) {
  const iframe = frame.querySelector('iframe[data-src]');
  if (!iframe) return;
  const src = iframe.dataset.src;
  delete iframe.dataset.src;
  iframe.src = src;
  frame.classList.add('loaded');
}
function observeFeedFrames() {
  const box = $('#feed');
  if (!box) return;
  const frames = [...box.querySelectorAll('.feed-frame:not(.loaded)')];
  if (!frames.length) return;
  if (!('IntersectionObserver' in window)) {
    frames.forEach(loadFeedFrame);
    return;
  }
  if (!feedObserver) {
    feedObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        loadFeedFrame(entry.target);
        if (feedObserver) feedObserver.unobserve(entry.target);
      });
    }, { root: box, rootMargin: '280px 0px', threshold: 0.01 });
  }
  frames.forEach((frame) => feedObserver.observe(frame));
}
function feedCardEl(postId) {
  return [...document.querySelectorAll('#feed .feed-post')].find((el) => el.dataset.id === postId) || null;
}
function updateFeedActions(el, post) {
  const like = el.querySelector('.feed-like');
  if (like) {
    const liked = post.likes.includes(state.me.name);
    like.classList.toggle('active', liked);
    like.setAttribute('aria-pressed', String(liked));
    like.textContent = '';
    like.append(document.createTextNode(liked ? '❤️ Beğendin' : '🤍 Beğen'));
    const count = document.createElement('span');
    count.className = 'count';
    count.textContent = String(post.likes.length);
    like.append(count);
  }
  el.querySelectorAll('.feed-emoji').forEach((btn) => {
    const emoji = btn.dataset.emoji;
    const people = post.reactions[emoji] || [];
    const mine = people.includes(state.me.name);
    btn.classList.toggle('active', mine);
    btn.setAttribute('aria-pressed', String(mine));
    btn.textContent = emoji;
    if (people.length) {
      const small = document.createElement('small');
      small.textContent = String(people.length);
      btn.append(small);
    }
  });
}
function updateFeedComments(el, friend, post) {
  const box = el.querySelector('.feed-comments');
  if (!box) return;
  box.innerHTML = '';
  post.comments.forEach((comment) => {
    const row = document.createElement('div');
    row.className = 'feed-comment';
    const who = document.createElement('strong');
    who.textContent = feedAuthor(friend, comment);
    const text = document.createElement('span');
    text.textContent = comment.body;
    const time = document.createElement('small');
    time.textContent = feedTime(comment.ts);
    row.append(who, text, time);
    box.append(row);
  });
}
function refreshFeedPost(friend, postId) {
  if (state.peerName !== friend || !feedPanelActive()) return;
  const el = feedCardEl(postId);
  const post = feedPost(friend, postId);
  if (!el || !post) return;
  updateFeedActions(el, post);
  updateFeedComments(el, friend, post);
}
function removeFeedCard(friend, postId) {
  if (state.peerName !== friend || !feedPanelActive()) return;
  const el = feedCardEl(postId);
  if (el) el.remove();
  if (!feedFor(friend).length) renderFeed(friend);
}
function prependFeedPost(friend, post) {
  if (state.peerName !== friend || !feedPanelActive()) return;
  const box = $('#feed');
  if (!box) return;
  if (!feedFor(friend).length || box.querySelector('.feed-empty')) { renderFeed(friend); return; }
  const el = feedPostElement(friend, post);
  if (!el) return;
  box.prepend(el);
  observeFeedFrames();
  box.scrollTop = 0;
}

function feedPostElement(friend, post) {
  const info = socialUrlInfo(post.url);
  if (!info) return null;
  const article = document.createElement('article');
  article.className = 'feed-post';
  article.dataset.id = post.id;

  const head = document.createElement('div');
  head.className = 'feed-head';
  const badge = document.createElement('span');
  badge.className = `feed-badge ${info.platform}`;
  badge.textContent = info.label;
  const author = document.createElement('span');
  author.className = 'feed-author';
  author.textContent = `${feedAuthor(friend, post)} · ${feedTime(post.ts)}`;
  const open = document.createElement('a');
  open.className = 'feed-open';
  open.href = post.url;
  open.target = '_blank';
  open.rel = 'noopener noreferrer';
  open.textContent = 'Aç ↗';
  const share = document.createElement('button');
  share.type = 'button';
  share.className = 'feed-share';
  share.textContent = localize("Kanka'na paylaş");
  share.addEventListener('click', () => openFeedShare(friend, post.id));
  head.append(badge, author, open, share);
  if (post.from === state.me.name) {
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'feed-remove';
    remove.textContent = 'Kaldır';
    remove.addEventListener('click', () => removeFeedPost(friend, post.id));
    head.append(remove);
  }

  const frame = document.createElement('div');
  frame.className = `feed-frame${info.shape !== 'wide' ? ` ${info.shape}` : ''}`;
  const iframe = document.createElement('iframe');
  iframe.dataset.src = info.embed;
  iframe.title = `${info.label} video`;
  iframe.setAttribute('allow', 'autoplay; encrypted-media; fullscreen; picture-in-picture; web-share');
  iframe.setAttribute('allowfullscreen', '');
  iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
  iframe.setAttribute('frameborder', '0');
  iframe.setAttribute('scrolling', 'no');
  frame.append(iframe);

  const actions = document.createElement('div');
  actions.className = 'feed-actions';
  const like = document.createElement('button');
  like.type = 'button';
  like.className = 'feed-like';
  like.addEventListener('click', () => toggleFeedLike(friend, post.id));
  actions.append(like);
  const reactions = document.createElement('div');
  reactions.className = 'feed-reactions';
  FEED_EMOJIS.forEach((emoji) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'feed-emoji';
    btn.dataset.emoji = emoji;
    btn.title = emoji;
    btn.addEventListener('click', () => toggleFeedReaction(friend, post.id, emoji));
    reactions.append(btn);
  });
  actions.append(reactions);

  const comments = document.createElement('div');
  comments.className = 'feed-comments';

  const form = document.createElement('form');
  form.className = 'feed-comment-form';
  const input = document.createElement('input');
  input.type = 'text';
  input.maxLength = 300;
  input.placeholder = 'Yorum yaz…';
  input.autocomplete = 'off';
  input.setAttribute('aria-label', 'Yorum yaz');
  const send = document.createElement('button');
  send.type = 'submit';
  send.textContent = 'Gönder';
  form.append(input, send);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const body = input.value.trim();
    if (!body) return;
    if (addFeedComment(friend, post.id, body)) input.value = '';
  });

  article.append(head, frame, actions, comments, form);
  updateFeedActions(article, post);
  updateFeedComments(article, friend, post);
  return article;
}

/* Eski bozuk Facebook paylaşım linklerini gerçek video adresine çevir. */
async function repairFeedLinks(friend) {
  const targets = feedFor(friend).filter((p) => feedNeedsResolve(p.url) && !feedRepairTried.has(p.url));
  for (const post of targets) {
    feedRepairTried.add(post.url);
    const resolved = await resolveSocialLink(post.url);
    const info = resolved ? socialUrlInfo(resolved) : null;
    if (!info || !feedInfoEmbeddable(info)) continue;
    const current = feedFor(friend).find((p) => p.id === post.id);
    if (!current || current.url !== post.url) continue;
    current.url = info.href;
    saveFeed(friend);
    if (state.peerName === friend && feedPanelActive()) renderFeed(friend);
  }
}

function renderFeed(friend) {
  const box = $('#feed');
  if (!box) return;
  if (feedObserver) { feedObserver.disconnect(); feedObserver = null; }
  box.innerHTML = '';
  if (!friend) return;
  const list = feedFor(friend);
  if (!list.length) {
    const empty = document.createElement('div');
    empty.className = 'feed-empty';
    const strong = document.createElement('strong');
    strong.textContent = 'Henüz video yok';
    const p = document.createElement('p');
    p.textContent = 'Yukarıdaki kutuya TikTok, YouTube, Instagram, Facebook veya X video linkini yapıştır. Video burada otomatik oynar; altına yorum yazabilir, emoji ile tepki verebilirsin.';
    empty.append(strong, p);
    box.append(empty);
    return;
  }
  list.forEach((post) => {
    const el = feedPostElement(friend, post);
    if (el) box.append(el);
  });
  observeFeedFrames();
  repairFeedLinks(friend).catch(() => {});
}

function toggleFeedLike(friend, postId) {
  const post = feedPost(friend, postId);
  if (!post) return;
  const me = state.me.name;
  const on = !post.likes.includes(me);
  post.likes = on ? [...post.likes.filter((n) => n !== me), me] : post.likes.filter((n) => n !== me);
  saveFeed(friend);
  refreshFeedPost(friend, postId);
  feedSend(friend, { id: crypto.randomUUID(), kind: 'feed-like', postId, on }).catch(() => {});
}
function toggleFeedReaction(friend, postId, emoji) {
  if (!FEED_EMOJIS.includes(emoji)) return;
  const post = feedPost(friend, postId);
  if (!post) return;
  const me = state.me.name;
  const list = post.reactions[emoji] || [];
  const on = !list.includes(me);
  const next = on ? [...list.filter((n) => n !== me), me] : list.filter((n) => n !== me);
  if (next.length) post.reactions[emoji] = next;
  else delete post.reactions[emoji];
  saveFeed(friend);
  refreshFeedPost(friend, postId);
  feedSend(friend, { id: crypto.randomUUID(), kind: 'feed-react', postId, emoji, on }).catch(() => {});
}
function addFeedComment(friend, postId, rawBody) {
  const body = feedCleanBody(rawBody);
  const post = feedPost(friend, postId);
  if (!body || !post) return false;
  const comment = {
    id: crypto.randomUUID(),
    from: state.me.name,
    name: state.profile.alias || state.me.name,
    body,
    ts: Date.now(),
  };
  post.comments.push(comment);
  if (post.comments.length > FEED_MAX_COMMENTS) post.comments.splice(0, post.comments.length - FEED_MAX_COMMENTS);
  saveFeed(friend);
  refreshFeedPost(friend, postId);
  feedSend(friend, { id: comment.id, kind: 'feed-comment', postId, body, ts: comment.ts, name: comment.name }).catch(() => {});
  return true;
}
function removeFeedPost(friend, postId) {
  const list = feedFor(friend);
  const post = list.find((p) => p.id === postId);
  if (!post || post.from !== state.me.name) return;
  state.feeds[friend] = list.filter((p) => p.id !== postId);
  saveFeed(friend);
  removeFeedCard(friend, postId);
  feedSend(friend, { id: crypto.randomUUID(), kind: 'feed-delete', postId }).catch(() => {});
}

/* Kartı "Kanka'na paylaş": kişi seç, video o sohbetin akışına eklenir. */
function closeFeedShare() {
  const box = $('#feed-share-modal');
  if (box) box.hidden = true;
  state.feedShare = null;
}
function openFeedShare(friend, postId) {
  const post = feedPost(friend, postId);
  const box = $('#feed-share-modal');
  if (!post || !box) return;
  const info = socialUrlInfo(post.url);
  const url = info ? info.href : post.url;
  const choices = state.friends.filter((f) => f && f !== state.me.name && f !== friend);
  if (!choices.length) {
    toast('Başka kankan yok');
    return;
  }
  state.feedShare = { url, from: friend, name: post.name };
  const list = $('#feed-share-list');
  list.innerHTML = '';
  choices.forEach((name) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'feed-share-pick';
    btn.disabled = feedFor(name).some((p) => p.url === url);
    const label = document.createElement('strong');
    label.textContent = (friendProfile(name) && friendProfile(name).alias) || name;
    btn.append(label);
    if (btn.disabled) {
      const tag = document.createElement('small');
      tag.textContent = 'akışta var';
      btn.append(tag);
    }
    btn.addEventListener('click', () => shareFeedPostTo(name));
    list.append(btn);
  });
  box.hidden = false;
}
function shareFeedPostTo(target) {
  const share = state.feedShare;
  if (!share || !target || target === state.me.name) return;
  const info = socialUrlInfo(share.url);
  if (!info) { closeFeedShare(); return; }
  const list = feedFor(target);
  if (list.some((p) => p.url === info.href)) {
    toast(`${target === state.peerName ? 'Bu sohbetin' : 'Seçtiğin sohbetin'} akışında zaten var`);
    closeFeedShare();
    return;
  }
  const post = {
    id: crypto.randomUUID(),
    from: state.me.name,
    url: info.href,
    name: state.profile.alias || state.me.name,
    ts: Date.now(),
    comments: [],
    likes: [],
    reactions: {},
  };
  list.unshift(post);
  saveFeed(target);
  if (state.peerName === target && feedPanelActive()) prependFeedPost(target, post);
  const profile = friendProfile(target);
  toast(`${(profile && profile.alias) || target} sohbetine eklendi`);
  closeFeedShare();
  feedSend(target, { id: post.id, kind: 'feed-post', url: post.url, ts: post.ts, name: post.name }).catch(() => {});
}

async function addFeedLink() {
  if (feedAdding || !state.me || !state.me.name || !state.peerName) return;
  const friend = state.peerName;
  const input = $('#feed-url');
  const raw = input ? input.value : '';
  if (!raw.trim()) return;
  feedAdding = true;
  const btn = $('#feed-add-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'Ekleniyor…'; }
  try {
    let info = socialUrlInfo(raw);
    if ((!info && socialResolvable(raw)) || feedNeedsResolve(raw)) {
      const resolved = await resolveSocialLink(raw);
      if (resolved) {
        const fromResolved = socialUrlInfo(resolved);
        if (fromResolved) info = fromResolved;
      }
    }
    if (!info || !feedInfoEmbeddable(info)) {
      toast(info && info.platform === 'facebook'
        ? 'Facebook linki açılamadı. Videoyu tarayıcıda açıp adres çubuğundaki linki yapıştır'
        : 'Desteklenen video linki yapıştır: TikTok, YouTube, Instagram, Facebook veya X');
      return;
    }
    const list = feedFor(friend);
    if (list.some((p) => p.url === info.href)) {
      toast('Bu video akışta zaten var');
      return;
    }
    const post = {
      id: crypto.randomUUID(),
      from: state.me.name,
      url: info.href,
      name: state.profile.alias || state.me.name,
      ts: Date.now(),
      comments: [],
      likes: [],
      reactions: {},
    };
    list.unshift(post);
    saveFeed(friend);
    if (input) input.value = '';
    if (state.peerName === friend && feedPanelActive()) prependFeedPost(friend, post);
    else toast('Akışa eklendi');
    feedSend(friend, { id: post.id, kind: 'feed-post', url: post.url, ts: post.ts, name: post.name }).catch(() => {});
  } finally {
    feedAdding = false;
    if (btn) { btn.disabled = false; btn.textContent = 'Ekle'; }
  }
}

/* ---------- bildirim (uygulama kapalıyken de haber verir) ---------- */
const VAPID_PUBLIC =
  'BBx8Vc3wv13QHn-nPto54nDa-fvW8tp_9FKaPLDIWzgwfcL1C5QC_ETS5e_gTk3MjiNQFg5EI07p1rKn8kN1ies';

function urlB64ToBytes(base64) {
  const pad = '='.repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (char) => char.charCodeAt(0));
}

async function savePushSub(sub) {
  try {
    // Eş ağında abonelik kaydı: cihazın kendi kutusuna yazılır. Sunucuya istek yok.
    const me = state.me;
    if (!me || !me.entity) return false;
    const data = sub && sub.toJSON ? sub.toJSON() : null;
    if (!data || !data.endpoint) return false;
    await DHT.put({
      at: 'kanka.push', id: await DHT.hex('kanka.push|' + me.name + '|' + data.endpoint),
      endpoint: data.endpoint, keys: data.keys || null, ts: Date.now(),
    });
    return true;
  } catch (error) {
    return false;
  }
}

function setPushLabel(text) {
  const label = document.querySelector('#push-btn [data-label]');
  if (label) label.textContent = text;
}

async function initPush() {
  const button = $('#push-btn');
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    if (button) button.hidden = true;
    return;
  }

  try {
    await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
  } catch (error) { /* yok */ }

  const reg = await navigator.serviceWorker.ready.catch(() => null);
  const sub = reg ? await reg.pushManager.getSubscription().catch(() => null) : null;
  if (sub) {
    await savePushSub(sub);
    if (button) button.hidden = true;
    return;
  }

  if (!button) return;
  if (Notification.permission === 'granted') {
    setPushLabel('Bildirimi tamamla');
  } else if (Notification.permission === 'denied') {
    setPushLabel('Bildirim kapalı');
    button.disabled = true;
  }
}

async function enablePush() {
  const button = $('#push-btn');
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    toast('Bu tarayıcı bildirimi desteklemiyor');
    return;
  }

  try {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      toast('Bildirim izni verilmedi');
      return;
    }

    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlB64ToBytes(VAPID_PUBLIC),
      });
    }

    const saved = await savePushSub(sub);
    if (button) {
      setPushLabel(saved ? 'Bildirim açık' : 'Kayıt olmadı');
      button.disabled = true;
    }
    toast(saved ? 'Bildirimler açık' : 'Bildirim kaydı yapılamadı');
  } catch (error) {
    toast('Bildirim açılamadı');
  }
}

/* ---------- giriş ---------- */
/* APK soğuk açılışta adı adrese ekler: WebView deposu silinse bile kimlik kalsın. */
function nameFromUrl() {
  try {
    return normalizeName(new URLSearchParams(location.search).get('me') || '');
  } catch (error) {
    return '';
  }
}

function initLogin() {
  const saved = loadProfile();
  const nameInput = $('#name-input');
  watchLanguage();

  // APK'dan gelen ad (yerel depo boşsa geri yükle).
  const urlName = nameFromUrl();
  if (urlName && urlName.length >= 3 && !saved.name) {
    saved.name = urlName;
    saveProfile({ name: urlName });
  }

  // Kayıt bir kez yapılır: ad varsa doğrudan uygulamaya gir.
  if (saved.name) {
    state.me = { name: normalizeName(saved.name), fp: saved.fp || randomFingerprint() };
    state.theme = saved.theme || 'turkuaz';
    state.lang = LANGS[saved.lang] ? saved.lang : 'tr';
    saveProfile({ name: state.me.name, fp: state.me.fp });
    rememberNativeName(state.me.name);
    startApp();
    return;
  }

  // İlk giriş: kullanıcı adını kendisi yazar. Boş bırakırsa uygulama açılmaz.
  nameInput.value = '';
  nameInput.required = true;
  $('#fp').textContent = saved.fp || randomFingerprint();
  $('#login-hint').textContent = 'Anonim kullanıcı adını yaz. Ad yazmadan uygulama açılmaz.';

  renderSwatches($('#login-swatches'));
  applyTheme(saved.theme || 'turkuaz');
  if (saved.lang) applyLang(saved.lang);

  $('#regen').addEventListener('click', () => {
    nameInput.value = randomName();
    $('#fp').textContent = randomFingerprint();
    nameInput.focus();
  });

  $('#login-form').addEventListener('submit', (event) => {
    event.preventDefault();

    const typed = nameInput.value.trim();
    if (!typed) {
      $('#login-hint').textContent = 'Anonim kullanıcı adı zorunlu. Ad yazmadan uygulama açılmaz.';
      nameInput.focus();
      return;
    }
    const name = normalizeName(nameInput.value);
    if (name.length < 3) {
      $('#login-hint').textContent = 'Ad en az 3 karakter olmalı.';
      nameInput.focus();
      return;
    }

    state.me = { name, fp: $('#fp').textContent };
    saveProfile({ name, fp: state.me.fp });
    rememberNativeName(state.me.name);
    startApp();
    consumePendingFeed();
  });
}

/* Adı APK'ya da söyle: WebView deposu silinse bile kimlik geri gelir. */
function rememberNativeName(name) {
  try {
    if (name && window.Android && window.Android.rememberName) window.Android.rememberName(name);
  } catch (error) { /* yok */ }
}

/* Sol bar: Sohbetler (kişiler) ve Tercihler görünümünü değiştir. */
function showSideView(view) {
  const views = { chats: $('#chats-view'), themes: $('#themes-view'), prefs: $('#prefs-view') };
  const target = views[view] ? view : 'chats';
  Object.keys(views).forEach((key) => { if (views[key]) views[key].hidden = key !== target; });
  $('#rail-chats').classList.toggle('active', target === 'chats');
  const railThemes = $('#rail-themes');
  if (railThemes) railThemes.classList.toggle('active', target === 'themes');
  $('#rail-prefs').classList.toggle('active', target === 'prefs');
  if (window.matchMedia('(max-width: 900px)').matches) $('#app').classList.add('list-open');
  if (target === 'prefs') refreshNativeStatus();
}

/* APK arka plan köprüsü: durumu ve bildirim servisini yokla (varsa). */
function refreshNativeStatus() {
  const box = $('#bg-state');
  if (!box || !window.Android) return;
  try {
    const raw = window.Android.status ? window.Android.status() : null;
    if (!raw) return;
    const data = JSON.parse(raw);
    if (data.service) box.textContent = 'Arka plan: açık (kilit ekranında bildirim gelir)';
    else if (!data.permission) box.textContent = 'Arka plan: bildirim izni verilmedi';
    else box.textContent = 'Arka plan: servis bekleniyor';
    box.hidden = false;
  } catch (error) { /* yok */ }
}
function startNativeWatch() {
  if (!window.Android || !state.me || !state.me.name) return;
  try {
    if (window.Android.watch) window.Android.watch(state.me.name);
    else if (window.Android.startWatch) window.Android.startWatch(state.me.name);
  } catch (error) { /* yok */ }
}

/* Paylaş: APK'da Android paylaşım menüsü, web'de tarayıcı menüsü, yoksa bağlantıyı kopyala. */
async function shareApp() {
  const url = location.origin + '/';
  const text = `Kanka: şifreli sohbet ve görüntülü arama\n${url}`;
  if (window.Android && window.Android.share) {
    try {
      window.Android.share(text);
      return;
    } catch (error) { /* yok */ }
  }
  if (navigator.share) {
    try {
      await navigator.share({ title: 'Kanka', text: 'Kanka: şifreli sohbet ve görüntülü arama', url });
      return;
    } catch (error) {
      if (error && error.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    toast('Bağlantı kopyalandı');
  } catch (error) {
    toast('Bağlantı: ' + url);
  }
}

function bindAppEvents() {
  window.addEventListener('resize', () => {
    const box = $('#messages');
    if (box) box.querySelectorAll('.cloud-body').forEach(drawCloud);
  });
  $('#rail-chats').addEventListener('click', () => showSideView('chats'));
  $('#rail-prefs').addEventListener('click', () => showSideView('prefs'));
  $('#rail-themes').addEventListener('click', () => showSideView('themes'));
  // Profil üstündeki bayrak: dil seçimi Ayarlar'da. Zaten Ayarlar'daysan sıradaki dile geç.
  $('#rail-lang').addEventListener('click', () => {
    if ($('#prefs-view').hidden) {
      showSideView('prefs');
      return;
    }
    const order = ['tr', 'en', 'fr'];
    const next = order[(order.indexOf(state.lang) + 1) % order.length];
    applyLang(next);
    toast(`${LANGS[next].short} ${LANGS[next].flag} · ${LANGS[next].name}`);
  });
  $$('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyLang(btn.dataset.lang);
      toast(`${LANGS[state.lang].short} ${LANGS[state.lang].flag} · ${LANGS[state.lang].name}`);
    });
  });
  // Sol üstteki K logosu: Kanka hakkında tanıtım penceresi.
  const aboutModal = $('#about-modal');
  const closeAbout = () => { if (aboutModal) aboutModal.hidden = true; };
  $('#rail-logo').addEventListener('click', () => {
    if (!aboutModal) return;
    aboutModal.hidden = false;
    const close = $('#about-close');
    if (close) close.focus({ preventScroll: true });
  });
  $('#about-close').addEventListener('click', closeAbout);
  aboutModal.addEventListener('click', (event) => {
    if (event.target === aboutModal) closeAbout();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && aboutModal && !aboutModal.hidden) closeAbout();
  });
  $('#share-btn').addEventListener('click', shareApp);

  $('#back').addEventListener('click', () => {
    if (window.matchMedia('(max-width: 900px)').matches) $('#app').classList.add('list-open');
    clearFeedMedia();
    $('#convo').hidden = true;
    $('#empty').hidden = false;
    state.peerName = null;
    syncChatMode();
    renderPeers();
  });

  // Sosyal akış: panodan yapıştır ve APK paylaş menüsünü aç.
  const pasteBtn = $('#feed-paste-btn');
  if (pasteBtn) {
    pasteBtn.addEventListener('click', async () => {
      const input = $('#feed-url');
      if (!input) return;
      try {
        const text = await navigator.clipboard.readText();
        if (text && text.trim()) {
          const match = text.match(/https?:\/\/[^\s<>"']+/i);
          input.value = match ? match[0] : text.trim();
          input.focus();
        }
      } catch (error) {
        input.focus();
        toast('Panoya erişilemedi. Linki kutuya yapıştır');
      }
    });
  }
  const shareFeedBtn = $('#feed-share-btn');
  if (shareFeedBtn) {
    shareFeedBtn.addEventListener('click', () => {
      if (window.Android && window.Android.shareFeed) {
        window.Android.shareFeed();
      } else {
        toast('Bu düğme yalnız Kanka uygulamasında çalışır');
      }
    });
  }

  $$('.tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      $$('.tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      $$('.panel').forEach((p) => p.classList.toggle('active', p.dataset.panel === tab.dataset.panel));
      const panel = tab.dataset.panel;
      if (panel === 'feed') {
        if (state.peerName) renderFeed(state.peerName);
      } else {
        clearFeedMedia();
      }
      if (panel === 'docs') {
        cloudDocsCheck().then(() => loadCloudDocs(true));
      }
      if (panel === 'chat' && state.peerName) {
        markChatRead(state.peerName);
        const box = $('#messages');
        if (box) {
          box.dataset.stick = '1';
          box.scrollTop = box.scrollHeight;
        }
      }
    });
  });

  $('#feed-form').addEventListener('submit', (event) => {
    event.preventDefault();
    addFeedLink();
  });

  $('#composer').addEventListener('submit', (event) => {
    event.preventDefault();
    const input = $('#msg-input');
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    if (state.editing) {
      saveEdit(text);
      return;
    }
    syncSendMode();
    const reply = state.reply;
    cancelReply();
    sendMessage(text, reply);
  });
  $('#msg-input').addEventListener('input', syncSendMode);
  $('#send-btn').addEventListener('click', (event) => {
    if ($('#composer').classList.contains('has-text')) return;
    event.preventDefault();
    toggleVoice();
  });
  syncSendMode();

  // mesaj işlemleri, sohbet menüsü, PIN ve gizli sohbetler
  $('#msg-reply').addEventListener('click', () => {
    if (state.msgMenu) startReply(state.msgMenu.friend, state.msgMenu.id);
  });
  $('#msg-emoji-reply').addEventListener('click', openEmojiReply);
  $('#msg-gif-reply').addEventListener('click', openGifReply);
  $('#emoji-cancel').addEventListener('click', closeEmojiModal);
  $('#gif-cancel').addEventListener('click', closeGifModal);
  $('#emoji-modal').addEventListener('click', (event) => {
    if (event.target === event.currentTarget) closeEmojiModal();
  });
  $('#gif-modal').addEventListener('click', (event) => {
    if (event.target === event.currentTarget) closeGifModal();
  });
  const emojiGrid = $('#emoji-grid');
  EMOJI_REPLIES.forEach((emoji) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'emoji-pick';
    btn.textContent = emoji;
    btn.setAttribute('aria-label', `Emoji ${emoji}`);
    btn.addEventListener('click', () => sendEmojiReply(emoji));
    emojiGrid.append(btn);
  });
  const gifGrid = $('#gif-grid');
  GIF_REPLIES.forEach((item) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'gif-pick';
    btn.title = item.label;
    btn.setAttribute('aria-label', `GIF ${item.label}`);
    const img = document.createElement('img');
    img.src = item.file;
    img.alt = item.label;
    img.loading = 'lazy';
    btn.append(img);
    btn.addEventListener('click', () => sendGifReply(item.file));
    gifGrid.append(btn);
  });
  $('#msg-edit').addEventListener('click', () => {
    if (state.msgMenu) startEdit(state.msgMenu.friend, state.msgMenu.id);
  });
  $('#msg-delete').addEventListener('click', () => {
    if (state.msgMenu) deleteMessage(state.msgMenu.friend, state.msgMenu.id);
  });
  $('#msg-purge').addEventListener('click', () => {
    if (state.msgMenu) deleteMyMessages(state.msgMenu.friend);
  });
  $('#msg-cancel').addEventListener('click', closeMsgMenu);
  $('#msg-menu').addEventListener('click', (event) => {
    if (event.target === event.currentTarget) closeMsgMenu();
  });
  // Uzun basınca metin seçme menüsü açılmasın; yalnız düğmeler tıklansın.
  document.addEventListener('selectstart', (event) => {
    const target = event.target;
    if (target && target.closest && target.closest('.msg-row, .btn, #msg-menu, #chat-menu, #emoji-modal, #gif-modal')) {
      event.preventDefault();
    }
  });
  document.addEventListener('contextmenu', (event) => {
    const target = event.target;
    if (target && target.closest && target.closest('.msg-row, #msg-menu, #chat-menu, #emoji-modal, #gif-modal')) {
      event.preventDefault();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') {
      releaseCameras();
      if (!(window.Android && window.Android.lifecycle)) presenceLeaveNow();
      return;
    }
    if (!(window.Android && window.Android.lifecycle)) presenceTick();
    if (state.peerName) markChatRead(state.peerName);
    checkWebUpdate();
  });
  window.addEventListener('pagehide', () => {
    presenceLeaveNow();
    releaseCameras();
  });
  window.addEventListener('beforeunload', () => {
    presenceLeaveNow();
    releaseCameras();
  });
  window.addEventListener('focus', () => {
    if (state.peerName) markChatRead(state.peerName);
    checkWebUpdate();
  });
  window.addEventListener('online', () => {
    if (state.peerName) markChatRead(state.peerName);
  });
  $('#edit-cancel').addEventListener('click', cancelEdit);
  $('#reply-cancel').addEventListener('click', cancelReply);

  $('#chat-fav').addEventListener('click', () => {
    const friend = state.chatMenu;
    closeChatMenu();
    if (friend) toggleFav(friend);
  });
  $('#chat-hide').addEventListener('click', () => {
    const friend = state.chatMenu;
    if (!friend) return;
    if (isHidden(friend)) {
      closeChatMenu();
      unhideChat(friend);
    } else {
      askHideChat(friend);
    }
  });
  $('#chat-delete').addEventListener('click', () => {
    const friend = state.chatMenu;
    if (!friend) return;
    const btn = $('#chat-delete');
    if (btn.dataset.confirm !== '1') {
      // Yanlışlıkla silmemek için ikinci bir dokunuş iste.
      btn.dataset.confirm = '1';
      btn.textContent = 'Emin misin? Sohbeti sil';
      return;
    }
    btn.dataset.confirm = '';
    deleteChat(friend);
  });
  $('#chat-cancel').addEventListener('click', closeChatMenu);
  $('#chat-menu').addEventListener('click', (event) => {
    if (event.target === event.currentTarget) closeChatMenu();
  });
  $('#chat-menu-btn').addEventListener('click', () => {
    if (state.peerName) openChatMenu(state.peerName);
  });
  $('#messages').addEventListener('scroll', () => {
    const b = $('#messages');
    if (b.dataset.programmatic === '1') { b.dataset.programmatic = '0'; return; }
    const near = b.scrollHeight - b.scrollTop - b.clientHeight < 80;
    b.dataset.stick = near ? '1' : '0';
  });

  $('#hidden-btn').addEventListener('click', askShowHidden);
  $('#pin-form').addEventListener('submit', (event) => {
    event.preventDefault();
    submitPin();
  });
  $('#pin-cancel').addEventListener('click', closePin);
  $('#pin-modal').addEventListener('click', (event) => {
    if (event.target === event.currentTarget) closePin();
  });
  // ataç: dosyadan fotoğraf/video seç; kamera: çek veya kaydet; mikrofon: sesli mesaj.
  $('#media-attach').addEventListener('click', () => {
    closeCamMenu();
    $('#attach-file').click();
  });
  $('#attach-file').addEventListener('change', (event) => {
    const files = [...(event.target.files || [])];
    event.target.value = '';
    if (files.length) sendAttachFiles(files);
  });
  $('#media-camera').addEventListener('click', () => {
    const menu = $('#cam-menu');
    const open = menu.hidden;
    menu.hidden = !open;
    $('#media-camera').setAttribute('aria-expanded', String(open));
  });
  $('#cam-photo').addEventListener('click', () => {
    closeCamMenu();
    openPhotoCamera();
  });
  $('#pcam-shot').addEventListener('click', takePhotoShot);
  $('#pcam-cancel').addEventListener('click', closePhotoCamera);
  $('#pcam-flip').addEventListener('click', flipPhotoCamera);
  $('#vrec-flip').addEventListener('click', flipVideoCamera);
  $('#cam-video').addEventListener('click', () => {
    closeCamMenu();
    openVideoRecorder();
  });
  document.addEventListener('click', (event) => {
    const menu = $('#cam-menu');
    if (menu.hidden) return;
    if (event.target.closest('#media-camera') || menu.contains(event.target)) return;
    closeCamMenu();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeCamMenu();
  });
  $('#rec-send').addEventListener('click', () => stopVoice(true));
  $('#rec-cancel').addEventListener('click', () => stopVoice(false));
  $('#vrec-start').addEventListener('click', startVideoRecording);
  $('#vrec-stop').addEventListener('click', () => stopVideoRecording(true));
  $('#vrec-cancel').addEventListener('click', cancelVideoRecorder);
  $('#media-view').addEventListener('click', () => {
    $('#media-view').hidden = true;
    $('#media-view-img').removeAttribute('src');
  });

  $('#profile-open').addEventListener('click', openProfileModal);
  $('#rail-user').addEventListener('click', openProfileModal);
  $('#profile-pick').addEventListener('click', () => $('#profile-file').click());
  $('#profile-file').addEventListener('change', onProfileFile);
  $('#profile-clear').addEventListener('click', () => {
    if (!profileDraft) return;
    clearProfileCrop();
    profileDraft.photo = '';
    renderProfilePreview();
  });
  $('#profile-zoom').addEventListener('input', (event) => {
    if (profileDraft && profileDraft.crop) cropZoomTo(Number(event.target.value));
  });
  setupCropGestures($('#profile-crop'));
  $('#profile-cancel').addEventListener('click', closeProfileModal);
  $('#profile-save').addEventListener('click', saveProfileModal);
  $('#profile-alias').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      saveProfileModal();
    }
  });

  $('#search-btn').addEventListener('click', findUser);
  $('#search-input').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      findUser();
    }
  });

  $('#request-accept').addEventListener('click', acceptRequest);
  $('#request-reject').addEventListener('click', rejectRequest);
  $('#feed-share-cancel').addEventListener('click', closeFeedShare);
  $('#feed-share-modal').addEventListener('click', (event) => {
    if (event.target === event.currentTarget) closeFeedShare();
  });
  $('#incoming-accept').addEventListener('click', acceptIncoming);
  $('#incoming-reject').addEventListener('click', rejectIncoming);
  $('#push-btn').addEventListener('click', enablePush);
  $('#test-notify-btn').addEventListener('click', () => {
    if (!window.Android || !window.Android.testNotification) {
      toast('Bu özellik APK içinde çalışır');
      return;
    }
    window.Android.testNotification();
    toast('Deneme bildirimi gönderildi');
  });
  $('#battery-btn').addEventListener('click', () => {
    if (!window.Android || !window.Android.askBattery) {
      toast('Bu özellik APK içinde çalışır');
      return;
    }
    window.Android.askBattery();
  });
  $('#logout-btn').addEventListener('click', () => {
    saveProfile({ name: '' });
    location.reload();
  });

  $('#call-audio').addEventListener('click', () => startCall(false));
  $('#call-video').addEventListener('click', () => startCall(true));

  // canlı oda
  $('#open-live').addEventListener('click', openLiveManual);
  $('#open-live-empty').addEventListener('click', openLiveManual);
  $('#live-back').addEventListener('click', () => { hangUp(); });
  $('#room-regen').addEventListener('click', () => {
    $('#room-input').value = String(100000 + Math.floor(Math.random() * 900000));
  });
  $('#live-join-btn').addEventListener('click', () => joinManual(true));
  $('#live-audio-only').addEventListener('click', () => joinManual(false));
  $('#live-hangup').addEventListener('click', hangUp);
  $('#live-mute').addEventListener('click', toggleLiveMute);
  $('#live-cam').addEventListener('click', toggleLiveCam);
  $('#live-copy').addEventListener('click', async () => {
    const code = $('#live-code').textContent;
    try {
      await navigator.clipboard.writeText(code);
      toast('Kod kopyalandı');
    } catch (error) {
      toast('Oda kodu: ' + code);
    }
  });
  $('#live-share').addEventListener('click', async () => {
    const code = ($('#live-code').textContent || '').trim();
    if (!code || code === '—') {
      toast('Önce odaya bağlan');
      return;
    }
    const url = location.origin + '/';
    const text = `Kanka konferansına katıl. Oda kodu: ${code}\n${url}`;
    if (window.Android && window.Android.share) {
      try {
        window.Android.share(text);
        return;
      } catch (error) { /* yok */ }
    }
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Kanka konferansı', text: `Kanka konferansı · Oda kodu: ${code}`, url });
        return;
      } catch (error) {
        if (error && error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      toast('Konferans kodu kopyalandı');
    } catch (error) {
      toast('Oda kodu: ' + code);
    }
  });

  $('#doc-save').addEventListener('click', saveDoc);
  $('#doc-back').addEventListener('click', () => {
    $('#doc-editor').hidden = true;
    $('#docs').hidden = false;
    renderDocs($('#doc-editor').dataset.friend);
  });
}

function openLiveManual() {
  clearFeedMedia();
  $('#empty').hidden = true;
  $('#convo').hidden = true;
  syncChatMode();
  $('#live').hidden = false;
  $('#live-join').hidden = false;
  $('#live-room').hidden = true;
  $('#live-title').textContent = 'Konferans';
  $('#live-sub').textContent = 'En fazla 4 kişi';
  if (!$('#room-input').value) $('#room-input').value = String(100000 + Math.floor(Math.random() * 900000));
  if (window.matchMedia('(max-width: 900px)').matches) $('#app').classList.remove('list-open');
}

function joinManual(wantVideo) {
  const code = $('#room-input').value.replace(/\D/g, '').slice(0, 6);
  if (code.length < 4) {
    toast('Oda kodu en az 4 rakam');
    return;
  }
  $('#room-input').value = code;
  openLiveRoom(code, 'host', wantVideo, null);
}

/* Yeni sürüm çıktıysa (app.js değiştiyse) açık sohbeti koruyarak sayfayı yenile. */
async function checkWebUpdate() {
  if (!state.me || !state.me.name) return;
  if (navigator.onLine === false) return;
  const incoming = $('#incoming');
  if (live.rtc || !$('#live').hidden || (incoming && !incoming.hidden)) return;
  const input = $('#msg-input');
  if (input && input.value.trim()) return;
  try {
    const res = await fetch('app.js', { method: 'HEAD', cache: 'no-store' });
    if (!res.ok) return;
    const tag = res.headers.get('etag') || '';
    if (!tag) return;
    if (!assetTag) {
      assetTag = tag;
      return;
    }
    if (assetTag === tag) return;
    assetTag = tag;
    try {
      sessionStorage.setItem('kanka.pendingChat', state.peerName || '');
    } catch (error) { /* yok */ }
    location.reload();
  } catch (error) { /* yok */ }
}

/* APK: uygulama öne gelince / arka plana gidince haber verir. */
window.onKankaForeground = () => {
  state.appBackground = false;
  if (state.me && state.me.name) {
    startNativeWatch();
    registerPushNow().catch(() => {});
    heartbeat();
    refreshPresence();
    pollRelay(false).catch(() => {});
    flushOutbox().catch(() => {});
    if (state.peerName) markChatRead(state.peerName);
    if (feedPanelActive() && state.peerName) renderFeed(state.peerName);
    checkWebUpdate();
    consumePendingFeed();
  }
};
window.onKankaBackground = () => {
  state.appBackground = true;
  presenceLeaveNow();
  setAway(true);
  clearFeedMedia();
  releaseCameras();
  // Telefonu kilitleyince/gidince arka plan servisi çalışmaya devam eder;
  // gelen mesajlar aşağıdaki döngüyle alınır ve bildirim olur.
  setTimeout(() => { if (!document.hidden) pollRelay(false).catch(() => {}); }, 1500);
};
/* APK bildirim adresini (FCM token) sayfaya verir: taşıyıcıya kaydedilir. */
window.setNativePush = (token) => {
  try {
    if (token) {
      localStorage.setItem('kanka.push.token', String(token));
      localStorage.removeItem('kanka.push.registered.' + ((state.me && state.me.name) || ''));
    }
  } catch (error) { /* yok */ }
  registerPushNow(true).catch(() => {});
};
window.setNativeName = (name) => {
  if (name && window.Android && window.Android.rememberName && (!state.me || !state.me.name)) {
    try { window.Android.rememberName(name); } catch (error) { /* yok */ }
  }
};


/* APK paylaş menüsünden paylaşılan video linki geldi. */
window.onKankaShare = (link) => {
  openFeedFromLink(String(link || ''));
  consumePendingFeed();
};

/* ---------- başlangıç ---------- */
function startApp() {
  $('#login').hidden = true;
  $('#app').hidden = false;

  $('#me-fp').textContent = state.me.fp;
  state.profile = loadMyProfile();
  renderMe();

  renderSwatches($('#app-swatches'));
  applyTheme(state.theme);
  applyLang(state.lang);

  loadLists();
  loadFriends();
  renderPeers();

  // Arkadaş şifre anahtarlarını APK bildirim servisine hazırla (şifre cihazda çözülür).
  setTimeout(() => {
    [...state.friends].forEach((friend) => {
      friendJwk(friend, false)
        .then((jwk) => (jwk ? pairKey(friend, jwk) : null))
        .then((key) => { if (key) pushNativeKey(friend, key); })
        .catch(() => {});
    });
  }, 800);

  const shareFeedBtn = $('#feed-share-btn');
  if (shareFeedBtn && !(window.Android && window.Android.shareFeed)) {
    shareFeedBtn.hidden = true;
  }
  if (window.matchMedia('(max-width: 900px)').matches) {
    $('#app').classList.add('list-open');
  }
  if (!$('#app').dataset.bound) {
    bindAppEvents();
    $('#app').dataset.bound = '1';
  }

  startRelay();
  presenceStart();
  flushOutbox().catch(() => {});
  setInterval(() => { flushOutbox().catch(() => {}); }, 8000);
  initPush().catch(() => {});
  startNativeWatch();
  registerPushNow(true).catch(() => {});
  peerWatchdog();
  startPeer();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data && event.data.type === 'open-chat') openChatFromLink(event.data.from);
    });
  }

  // Adres çubuğundan me= parametresini kaldır (ad zaten kaydedildi).
  try {
    const params = new URLSearchParams(location.search);
    if (params.get('me')) {
      params.delete('me');
      const rest = params.toString();
      history.replaceState({}, '', location.pathname + (rest ? '?' + rest : ''));
    }
  } catch (error) { /* yok */ }

  // Paylaş menüsünden gelen link: sosyal akışa ekle.
  let sharedLink = feedLinkFromUrl();
  try {
    const pendingFeed = sessionStorage.getItem('kanka.pendingFeed');
    if (!sharedLink && pendingFeed) sharedLink = pendingFeed;
    sessionStorage.removeItem('kanka.pendingFeed');
  } catch (error) { /* yok */ }
  if (sharedLink) openFeedFromLink(sharedLink);
  consumePendingFeed();

  // Bildirim veya bağlantı ile gelindiyse doğrudan o sohbeti aç.
  let linkedChat = chatFromUrl();
  try {
    const pending = sessionStorage.getItem('kanka.pendingChat');
    if (!linkedChat && pending) linkedChat = pending;
    sessionStorage.removeItem('kanka.pendingChat');
  } catch (error) { /* yok */ }
  if (linkedChat) {
    history.replaceState({}, '', location.pathname);
    openChatFromLink(linkedChat);
  }
  checkWebUpdate();
  // Eski sürüm açık kalan sekme/uygulamalar yeni sürüme geçsin.
  // Böylece gereksiz 10 sn'lik çevrimiçilik yoklaması da durur.
  setInterval(checkWebUpdate, 10 * 60 * 1000);
}

initLogin();
