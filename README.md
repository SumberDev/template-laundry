# Bilasku: Template Manajemen Laundry (SvelteKit + Three.js)

Template antarmuka laundry kiloan (landing page + halaman masuk + dasbor) berbasis **SvelteKit 2 / Svelte 5**, **Tailwind CSS v4**, dan **Three.js**.
Seluruhnya statis: tidak butuh server backend maupun database. Data di dalam template adalah **data contoh (dummy)** yang bisa Anda ganti dengan data dari API Anda sendiri.

Fitur utama:

- Landing page gaya katalog (indeks modul bernomor) dengan spesimen 3D mesin cuci yang ringan (dimuat setelah halaman siap, otomatis berhenti saat tidak terlihat).
- Halaman masuk, daftar, dan lupa kata sandi (tampilan saja).
- Dasbor: laporan pekanan tertulis dengan grafik beranotasi dan peta jam sibuk, lalu lima halaman manajemen: Pesanan Laundry, Layanan dan Tarif (dengan kalkulator), Pelanggan (saldo deposit), Antar Jemput (rute kurir harian), Kas dan Laporan. Ada juga halaman Pengaturan.
- Sidebar yang bisa diciutkan (desktop) dan menu laci (ponsel), tabel dengan pencarian/urutan/halaman, form di modal, notifikasi.
- Mode **terang / gelap / ikuti sistem**, tersimpan di browser tanpa kedipan saat halaman dibuka.
- Dua bahasa: **Indonesia** (bawaan) dan **Inggris**.
- Format Rupiah dan tanggal Indonesia.
- Font dan ikon tersimpan lokal (tanpa CDN), Content Security Policy ketat.

## Kebutuhan

- Node.js **20.19 atau lebih baru** (disarankan versi LTS terbaru) dan npm.

## Memulai

```bash
npm ci            # pasang dependency persis sesuai package-lock.json
npm run dev       # buka localhost:5173 di browser
```

Perintah lain:

| Perintah | Kegunaan |
| --- | --- |
| `npm run build` | Membuat situs statis siap unggah di folder `build/` |
| `npm run preview` | Mencoba hasil build secara lokal |
| `npm run check` | Pemeriksaan kode Svelte |

## Struktur singkat

```
src/app.css                 warna, font, radius (token desain)
src/lib/i18n/id.json        teks Bahasa Indonesia
src/lib/i18n/en.json        teks Bahasa Inggris
src/lib/components/         Button, Card, Badge, Stat, Input, Select, Modal, DataTable, dll.
src/lib/charts/             grafik garis, batang, donat (SVG)
src/lib/layout/             sidebar, navbar, breadcrumb, tombol tema & bahasa
src/lib/three/scenes/       adegan 3D (drum.js: mesin cuci) pada landing page
src/lib/landing/            potongan UI contoh di landing page
src/lib/data/laundry.js     data contoh laundry (layanan, nota, pelanggan, kurir, kas)
src/lib/data/dummy.js       data contoh
src/lib/config/nav.js       menu sidebar
src/routes/                 halaman (landing, auth, dashboard/…)
static/                     file statis (favicon, skrip tema)
```

## Kustomisasi

### Warna

Semua warna ada di `src/app.css`:

- `--color-primary-50 … 950` (koral, hue 25) dan `--color-accent-50 … 950` (hijau laguna, hue 175) di blok `@theme`: skala warna utama dan aksen (format `oklch`).
- Blok `:root` (mode terang) dan `.dark` (mode gelap): warna latar, permukaan, garis, teks, dan warna utama yang dipakai komponen.

Komponen memakai kelas seperti `bg-surface`, `text-fg`, `text-muted`, `bg-primary`, sehingga mengganti token cukup untuk mengubah seluruh tampilan, termasuk mode gelap.

### Font

Judul memakai Urbanist dan isi memakai Lexend, keduanya dari paket `@fontsource-variable/*` yang diimpor di `src/app.css`. Untuk mengganti, pasang font lain
(`npm i -E @fontsource-variable/nama-font`), ganti baris `@import`, lalu ubah `--font-sans` / `--font-display`.

### Bahasa & teks

Semua teks antarmuka ada di `src/lib/i18n/id.json` dan `en.json` (struktur kuncinya harus sama). Di komponen, teks dipanggil dengan
`t('kunci.bertitik')`. Bahasa bawaan diatur oleh `DEFAULT_LOCALE` di `src/lib/i18n/index.svelte.js`.

### Menu & halaman

- Tambah halaman dasbor: buat folder baru di `src/routes/dashboard/<nama>/` berisi `+page.svelte`.
- Tambahkan ke menu di `src/lib/config/nav.js`, lalu tambahkan teks menunya di kedua file bahasa.
- Untuk link internal gunakan `link('/dashboard/<nama>')` dari `$lib/utils/paths.js` agar tetap benar bila situs dipasang di sub-folder.

### Data

Data contoh dibuat oleh `src/lib/data/laundry.js` (generator acak berbenih, hasilnya selalu sama). Ganti dengan data dari API Anda (mis. di `+page.js` dengan `load`, atau di komponen dengan `fetch`).
Jika memanggil API di domain lain, tambahkan domain tersebut ke `connect-src` pada pengaturan `csp` di `svelte.config.js`.

### Visual 3D

Adegan 3D ada di `src/lib/three/scenes/drum.js` dan dipasang lewat komponen `ThreeCanvas`. Komponen ini memuat Three.js hanya setelah halaman siap,
membatasi resolusi, berhenti saat tidak terlihat, menghormati pengaturan "kurangi animasi", dan menampilkan gambar pengganti bila perangkat tidak mendukung WebGL.

## Build & deploy

```bash
npm run build
```

Isi folder `build/` bisa diunggah ke hosting statis apa pun (Nginx, Apache, Netlify, Vercel, Cloudflare Pages, GitHub Pages, dll.).

- Situs dipasang di **sub-folder** (mis. `domain-anda.com/aplikasi/`)? Build dengan `BASE_PATH=/aplikasi npm run build`.
- Setiap halaman sudah dibuat sebagai `nama-halaman/index.html`. Untuk alamat yang tidak dikenal, arahkan server ke `200.html`.

Contoh Nginx:

```nginx
location / {
    try_files $uri $uri/ /200.html;
}
```

## Catatan keamanan

Template ini menyertakan Content Security Policy (diatur di `svelte.config.js`, mode hash). Jika Anda menambahkan skrip, font, gambar, atau API dari domain lain,
tambahkan domain tersebut ke direktif yang sesuai. Jangan menyimpan kunci API rahasia di kode frontend.

`npm audit` saat ini melaporkan satu temuan "high" pada `@sveltejs/kit` 2.x yang **hanya berlaku untuk fitur eksperimental "remote functions"** di aplikasi yang berjalan di server.
Template ini 100% statis dan tidak memakai fitur tersebut. Bila Anda kelak menjalankan SvelteKit sebagai server, perbarui ke `@sveltejs/kit` 3.1.1 atau lebih baru (butuh Node.js 22.17+).

## Lisensi

Lihat `LICENSE.txt`. Singkatnya: boleh dipakai untuk proyek pribadi maupun proyek klien, **tidak boleh** dijual ulang atau dibagikan ulang sebagai template.

© SumberDev
