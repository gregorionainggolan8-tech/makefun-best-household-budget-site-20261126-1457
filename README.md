[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/gregorionainggolan8-tech/makefun-best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/gregorionainggolan8-tech/makefun-best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

# DompetKeluarga — Anggaran Rumah Tangga

Entri untuk kompetisi [make.fun — Make the best household budget site](https://make.fun/bounty/best-household-budget-site-20261126-1457).

Situs anggaran rumah tangga orisinal berbahasa Indonesia, memakai data contoh
Keluarga Hartono (4 orang, Parapat) untuk November 2026: gaji Rp 8.500.000,
usaha kue, dan arisan keluarga. Berjalan sepenuhnya luring dari file statis
di `app/` — tanpa jaringan, tanpa build step, tanpa akun.

## Isi situs

- **Dasbor** (`#/`): pemasukan, pengeluaran, sisa bulan ini, donat pengeluaran
  per kategori, grafik arus kas Januari–November 2026, transaksi terbaru,
  dan tips hemat.
- **Transaksi** (`#/transaksi`): daftar lengkap yang bisa dicari, disaring
  menurut jenis dan kategori, dan diurutkan menurut tanggal atau nominal;
  tambah, ubah, dan hapus transaksi — total, grafik, dan anggaran langsung
  ikut berubah.
- **Anggaran** (`#/anggaran`): batas tiap kategori dengan bar progres, sisa
  anggaran, dan peringatan untuk pos yang hampir habis.
- **Laporan** (`#/laporan`): ringkasan November 2026, grafik pemasukan vs
  pengeluaran 2026, tabel per kategori, tabel per bulan, dan saran perbaikan.
- **Tentang** (`#/tentang`): cara memakai dan prinsip mengatur uang keluarga.

## Menjalankan

```sh
node serve.ts        # buka http://localhost:8080
```

Atau sajikan `app/` dengan server statis apa pun. `main.ts` menyalin `app/`
dan `screenshots/` ke direktori keluaran dan menulis `dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
