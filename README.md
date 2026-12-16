# S Figura Slim

Site: https://sfiguraslim.com

## Yapı
- `index.html`, `assets/app.js`, `assets/styles.css`: site (TR, EN, RU, KK).
- `data/products.json`: tüm ürün içerikleri, WhatsApp numarası ve telefon.
- `admin/`: yönetim paneli (ürün, içerik, görsel, QR, iletişim ayarları).
- `qr/`: matbaa için hazır QR dosyaları (SVG önerilir).

## Ürün QR kodları
QR adresleri sabittir: `https://sfiguraslim.com/urun.html?p=<slug>`
- Kapsül: `urun.html?p=capsules`
- Kolajen kahve: `urun.html?p=collagen-coffee`

İçerik panelden değiştiğinde QR'ı yeniden basmak gerekmez. Yeni ürün için panelin QR sekmesinden SVG indirilir.

## Yönetim paneli
`/admin/` adresine girin. GitHub token'ı yalnızca bu depo için, **Contents: Read and write** yetkisiyle oluşturulmalıdır. Token tarayıcıda saklanır, koda yazılmaz.
