# PRD — Website Villa Krisna Agung

| | |
|---|---|
| **Versi** | 0.2 (draft) — dirancang ulang berbasis pertanyaan pengunjung + design system |
| **Tanggal** | 12 Oktober 2026 |
| **Pemilik** | Weedanta |
| **Status** | Draft — menunggu jawaban Open Questions (§15) |
| **Referensi** | [balinorthproperty.com](https://balinorthproperty.com/) |
| **Stack** | Next.js 16 (App Router) · Supabase (Postgres, Auth, Storage) · Tailwind CSS v4 · shadcn/ui |

> **Perubahan dari v0.1:** PRD sekarang disusun dari *pertanyaan yang benar-benar ditanyakan calon pembeli/penyewa*. Setiap fitur harus menjawab minimal satu pertanyaan di §5. Ditambah design system lengkap (warna, font, komponen) dengan arah **elegan, hangat, modern tropis Bali** (§10).

---

## 1. Ringkasan

Website Villa Krisna Agung punya satu tugas: **menjawab pertanyaan calon pembeli/penyewa sebelum mereka harus bertanya**, lalu mengubah orang yang sudah yakin menjadi inquiry atau jadwal survei.

Referensi (balinorthproperty.com) sudah bagus menampilkan *spesifikasi* (harga, kamar, luas). Tapi pertanyaan terpenting pembeli villa di Bali tidak terjawab di halamannya:
- "Apakah saya (WNA) boleh membeli ini? Freehold atau leasehold, sisa berapa tahun?"
- "Sertifikat dan izinnya lengkap?"
- "Berapa jauh ke pantai / bandara?"
- "Berapa total biaya, bukan hanya harga?"
- "Kalau disewakan, menghasilkan berapa?"
- "Bagaimana prosesnya, dan bisa survei kapan?"

Karena tidak terjawab, semua pertanyaan itu pindah ke WhatsApp: admin menjawab hal yang sama berulang kali dan calon pembeli yang ragu pergi diam-diam. Website ini dirancang untuk menutup celah tersebut.

---

## 2. Problem Statement

Calon pembeli dan penyewa villa di Bali (mayoritas WNA dari Eropa/Australia, plus pembeli domestik) **tidak bisa mengambil keputusan hanya dari foto dan harga**. Mereka butuh kepastian soal kepemilikan, legalitas, lokasi, total biaya, potensi sewa, dan proses. Saat jawaban itu tidak tersedia, terjadi dua hal:
- Mereka menghubungi via WhatsApp dengan pertanyaan dasar yang sama, sehingga beban admin tinggi dan respons lambat.
- Mereka meninggalkan situs tanpa jejak, sehingga leads hilang.

Bagi Villa Krisna Agung, artinya waktu tim habis untuk menjawab FAQ, bukan untuk closing, dan kredibilitas di mata investor asing kalah dibanding agen yang lebih transparan.

---

## 3. Goals

| # | Goal | Jenis | Ukuran keberhasilan |
|---|------|-------|---------------------|
| G1 | Pengunjung mendapat jawaban tanpa harus bertanya | User | ≥ 80% dari 12 pertanyaan inti (§5) terjawab di halaman detail setiap properti published (diaudit lewat "kelengkapan listing" di admin) |
| G2 | Inquiry yang masuk lebih "matang" | Bisnis | ≥ 50% inquiry berisi niat jelas (jadwal viewing / nego / tanya dokumen), bukan sekadar "info harga?" — diukur dari field `intent` |
| G3 | Menjadi sumber leads utama | Bisnis | ≥ 30 inquiry valid (form + WhatsApp) per bulan, 3 bulan setelah launch |
| G4 | Admin bisa mengelola sendiri | Operasional | Menambah 1 listing lengkap (10 foto + legal + jarak) ≤ 15 menit tanpa developer |
| G5 | Cepat dan nyaman di HP | Teknis | Lighthouse mobile Performance ≥ 90, LCP < 2,5 dtk di 4G |

---

## 4. Non-Goals (v1)

| Non-goal | Alasan |
|---|---|
| Booking & pembayaran online (kalender, payment gateway) | Transaksi properti berbasis negosiasi dan notaris. Fokus v1 adalah membangun keyakinan dan memicu kontak. Lihat P2. |
| Akun/login pengunjung | Menambah friksi; tidak menjawab pertanyaan apa pun. Favorit cukup via localStorage (P1). |
| Kalkulator ROI otomatis yang "menjanjikan" angka | Risiko legal/klaim menyesatkan. v1 hanya menampilkan **estimasi dari admin + disclaimer**. |
| Chatbot AI | Tanpa data FAQ yang matang, chatbot justru memberi jawaban salah tentang hukum properti. FAQ terstruktur dulu, chatbot dipertimbangkan di P2. |
| Peta katalog interaktif (half-map) | Biaya dan kompleksitas; per properti cukup peta area + daftar jarak. |

---

## 5. Pertanyaan Pengunjung → Di mana Website Menjawabnya

Bagian ini adalah **inti PRD**. Setiap fitur di §9 ditelusuri balik ke tabel ini.

| # | Pertanyaan pengunjung | Siapa yang bertanya | Dijawab oleh (fitur) | Prioritas |
|---|---|---|---|---|
| Q1 | "Ada villa yang cocok dengan budget, lokasi, dan kebutuhan saya?" | Semua | Katalog + filter (budget, area, kamar, jual/sewa) + quick search di hero | P0 |
| Q2 | "Berapa harganya dalam mata uang saya? Bisa nego?" | WNA | Harga IDR + perkiraan EUR/USD/AUD, label *Negotiable* | P0 |
| Q3 | "Freehold atau leasehold? Apakah WNA boleh memiliki? Sisa lease berapa tahun, bisa diperpanjang?" | WNA | Blok **Kepemilikan** di detail + tooltip penjelasan + halaman *Foreign Ownership Guide* | P0 |
| Q4 | "Legalitasnya aman? Sertifikat apa, ada izin bangunan (PBG), zonasinya apa?" | Investor | Blok **Legal Checklist** per properti (✓ tersedia / ⏳ proses / — tidak berlaku) | P0 |
| Q5 | "Berapa jauh ke pantai, bandara, pusat kota, rumah sakit, minimarket?" | Semua | Blok **Lokasi & Jarak** (daftar tempat + menit berkendara) + peta area | P0 |
| Q6 | "Kondisinya seperti apa sebenarnya? Furnished? Tahun bangun? Ada video?" | Semua | Galeri (foto asli, tanggal foto), video/virtual tour, tahun bangun, status furnished | P0 (video P1) |
| Q7 | "Berapa total biaya selain harga? (pajak, notaris, biaya perpanjangan)" | WNA & investor | Blok **Estimasi Biaya Tambahan** (persentase umum + disclaimer) + halaman panduan | P0 |
| Q8 | "Kalau saya sewakan, potensi pendapatannya berapa?" | Investor | Blok **Potensi Sewa** (opsional per properti: estimasi tarif/malam, okupansi, sumber data + disclaimer) | P1 |
| Q9 | "Untuk sewa: tersedia mulai kapan, minimal berapa lama, sudah termasuk apa saja?" | Penyewa | Field *Available from*, *Minimum stay*, daftar *Included* (listrik, kebersihan, kolam, internet) | P0 |
| Q10 | "Bagaimana proses membelinya, berapa lama, apa yang harus saya siapkan?" | WNA | Halaman **How to Buy**: 5–6 langkah bertimeline + dokumen yang perlu disiapkan | P0 |
| Q11 | "Bisa survei? Kalau saya di luar negeri, bisa video call?" | Semua | Form **Schedule a Viewing** (tanggal preferensi, onsite / video call) di setiap detail | P0 |
| Q12 | "Siapa kalian, bisa dipercaya?" | Semua | About (cerita, tim berwajah, legalitas usaha/NIB, tahun berdiri), testimoni, "Our Promise" | P0 (testimoni P1) |
| Q13 | "Kalau saya chat, berapa lama dibalas?" | Semua | Janji waktu respons tertulis di tombol WA & form ("Biasanya membalas < 2 jam, 08.00–20.00 WITA") | P0 |
| Q14 | Pertanyaan umum lain (visa, pajak tahunan, pengelolaan villa saat pemilik di luar negeri) | WNA | Halaman **FAQ** terstruktur per kategori + FAQ ringkas di detail properti | P0 |

**Prinsip turunan:**
1. **Jawab di tempat pertanyaan muncul.** Pertanyaan legal ditempel di dekat harga, bukan disembunyikan di halaman lain.
2. **Jujur soal ketidakpastian.** Bila data belum ada, tampilkan "Ask us" dengan tombol yang langsung mengisi pertanyaan itu, bukan menyembunyikan bloknya.
3. **Setiap jawaban berujung aksi.** Setiap blok penting punya CTA kontekstual (mis. "Minta salinan sertifikat", "Jadwalkan survei").

---

## 6. Persona

| Persona | Konteks | Pertanyaan dominan | Saluran favorit |
|---|---|---|---|
| **Investor asing** (Eropa/Australia, 35–60 th) | Riset jauh-jauh hari, membandingkan banyak listing, sering dari laptop | Q3, Q4, Q7, Q8, Q10 | Email/form, video call |
| **Calon pemilik rumah kedua / pensiunan asing** | Mencari gaya hidup, peduli lingkungan & akses | Q5, Q6, Q11, Q14 | WhatsApp, viewing langsung |
| **Penyewa jangka panjang** (digital nomad, ekspat) | Butuh cepat, dari HP | Q1, Q9, Q13 | WhatsApp |
| **Pembeli domestik** | Paham legal lokal, fokus harga & lokasi | Q1, Q2, Q5 | WhatsApp |
| **Admin Villa Krisna Agung** | Tidak teknis, sering dari HP | Ingin tahu inquiry mana yang paling serius | Dashboard + notifikasi email |

---

## 7. Sitemap & Halaman

```
/                         Home
/properties               Katalog (filter + sort + pagination)
/properties/[slug]        Detail properti  ← halaman terpenting
/how-to-buy               Proses membeli & kepemilikan WNA (Q3, Q7, Q10)
/faq                      FAQ per kategori (Q14)
/about                    Tentang kami, tim, legalitas usaha (Q12)
/contact                  Kontak + form + jam layanan (Q13)
/blog, /blog/[slug]       Artikel (P1)
/privacy, /terms          Legal

/admin/login
/admin                    Ringkasan: inquiry baru, listing belum lengkap
/admin/properties         CRUD properti + skor kelengkapan
/admin/inquiries          Inbox inquiry (berdasarkan intent & status)
/admin/faqs               Kelola FAQ
/admin/settings           Kontak, jam layanan, kurs, teks hero
```

### Alur Home (pertanyaan → jawaban)

| Urutan | Section | Menjawab |
|---|---|---|
| 1 | **Hero** full-bleed foto villa saat golden hour, headline singkat, quick search (Beli/Sewa · Area · Budget) | Q1 |
| 2 | **Trust strip**: "Freehold & leasehold terverifikasi · Legal checklist setiap listing · Balas < 2 jam" | Q4, Q12, Q13 |
| 3 | **Featured villas** (6 kartu) | Q1, Q2 |
| 4 | **Explore by area** (Lovina, Seririt, Singaraja, …): foto area, jarak ke pantai/bandara | Q5 |
| 5 | **Buying in Bali, made clear**: 4 langkah ringkas + CTA ke /how-to-buy | Q3, Q10 |
| 6 | **About snippet** dengan foto tim nyata | Q12 |
| 7 | **Testimoni** (P1) | Q12 |
| 8 | **FAQ teratas** (5 pertanyaan, accordion) | Q14 |
| 9 | **CTA penutup**: "Jadwalkan survei — langsung atau via video call" | Q11 |
| 10 | Footer: kontak, jam layanan, alamat, NIB, sosial media | Q12, Q13 |

### Anatomi halaman Detail Properti (urutan = urutan pertanyaan pembeli)

```
┌──────────────────────────────────────────────────────────────────┐
│ Galeri (1 besar + 4 kecil, "Lihat 24 foto", video)          Q6   │
├──────────────────────────────────────────┬───────────────────────┤
│ Judul · Area · badge (For Sale/Freehold)  │ ┌ Sticky card ──────┐ │
│ Ringkasan angka: kamar, KM, bangunan,     │ │ Harga IDR + €/$  Q2│ │
│ tanah, tahun bangun                  Q1   │ │ Negotiable         │ │
│                                           │ │ [Jadwalkan survei] │ │
│ ▸ Kepemilikan (Freehold/Leasehold,        │ │ [WhatsApp]         │ │
│   sisa tahun, opsi perpanjang, WNA?)  Q3  │ │ "Balas < 2 jam" Q13│ │
│ ▸ Legal checklist (SHM/HGB, PBG,          │ └────────────────────┘ │
│   zonasi, pajak)                      Q4  │                       │
│ ▸ Deskripsi & fasilitas                   │                       │
│ ▸ Lokasi & jarak + peta area          Q5  │                       │
│ ▸ Estimasi biaya tambahan             Q7  │                       │
│ ▸ Potensi sewa (P1)                   Q8  │                       │
│ ▸ Info sewa (bila disewakan)          Q9  │                       │
│ ▸ FAQ properti ini                    Q14 │                       │
├──────────────────────────────────────────┴───────────────────────┤
│ Form "Tanya / Jadwalkan survei" dengan chip pertanyaan cepat Q11 │
│ Villa serupa (3)                                                  │
└──────────────────────────────────────────────────────────────────┘
Mobile: sticky card menjadi bar bawah (harga + "Survei" + ikon WA).
```

---

## 8. User Stories

### Pengunjung (diurutkan dari prioritas tertinggi)
1. Sebagai **investor asing**, saya ingin melihat status kepemilikan, sisa masa lease, dan apakah WNA boleh membeli di dekat harga, supaya saya tidak membuang waktu pada properti yang tidak bisa saya miliki.
2. Sebagai **investor asing**, saya ingin melihat dokumen legal apa saja yang sudah tersedia untuk sebuah properti, supaya saya yakin tidak membeli properti bermasalah.
3. Sebagai **pembeli**, saya ingin memfilter berdasarkan jual/sewa, area, budget (dalam mata uang saya), dan jumlah kamar, supaya hanya melihat yang relevan.
4. Sebagai **pembeli**, saya ingin melihat jarak properti ke pantai, bandara, dan fasilitas penting, supaya bisa menilai lokasi tanpa membuka Google Maps.
5. Sebagai **pembeli asing**, saya ingin melihat perkiraan total biaya (pajak, notaris, dll.), supaya budget saya realistis.
6. Sebagai **pembeli di luar negeri**, saya ingin menjadwalkan survei langsung atau via video call dengan memilih tanggal, supaya bisa melihat properti tanpa banyak bolak-balik chat.
7. Sebagai **pengunjung yang masih ragu**, saya ingin menekan pertanyaan cepat ("Apakah harga bisa nego?", "Minta salinan sertifikat") yang otomatis terisi di WhatsApp/form, supaya bertanya terasa mudah.
8. Sebagai **WNA pertama kali membeli di Indonesia**, saya ingin membaca panduan langkah demi langkah proses pembelian, supaya saya tahu apa yang akan terjadi dan apa yang perlu disiapkan.
9. Sebagai **penyewa jangka panjang**, saya ingin tahu kapan villa tersedia, minimal masa sewa, dan apa saja yang sudah termasuk, supaya bisa langsung memutuskan.
10. Sebagai **pengunjung baru**, saya ingin melihat siapa tim di balik perusahaan dan legalitas usahanya, supaya saya percaya untuk menghubungi.
11. Sebagai **pengunjung**, saya ingin membagikan link properti dengan preview gambar yang menarik, supaya bisa didiskusikan dengan pasangan/partner.
12. *(Edge)* Sebagai pengunjung, ketika filter tidak menghasilkan apa pun, saya ingin melihat saran (perlebar budget / area terdekat) dan tombol reset, supaya tidak buntu.
13. *(Edge)* Sebagai pengunjung yang membuka properti yang sudah terjual, saya ingin melihat label **Sold** dan villa serupa, supaya kunjungan saya tidak sia-sia.
14. *(Edge)* Sebagai pengunjung, ketika data legal/jarak belum diisi admin, saya ingin melihat tombol "Tanyakan ke kami", bukan blok kosong, supaya saya tetap bisa mendapat jawabannya.

### Admin
15. Sebagai **admin**, saya ingin melihat **skor kelengkapan** setiap listing (legal, jarak, foto, biaya), supaya saya tahu pertanyaan mana yang belum terjawab di halaman.
16. Sebagai **admin**, saya ingin inquiry dikelompokkan berdasarkan niat (viewing, nego, dokumen, info umum) dan menampilkan budget serta timeline pembeli, supaya saya memprioritaskan yang paling serius.
17. Sebagai **admin**, saya ingin menambah/mengedit properti beserta foto (upload massal, drag & drop urutan) dari HP, supaya listing cepat tayang.
18. Sebagai **admin**, saya ingin mengelola FAQ dan menandai FAQ mana yang tampil di Home, supaya pertanyaan berulang di WhatsApp berkurang.
19. Sebagai **admin**, saya ingin menerima email saat ada inquiry baru, berisi properti yang dimaksud dan niatnya, supaya bisa membalas dalam janji waktu respons.
20. Sebagai **admin**, saya ingin mengubah kurs, jam layanan, nomor WhatsApp, dan teks hero tanpa developer.

---

## 9. Requirements

### P0 — Must-Have

**P0-1 Katalog & pencarian (Q1, Q2)**
- [ ] Quick search di hero: Beli/Sewa · Area · Budget → mengarah ke `/properties` dengan query terisi.
- [ ] Filter: jual/sewa/leasehold, tipe (villa/tanah/rumah), area, rentang harga, minimal kamar, freehold/leasehold.
- [ ] Sort: terbaru, harga ↑, harga ↓, luas tanah terbesar.
- [ ] State filter di URL (`?listing=sale&area=lovina&max=5000000000`) agar bisa dibagikan.
- [ ] Pagination 12 item; teks "1–12 dari 48 villa".
- [ ] Kartu menampilkan: foto cover, badge (For Sale/For Rent + Freehold/Leasehold), judul, area, kamar · KM · luas tanah, harga IDR + perkiraan mata uang terpilih.
- [ ] Empty state: saran pelebaran filter + tombol "Reset".
- [ ] Hanya status `published` dan `sold` yang tampil publik; `draft`/`archived` mengembalikan 404 lewat URL langsung.

**P0-2 Mata uang (Q2)**
- [ ] Switcher mata uang di navbar (IDR, EUR, USD, AUD); pilihan disimpan di cookie.
- [ ] Harga sumber selalu IDR; konversi memakai kurs di `site_settings`, ditampilkan sebagai "≈ €325,000".
- [ ] Tooltip "Perkiraan berdasarkan kurs {tanggal}".
- [ ] `price_idr` kosong → "Price on request" + CTA tanya harga.

**P0-3 Detail properti: blok jawaban (Q3–Q7, Q9, Q14)**
- [ ] **Galeri**: 1 foto besar + 4 thumbnail; lightbox fullscreen, swipe di mobile, counter "3 / 24".
- [ ] **Kepemilikan**: jenis (Freehold SHM / Leasehold / HGB), sisa tahun lease, opsi perpanjangan, label "Eligible for foreigners via …" (teks dari admin) + link ke /how-to-buy.
- [ ] **Legal checklist**: daftar dokumen dengan status `available` / `in_progress` / `not_applicable` / `unknown`; dokumen `unknown` disembunyikan dan diganti CTA "Tanyakan dokumen".
- [ ] **Lokasi & jarak**: minimal 4 titik (pantai, bandara, pusat kota, RS/klinik) dengan menit berkendara; peta embed tingkat area (koordinat persis opsional).
- [ ] **Estimasi biaya tambahan**: daftar item (mis. BPHTB, notaris, due diligence) dengan persentase/rentang + disclaimer "Estimasi, bukan nasihat hukum/pajak".
- [ ] **Info sewa** (bila `listing_type = rent`): available from, minimum stay, harga per bulan/tahun, daftar *included*.
- [ ] **FAQ properti** (0–5 Q&A dari admin), accordion.
- [ ] Blok yang datanya kosong **tidak dirender kosong**: tampil sebagai baris "Belum tercantum — Tanyakan ke kami" yang membuka form dengan pertanyaan terisi.
- [ ] Sticky price card di desktop; bottom bar di mobile (harga + "Jadwalkan survei" + ikon WhatsApp).
- [ ] "Villa serupa" (area/tipe sama, maks 3).

**P0-4 Inquiry & jadwal survei (Q11, Q13)**
- [ ] Satu form dengan pilihan niat (`intent`): *Jadwalkan survei* · *Tanya dokumen/legal* · *Nego harga* · *Pertanyaan umum*.
- [ ] Chip pertanyaan cepat yang mengisi pesan otomatis (mis. "Is the price negotiable?", "Can I see the certificate?").
- [ ] Jika intent = survei: pilih tanggal preferensi (date picker, tidak boleh tanggal lampau) + mode (*onsite* / *video call*) + zona waktu pengunjung terdeteksi otomatis.
- [ ] Field opsional yang membantu admin memprioritaskan: budget, rencana waktu beli (< 3 bln / 3–6 bln / > 6 bln), negara.
- [ ] Field wajib: nama, email, pesan, persetujuan privacy. WhatsApp/telepon opsional dengan kode negara.
- [ ] Validasi zod di client & server; anti-spam (honeypot + Cloudflare Turnstile + rate limit 5/IP/jam).
- [ ] Sukses: pesan konfirmasi menyebut janji waktu respons; email notifikasi ke admin ≤ 1 menit; (P1) email konfirmasi ke pengunjung.
- [ ] Gagal: pesan error, isi form tetap ada.
- [ ] Tombol WhatsApp: pesan terisi otomatis `Hi, I'm interested in {judul} – {url}`; teks janji respons di dekat tombol.

**P0-5 Halaman konten yang menjawab (Q3, Q7, Q10, Q12, Q14)**
- [ ] `/how-to-buy`: langkah bertimeline (konsultasi → pilih properti → due diligence → penawaran & DP → akta notaris → serah terima), estimasi durasi per langkah, dokumen yang disiapkan pembeli, penjelasan freehold vs leasehold vs struktur untuk WNA (teks diverifikasi notaris/konsultan — lihat §15).
- [ ] `/faq`: kategori (Kepemilikan & Legal, Biaya & Pajak, Proses, Sewa, Setelah Membeli); bisa dicari; tiap item punya anchor link.
- [ ] `/about`: cerita, foto & nama tim, tahun berdiri, legalitas usaha (NIB), area layanan, "Our Promise" (3 komitmen).
- [ ] `/contact`: WhatsApp, email, alamat, jam layanan (WITA + konversi ke zona waktu pengunjung), form.

**P0-6 Dashboard admin**
- [ ] Login Supabase Auth email + password; tanpa signup publik.
- [ ] `/admin/*` dilindungi di `proxy.ts` + verifikasi ulang di server (Server Component/Action).
- [ ] Form properti dalam beberapa tab: *Dasar* · *Harga* · *Kepemilikan & Legal* · *Lokasi & Jarak* · *Biaya* · *Sewa* · *FAQ* · *Foto* · *SEO*.
- [ ] **Skor kelengkapan** (0–100%) per listing berdasarkan blok jawaban yang terisi; listing < 70% diberi peringatan saat publish (tidak memblokir).
- [ ] Upload foto massal (maks 30, ≤ 8 MB, JPG/PNG/WebP, dikompres sebelum upload), drag & drop urutan, pilih cover, alt text.
- [ ] Status: draft / published / sold / archived; toggle featured; slug otomatis & unik.
- [ ] Inbox inquiry: filter intent & status (New → Contacted → Viewing scheduled → Negotiating → Closed / Lost), tampil budget & timeline, tombol "Balas via WhatsApp" yang membuka chat ke nomor pengunjung.
- [ ] CRUD FAQ (kategori, urutan, tampil di Home).
- [ ] Perubahan tampil di publik segera (`updateTag` di Server Action).

**P0-7 SEO**
- [ ] `generateMetadata` per halaman; Open Graph image = cover properti.
- [ ] `sitemap.xml` & `robots.txt` dinamis.
- [ ] JSON-LD: `RealEstateAgent` (layout), `Residence` + `Offer` (detail), `FAQPage` (/faq dan FAQ properti), `HowTo` (/how-to-buy).
- [ ] Konten pertanyaan-jawaban ditulis dalam teks HTML (bukan gambar), supaya bisa muncul sebagai jawaban di Google.

**P0-8 Kualitas**
- [ ] Lighthouse mobile: Performance ≥ 90, Accessibility ≥ 95, SEO ≥ 95.
- [ ] `next/image` untuk semua foto; hero di-preload, sisanya lazy-load.
- [ ] Kontras WCAG AA (lihat §10.2); fokus keyboard terlihat; lightbox dan dialog bisa ditutup dengan Esc.
- [ ] RLS aktif di semua tabel (§12).

### P1 — Fast Follow

| ID | Requirement | Acceptance criteria singkat | Menjawab |
|---|---|---|---|
| P1-1 | **Bahasa Indonesia** (v1 = English) | Route `/id/...`, `hreflang`, konten properti & FAQ punya terjemahan | Pembeli domestik |
| P1-2 | **Potensi sewa** | Estimasi tarif/malam, okupansi, pendapatan kotor/tahun; wajib sumber & disclaimer | Q8 |
| P1-3 | **Video / virtual tour** | URL YouTube/Matterport di-embed di galeri | Q6 |
| P1-4 | **Testimoni** | Nama, negara, foto opsional, properti terkait | Q12 |
| P1-5 | **Blog / panduan area** | CRUD artikel (Tiptap), kategori, cover | Q5, Q14 + SEO |
| P1-6 | **Favorit & bandingkan** | Simpan di localStorage, bandingkan maks 3 properti berdampingan (harga, legal, jarak) | Q1 |
| P1-7 | **Email konfirmasi ke pengunjung** | Ringkasan inquiry + langkah selanjutnya + link /how-to-buy | Q10, Q13 |
| P1-8 | **Analytics** | Event `search`, `property_view`, `answer_block_open`, `ask_chip_click`, `whatsapp_click`, `inquiry_submit` (per intent) | Mengukur G1–G3 |

### P2 — Future Considerations (dirancang agar mudah ditambah)
- **Booking sewa harian + pembayaran** (Midtrans/Xendit): `listing_type` sudah memisahkan sewa, jadi tabel `bookings` dapat ditambah.
- **Asisten tanya-jawab (AI)** yang hanya menjawab dari tabel `faqs` + data properti: struktur FAQ terpisah sejak v1.
- **Peta katalog interaktif**: `lat`/`lng` disimpan sejak v1.
- **Multi-admin & peran**: `profiles.role` sejak v1.
- **Data room per properti** (unduh dokumen setelah verifikasi email).

---

## 10. Design System — "Warm Modern Tropical"

### 10.1 Arah visual
Terinspirasi villa Bali modern masa kini: **batu kapur (limestone) dan paras, kayu jati, terrakota, rotan, terrazzo, dan cahaya matahari sore**. Kesan yang dituju **tenang, hangat, mahal tapi tidak dingin**.

| Ya | Hindari |
|---|---|
| Ruang kosong lega, foto besar yang "bernapas" | Kartu padat, banyak border, banyak warna |
| Warna netral hangat (krem, pasir, kayu) | Putih murni `#FFFFFF` dan hitam murni `#000` |
| Serif elegan untuk headline, sans-serif bersih untuk informasi | Lebih dari 2 keluarga font, judul berhuruf tebal semua |
| Bentuk **lengkung (arch)** sebagai motif khas, terinspirasi gapura & jendela villa | Ikon kartun, gradien neon, glassmorphism |
| Animasi lambat dan halus (fade + naik 8px) | Animasi memantul, parallax berlebihan |
| Foto bernuansa hangat (golden hour, sedikit warm grade) | Foto biru-dingin, HDR berlebihan, foto stok generik |

### 10.2 Palet warna

| Token | Nama | Hex | Peran | Kontras |
|---|---|---|---|---|
| `--background` | **Limestone** | `#F7F2EA` | Latar utama halaman | — |
| `--card` | **Shell** | `#FCF9F4` | Kartu, form, sticky price card | — |
| `--secondary` / `--muted` | **Sand** | `#EFE6D8` | Section selang-seling, chip, input | — |
| `--border` | **Rattan** | `#E2D5C3` | Garis halus, divider, border input | — |
| `--foreground` | **Espresso** | `#2B2118` | Teks utama, headline | ±14 : 1 di Limestone ✅ |
| `--muted-foreground` | **Driftwood** | `#6E6052` | Teks sekunder, label, caption | ±5,5 : 1 ✅ |
| `--primary` | **Teak** | `#7A4E2D` | Tombol utama, link, harga | ±6,5 : 1 (teks Shell di atas Teak) ✅ |
| `--accent` | **Terracotta** | `#C0704D` | Aksen dekoratif: ikon, garis, badge besar | ±3,3 : 1, **hanya** untuk ikon/teks ≥ 24px |
| `--brass` | **Brass** | `#B08D57` | Angka dekoratif, ornamen tipis, fokus ring | Dekoratif saja |
| `--success` | **Palm** | `#55664A` | Status tersedia, ✓ legal checklist | ±5,5 : 1 ✅ |
| `--warning` | **Turmeric** | `#B7791F` | Status "dalam proses" (dipakai bersama ikon) | Ikon + label teks gelap |
| `--destructive` | **Chili** | `#A63D2A` | Error form, Sold | 5,7 : 1 ✅ |
| `--surface-dark` | **Lava Stone** | `#1F1A15` | Footer, section CTA gelap, overlay hero | Teks Limestone ±15 : 1 ✅ |

**Proporsi pemakaian ±60 / 30 / 10:** 60% Limestone/Shell, 30% Sand + foto, 10% Teak/Terracotta. Terracotta jangan dipakai untuk teks body.

> Rasio kontras dihitung dengan rumus WCAG 2.x (Espresso 14,1 · Driftwood 5,5 · Teak 6,8 · Palm 5,6 · Chili 5,7 · Terracotta 3,3 · Limestone di atas Lava Stone 15,5). Tetap validasi ulang dengan axe/Lighthouse saat implementasi; bila ada yang gagal, gelapkan token teksnya, bukan perbesar ukurannya.

### 10.3 Tipografi

| Peran | Font | Alasan |
|---|---|---|
| **Display / Headline** | **Cormorant Garamond** (300, 400, 500 + italic) | Serif klasik yang tipis dan elegan, terasa "resort". Italic dipakai untuk kata penekanan dalam headline, mis. *"Your quiet place in* **North Bali**". |
| **Body / UI / Angka** | **Plus Jakarta Sans** (400, 500, 600) | Sans-serif modern yang hangat dan sangat terbaca di HP. Didesain oleh studio tipografi Indonesia (Tokotype), sentuhan lokal yang autentik. Angka tabular untuk harga. |

Keduanya gratis di Google Fonts dan dimuat via `next/font/google` (self-hosted, tanpa layout shift).

**Skala tipografi** (mobile → desktop, `clamp()`):

| Token | Font | Ukuran | Line-height | Tracking | Pemakaian |
|---|---|---|---|---|---|
| `display` | Cormorant 300 | 44 → 80px | 1.05 | -0.01em | Headline hero |
| `h1` | Cormorant 400 | 36 → 56px | 1.1 | -0.01em | Judul halaman, judul properti |
| `h2` | Cormorant 400 | 30 → 44px | 1.15 | 0 | Judul section |
| `h3` | Plus Jakarta 600 | 18 → 20px | 1.35 | 0 | Judul blok jawaban, judul kartu |
| `eyebrow` | Plus Jakarta 600 | 12px | 1.2 | 0.22em UPPERCASE | Label di atas judul ("FREEHOLD · LOVINA") |
| `body` | Plus Jakarta 400 | 16 → 17px | 1.7 | 0 | Paragraf (maks 68 karakter/baris) |
| `small` | Plus Jakarta 500 | 14px | 1.5 | 0 | Spesifikasi, caption |
| `price` | Plus Jakarta 600, `tabular-nums` | 24 → 32px | 1.2 | -0.01em | Harga |

Aturan: Cormorant **tidak pernah** di bawah 28px (terlalu tipis untuk dibaca); semua informasi (spesifikasi, form, tabel legal) memakai Plus Jakarta Sans.

### 10.4 Bentuk, ruang, dan tekstur
- **Radius:** UI (input, tombol, kartu) `--radius: 0.5rem`; **foto unggulan** memakai *arch*, yaitu sudut atas melengkung penuh (`border-radius: 999px 999px 0.5rem 0.5rem`). Dipakai hemat: hero sekunder, kartu area, foto tim.
- **Spasi:** basis 4px; jarak antar section 96px desktop / 64px mobile; container maks 1280px, gutter 20px mobile.
- **Garis:** 1px Rattan; divider dekoratif berupa garis tipis Brass 48px di bawah eyebrow.
- **Tekstur:** noise/grain sangat halus (opacity 3–4%) di section Sand untuk kesan kertas/batu alami; tanpa drop shadow berat. Shadow hanya `0 1px 2px rgb(43 33 24 / .06), 0 8px 24px rgb(43 33 24 / .06)` pada sticky card dan dialog.
- **Ikon:** lucide-react, stroke 1.5, warna Teak atau Driftwood.

### 10.5 Gaya komponen (override shadcn/ui)

| Komponen | Gaya |
|---|---|
| **Button primary** | Latar Teak, teks Shell, tinggi 48px, padding-x 28px, Plus Jakarta 600 14px, tracking 0.06em; hover lebih gelap `#653F23`; fokus ring Brass 2px offset 2px |
| **Button outline** | Border Espresso 1px, latar transparan; di atas foto: border & teks Limestone |
| **Button WhatsApp** | Tetap palet merek (Teak/Palm) dengan ikon WA, bukan hijau WhatsApp neon, supaya serasi |
| **Card properti** | Latar Shell, tanpa border; foto 4:5 (mobile) / 4:3 (desktop); zoom foto 1.03 saat hover selama 700ms; badge ditaruh di atas foto |
| **Badge** | Pill, latar Limestone/85 + blur halus di atas foto, teks Espresso 12px uppercase tracking 0.12em |
| **Input / Select** | Tinggi 48px, latar Shell, border Rattan, fokus border Teak |
| **Accordion (FAQ, blok jawaban)** | Pemisah garis Rattan, judul Plus Jakarta 600, ikon `+` yang berputar menjadi `×` |
| **Legal checklist** | Baris ikon: ✓ Palm (tersedia), ⏳ Turmeric (proses), — Driftwood (tidak berlaku), selalu ada label teks (bukan warna saja) |
| **Navbar** | Transparan di atas hero (teks Limestone) → berubah menjadi Limestone/90 + blur setelah scroll 80px |
| **Footer** | Lava Stone, teks Limestone/80, logo, jam layanan, NIB |

### 10.6 Motion
- Default: `duration 600ms`, `ease [0.22, 1, 0.36, 1]` (ease-out lembut); elemen masuk viewport fade + translateY 8px, stagger 80ms.
- Hero: foto Ken Burns sangat pelan (scale 1 → 1.05 dalam 20 dtk) atau video loop pendek tanpa suara.
- Semua animasi mati bila `prefers-reduced-motion: reduce`.

### 10.7 Fotografi
- Foto profesional, warm grade, golden hour dan detail material (kayu, batu, air kolam, kain).
- Setiap listing minimal: 1 eksterior hero, 1 kolam/view, ruang tamu, kamar utama, kamar mandi, dapur, 1 foto lingkungan/jalan akses (menjawab Q5 secara visual).
- Rasio: hero 16:9 (desktop) / 4:5 (mobile, crop terpisah), galeri 3:2.

### 10.8 Implementasi token (Tailwind v4 + shadcn)

```css
/* app/globals.css — cuplikan; nilai final boleh dikonversi ke oklch saat init shadcn */
:root {
  --background: #F7F2EA;   /* Limestone */
  --foreground: #2B2118;   /* Espresso  */
  --card: #FCF9F4;         /* Shell     */
  --card-foreground: #2B2118;
  --popover: #FCF9F4;
  --popover-foreground: #2B2118;
  --primary: #7A4E2D;      /* Teak      */
  --primary-foreground: #FCF9F4;
  --secondary: #EFE6D8;    /* Sand      */
  --secondary-foreground: #2B2118;
  --muted: #EFE6D8;
  --muted-foreground: #6E6052; /* Driftwood */
  --accent: #C0704D;       /* Terracotta — dekoratif */
  --accent-foreground: #FCF9F4;
  --destructive: #A63D2A;  /* Chili     */
  --border: #E2D5C3;       /* Rattan    */
  --input: #E2D5C3;
  --ring: #B08D57;         /* Brass     */
  --radius: 0.5rem;

  --brass: #B08D57;
  --success: #55664A;      /* Palm      */
  --warning: #B7791F;      /* Turmeric  */
  --surface-dark: #1F1A15; /* Lava Stone */
}

@theme inline {
  --font-display: var(--font-cormorant);
  --font-sans: var(--font-jakarta);
  --color-brass: var(--brass);
  --color-success: var(--success);
  --color-warning: var(--warning);
  --color-surface-dark: var(--surface-dark);
  /* + pemetaan --color-* standar shadcn */
}
```

```ts
// app/layout.tsx — pemuatan font
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"], weight: ["300", "400", "500"], style: ["normal", "italic"],
  variable: "--font-cormorant", display: "swap",
});
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"], weight: ["400", "500", "600"],
  variable: "--font-jakarta", display: "swap",
});
```

Dark mode **tidak** di v1. Section gelap (Lava Stone) dipakai sebagai ritme visual, bukan tema.

---

## 11. Arsitektur Teknis

```
┌──────────────────────────── Vercel ────────────────────────────┐
│ Next.js 16 (App Router, React 19)                              │
│  • Server Components → baca data publik Supabase (cached)      │
│  • Server Actions   → submit inquiry, CRUD admin               │
│  • proxy.ts         → refresh sesi Supabase, lindungi /admin   │
│  • Route handlers   → sitemap, OG image                        │
└───────────────┬────────────────────────────────────────────────┘
                │ @supabase/ssr
┌───────────────▼────────── Supabase ────────────────────────────┐
│ Postgres (+RLS) │ Auth (admin) │ Storage (property-images)     │
│ Database Webhook → Edge Function → email notifikasi (Resend)   │
└────────────────────────────────────────────────────────────────┘
```

**Catatan Next.js 16** (repo memakai `next@16.4.0`; baca `node_modules/next/dist/docs/` sebelum coding):
- `middleware.ts` → **`proxy.ts`** dengan `export function proxy()` (runtime Node.js).
- `params` / `searchParams` berupa **Promise**, jadi wajib di-`await`.
- `revalidateTag(tag, 'max')` butuh argumen kedua; untuk perubahan admin yang harus langsung terlihat, pakai **`updateTag(tag)`** di Server Action.
- Pertimbangkan `cacheComponents: true` + `'use cache'` untuk halaman publik; bagian yang bergantung pada `searchParams`/cookie (filter, mata uang) dibungkus `<Suspense>`.

| Kebutuhan | Pilihan |
|---|---|
| UI | shadcn/ui + Tailwind v4, lucide-react |
| Font | `next/font/google`: Cormorant Garamond, Plus Jakarta Sans |
| Form | react-hook-form + zod (schema dipakai bersama client/server) |
| Supabase | `@supabase/supabase-js` + `@supabase/ssr` |
| Galeri | shadcn Carousel (embla) + `yet-another-react-lightbox` |
| Date picker | shadcn Calendar + Popover |
| Drag & drop (admin) | `@dnd-kit/core` |
| Kompres gambar (admin) | `browser-image-compression` sebelum upload |
| Email | Resend |
| Anti-spam | Cloudflare Turnstile |
| Animasi | `motion` (hormati reduced motion) |
| Hosting | Vercel + Supabase Cloud region Singapore (`ap-southeast-1`) |

### Pemetaan komponen shadcn/ui

| Area | Komponen |
|---|---|
| Navbar & menu mobile | `NavigationMenu`, `Sheet`, `Button`, `Select` (mata uang) |
| Quick search & filter | `Select`, `Slider`, `ToggleGroup` (Beli/Sewa), `Checkbox`, `Sheet` (filter mobile), `Pagination` |
| Kartu properti | `Card`, `Badge`, `AspectRatio`, `Skeleton` |
| Detail: blok jawaban | `Accordion`, `Tooltip` (penjelasan freehold/leasehold), `Separator`, `HoverCard` |
| Galeri | `Carousel`, `Dialog` |
| Form inquiry / survei | `Form`, `Input`, `Textarea`, `RadioGroup` (intent), `Calendar` + `Popover`, `Checkbox`, `Sonner` |
| FAQ & How to Buy | `Accordion`, `Tabs` (kategori), `Input` (cari) |
| Admin | `Sidebar`, `DataTable` (TanStack), `Tabs` (form properti), `Progress` (skor kelengkapan), `Dialog`, `AlertDialog`, `Switch`, `DropdownMenu` |

---

## 12. Model Data (Supabase / Postgres)

```sql
create type property_type   as enum ('villa','land','house');
create type listing_type    as enum ('sale','rent','leasehold');
create type property_status as enum ('draft','published','sold','archived');
create type ownership_type  as enum ('freehold_shm','leasehold','hgb','hak_pakai');
create type inquiry_intent  as enum ('viewing','legal_docs','negotiate','general');
create type inquiry_status  as enum ('new','contacted','viewing_scheduled','negotiating','closed','lost','spam');

create table areas (                         -- Q5 explore by area
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, name text not null,
  description text, cover_path text,
  to_airport_minutes smallint, to_beach_minutes smallint,
  sort_order int default 0
);

create table properties (
  id                uuid primary key default gen_random_uuid(),
  slug              text unique not null,
  title             text not null,
  summary           text,
  description       text,
  property_type     property_type not null,
  listing_type      listing_type  not null,
  status            property_status not null default 'draft',
  is_featured       boolean not null default false,
  sort_order        int not null default 0,

  -- Q2 harga
  price_idr         bigint,                 -- null = Price on request
  price_period      text check (price_period in ('total','per_month','per_year')),
  is_negotiable     boolean default false,

  -- Q1/Q6 spesifikasi
  bedrooms smallint, bathrooms smallint,
  building_size_m2 numeric, land_size_m2 numeric,
  year_built smallint,
  furnishing text check (furnishing in ('furnished','semi','unfurnished')),
  amenities text[] default '{}',
  video_url text,

  -- Q3 kepemilikan
  ownership           ownership_type,
  lease_years_left    smallint,
  lease_extendable    boolean,
  foreign_eligibility text,                 -- penjelasan singkat dari admin

  -- Q4 legal: [{ "doc": "SHM", "status": "available", "note": "..." }, ...]
  --           status: available | in_progress | not_applicable | unknown
  legal_docs   jsonb not null default '[]',

  -- Q5 lokasi
  area_id    uuid references areas(id),
  address    text,
  lat double precision, lng double precision,
  show_exact_location boolean default false,
  -- [{ "place": "Lovina Beach", "kind": "beach", "minutes": 5 }, ...]
  nearby     jsonb not null default '[]',

  -- Q7 biaya tambahan: [{ "item": "Notary fee", "estimate": "1%" }, ...]
  extra_costs jsonb not null default '[]',

  -- Q8 potensi sewa (P1)
  rental_nightly_idr   bigint,
  rental_occupancy_pct smallint,
  rental_source_note   text,

  -- Q9 sewa
  available_from  date,
  minimum_stay    text,                     -- mis. '12 months'
  included        text[] default '{}',      -- ['electricity','cleaning','wifi','pool_service']

  seo_title text, seo_description text,
  published_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table property_images (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references properties(id) on delete cascade,
  storage_path text not null, alt text,
  sort_order int not null default 0, is_cover boolean default false,
  width int, height int, taken_at date      -- Q6 "foto diambil {bulan tahun}"
);

create table faqs (                          -- Q14 global + per properti
  id uuid primary key default gen_random_uuid(),
  property_id uuid references properties(id) on delete cascade, -- null = FAQ global
  category text not null,                  -- ownership_legal | costs_tax | process | rental | after_purchase
  question text not null, answer text not null,
  show_on_home boolean default false,
  sort_order int default 0,
  is_published boolean default true
);

create table inquiries (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references properties(id) on delete set null,
  intent inquiry_intent not null default 'general',
  name text not null, email text not null, phone text, country text,
  message text not null,
  budget_range text, purchase_timeline text,          -- '<3m' | '3-6m' | '>6m'
  preferred_date date, viewing_mode text check (viewing_mode in ('onsite','video')),
  visitor_timezone text,
  source text,                                        -- 'property_page' | 'contact_page' | 'ask_chip'
  status inquiry_status not null default 'new',
  consent boolean not null,
  created_at timestamptz default now()
);

create table site_settings (                 -- satu baris
  id int primary key default 1 check (id = 1),
  company_name text, tagline text, nib text, founded_year smallint,
  whatsapp text, email text, address text,
  service_hours text,                      -- '08:00–20:00 WITA'
  response_promise text,                   -- 'Usually replies within 2 hours'
  fx_rates jsonb,                          -- {"EUR": 0.0000575, "USD": ..., "AUD": ..., "updated_at": "2026-10-12"}
  socials jsonb, hero jsonb
);

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text, role text not null default 'admin'
);

create index on properties (status, listing_type, property_type);
create index on properties (price_idr);
create index on properties (area_id);
create index on inquiries (status, intent, created_at desc);
```

**Skor kelengkapan** (dihitung di aplikasi): foto ≥ 8 (20%), ownership terisi (15%), legal_docs ≥ 3 item non-`unknown` (20%), nearby ≥ 4 (15%), extra_costs ≥ 1 (10%), deskripsi ≥ 150 kata (10%), FAQ ≥ 2 atau info sewa lengkap (10%).

### Row Level Security

| Tabel | anon (publik) | admin (`is_admin()`) |
|---|---|---|
| `properties`, `property_images` | `SELECT` bila status `published`/`sold` | full CRUD |
| `areas`, `site_settings` | `SELECT` | full CRUD / `UPDATE` |
| `faqs` | `SELECT` bila `is_published` (dan properti induknya publik) | full CRUD |
| `inquiries` | **tidak ada akses**; insert hanya lewat Server Action setelah validasi, captcha, dan rate limit | `SELECT`, `UPDATE` |

`is_admin()` = `exists(select 1 from profiles where id = auth.uid() and role in ('admin','owner'))`. Storage bucket `property-images`: public read, tulis/hapus hanya admin. Kunci `service_role` tidak pernah dikirim ke client.

---

## 13. Success Metrics

| Tipe | Metrik | Target | Stretch | Cara ukur |
|---|---|---|---|---|
| Leading | Rata-rata skor kelengkapan listing published | ≥ 80% | ≥ 90% | Dashboard admin, mingguan |
| Leading | % sesi detail yang membuka ≥ 1 blok jawaban (legal/biaya/jarak) | 35% | 50% | Event `answer_block_open`, 30 hari |
| Leading | Conversion rate (inquiry + klik WA) per sesi | 2% | 4% | Analytics, 30 hari |
| Leading | % inquiry dengan intent `viewing`/`negotiate`/`legal_docs` | 50% | 65% | Tabel `inquiries`, bulanan |
| Leading | Median waktu respons admin | ≤ 2 jam (jam layanan) | ≤ 1 jam | `created_at` → status `contacted` |
| Lagging | Inquiry valid per bulan | 30 | 60 | Tabel `inquiries`, bulan ke-3 |
| Lagging | Pertanyaan dasar berulang di WhatsApp (estimasi admin) | turun 40% | turun 60% | Survei admin sebelum vs 2 bulan setelah launch |
| Lagging | Trafik organik + tampil di rich result FAQ | 500 sesi/bln | 1.500 | Search Console, bulan ke-3 |

---

## 14. Timeline & Fase (±6–7 minggu MVP, 1 developer)

| Fase | Durasi | Output |
|---|---|---|
| **0. Discovery & konten** | 1 minggu | Jawaban Open Questions, **daftar pertanyaan nyata dari chat WhatsApp 3 bulan terakhir** (untuk memvalidasi §5), teks How to Buy diverifikasi notaris, foto |
| **1. Design system & setup** | 1 minggu | Init shadcn + token §10, font, komponen dasar (Button, Card, Badge, Accordion), mockup Home & Detail, skema Supabase + RLS + seed |
| **2. Halaman publik** | 2 minggu | Home, Katalog + filter + mata uang, Detail dengan semua blok jawaban, How to Buy, FAQ, About, Contact |
| **3. Inquiry & admin** | 1,5 minggu | Form intent + jadwal survei + anti-spam + email; admin properti (tab + skor), foto, FAQ, inbox |
| **4. SEO, QA, launch** | 1 minggu | Metadata, JSON-LD (FAQPage, HowTo), Lighthouse, uji di HP, UAT dengan admin (target G4), deploy |
| **5. P1** | 2–3 minggu | Bahasa Indonesia, potensi sewa, video, testimoni, analytics event |

**Jalur kritis:** konten jawaban (legal, biaya, proses) dari klien/notaris. Tanpa itu, blok jawaban kosong dan tujuan utama (G1) gagal.

---

## 15. Open Questions

| # | Pertanyaan | Untuk | Blocking? |
|---|---|---|---|
| OQ1 | **Model bisnis:** agen dengan banyak listing (jual & sewa), atau villa milik sendiri yang disewakan harian? Kalau sewa harian, fokus bergeser ke booking (P2 naik jadi P0). | Klien | **Ya** |
| OQ2 | Apa 10–20 pertanyaan yang **paling sering** ditanyakan di WhatsApp/email saat ini? (validasi tabel §5) | Klien/admin | **Ya** |
| OQ3 | Siapa yang memverifikasi teks hukum (kepemilikan WNA, biaya, pajak)? Notaris/konsultan rekanan? | Klien/Legal | **Ya** sebelum launch |
| OQ4 | Logo & identitas merek sudah ada? Jika ada, palet §10.2 disesuaikan dengan warna logo. | Klien/Design | Ya untuk desain |
| OQ5 | Bahasa v1: setuju English dulu, Bahasa Indonesia di P1? | Klien | Ya |
| OQ6 | Dokumen legal boleh dibagikan (salinan) ke calon pembeli setelah inquiry? | Klien/Legal | Tidak |
| OQ7 | Janji waktu respons & jam layanan yang realistis untuk tim? | Klien | Tidak |
| OQ8 | Lokasi persis properti boleh ditampilkan atau hanya area? | Klien | Tidak |
| OQ9 | Domain, email bisnis, dan NIB tersedia? | Klien | Tidak |

---

## 16. Definition of Done (per fitur)

- [ ] Memenuhi acceptance criteria §9 dan bisa ditelusuri ke pertanyaan di §5
- [ ] Mengikuti token & gaya §10 (tidak ada warna/font di luar token)
- [ ] Responsif di 360px, 768px, 1280px; tidak ada scroll horizontal
- [ ] Kontras AA lolos (axe/Lighthouse), fokus keyboard terlihat
- [ ] `npm run build` lolos tanpa error TypeScript; tidak ada error console
- [ ] RLS diuji: anon tidak bisa membaca draft atau inquiry
- [ ] Direview di preview deployment Vercel
