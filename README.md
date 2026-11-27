# DompetKeluarga — Anggaran Rumah Tangga

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/blue-tama/household-budget/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/blue-tama/household-budget/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

Situs anggaran rumah tangga untuk keluarga Indonesia: dashboard pemasukan dan
pengeluaran, daftar pengeluaran yang bisa ditambah/diubah/dihapus, anggaran
per kategori dengan progres, grafik belanja 6 bulan, tujuan tabungan, dan tips
hemat — semua angka dihitung otomatis dan selalu cocok.

## Cara menjalankan

Buka `app/index.html` di browser (desktop atau HP). Tidak perlu build dan
tidak ada permintaan jaringan: semua file statis di bawah `app/`.

## Isi

- `app/index.html` — kerangka halaman dan navigasi
- `app/app.js` — router hash, state di localStorage, aksi tambah/hapus
- `app/data.js` — data contoh keluarga (pemasukan, kategori, pengeluaran, tren, tujuan, tips)
- `app/views.js` — perender halaman Beranda, Pengeluaran, Anggaran, Tabungan, Tips
- `app/charts.js` — grafik kanvas (batang tren, donat kategori)
- `app/style.css` — tampilan hijau zamrud + amber, responsif
- `main.ts` — menyalin `app/` dan `screenshots/` ke `/output` dan menulis `dossier.json`
- `vendor/makefun-frontend.ts` — salinan kit make.fun, tidak diubah

## Angka contoh (November 2026)

- Pemasukan Rp5.000.000 (gaji Rp4.500.000 + usaha Rp500.000)
- Pengeluaran Rp3.935.000 dari 17 pengeluaran dalam 7 kategori
- Sisa anggaran Rp1.065.000; tabungan Rp500.000 disisihkan, sisa bebas Rp565.000
- Dana darurat Rp6.500.000 dari target Rp10.000.000 (65%)
- Tren belanja 6 bulan selalu di bawah pemasukan (Rp3.620.000–Rp3.935.000)

Dibangun untuk [make.fun — best-household-budget-site-20261126-1457](https://make.fun/bounty/best-household-budget-site-20261126-1457).
