# NovélArc — Web Novel Reader

UI novel reader yang bisa di-deploy ke Vercel. Scrape dari NovelFull.net.

## Fitur
- 🌑 Dark / Light mode
- 📖 Reader dengan pengaturan ukuran font
- 📚 Daftar chapter dengan paginasi
- ⚔ UI bergaya fantasy / dark academia
- 🔍 Cari novel via slug URL

## Deploy ke Vercel (3 langkah)

### 1. Install & test lokal
```bash
npm install
npm run dev
```
Buka http://localhost:3000

### 2. Push ke GitHub
```bash
git init
git add .
git commit -m "init novel reader"
git remote add origin https://github.com/USERNAME/novelreader.git
git push -u origin main
```

### 3. Deploy ke Vercel
1. Buka https://vercel.com
2. Sign in dengan GitHub
3. Klik **New Project** → Import repo novelreader
4. Klik **Deploy** — selesai! 🎉

## Cara Pakai
1. Buka web
2. Masukkan slug novel dari URL NovelFull, contoh:
   - `solo-leveling.html`
   - `martial-god-asura.html`
3. Atau klik salah satu novel populer
4. Klik chapter untuk mulai baca

## Struktur File
```
novelreader/
├── pages/
│   ├── index.js        ← Semua UI (homepage, detail, reader)
│   └── api/
│       └── scrape.js   ← Serverless API scraper
├── styles/
│   └── Home.module.css
├── package.json
└── next.config.js
```
