// DompetKeluarga — data awal (seed) dan state aplikasi.
// Semua angka dalam rupiah. Data contoh keluarga Hartono, November 2026,
// deterministik supaya tampilan dan tangkapan layar selalu sama.

export const BULAN_INI = 'November 2026';

export const KELUARGA = {
  nama: 'Keluarga Hartono',
  anggota: 4,
  kota: 'Parapat, Sumatera Utara',
  penghasilanUtama: 'Gaji — Budi Hartono',
};

// Kategori pengeluaran beserta anggaran bulanannya.
export const KATEGORI = [
  { id: 'belanja', nama: 'Belanja Harian', warna: '#2e7d5b', anggaran: 2400000 },
  { id: 'listrik', nama: 'Listrik & Air', warna: '#c98a1b', anggaran: 650000 },
  { id: 'transport', nama: 'Transport', warna: '#3e6fa3', anggaran: 900000 },
  { id: 'pendidikan', nama: 'Pendidikan Anak', warna: '#7a5aa6', anggaran: 1200000 },
  { id: 'kesehatan', nama: 'Kesehatan', warna: '#b0485a', anggaran: 500000 },
  { id: 'hiburan', nama: 'Hiburan', warna: '#4d8a8a', anggaran: 400000 },
  { id: 'cicilan', nama: 'Cicilan', warna: '#6b7280', anggaran: 1500000 },
  { id: 'lainnya', nama: 'Lainnya', warna: '#8a6d3b', anggaran: 300000 },
];

export const KATEGORI_PEMASUKAN = [
  { id: 'gaji', nama: 'Gaji', warna: '#1b5e4b' },
  { id: 'usaha', nama: 'Usaha Sampingan', warna: '#2e7d5b' },
  { id: 'lain', nama: 'Pemasukan Lain', warna: '#4d8a8a' },
];

export function namaKategori(id) {
  const semua = [...KATEGORI, ...KATEGORI_PEMASUKAN];
  const ketemu = semua.find((k) => k.id === id);
  return ketemu ? ketemu.nama : id;
}

export function warnaKategori(id) {
  const semua = [...KATEGORI, ...KATEGORI_PEMASUKAN];
  const ketemu = semua.find((k) => k.id === id);
  return ketemu ? ketemu.warna : '#6b7280';
}

// Transaksi awal November 2026 (tanggal, jenis, kategori, keterangan, jumlah).
export const TRANSAKSI_AWAL = [
  { id: 1, tanggal: '2026-11-01', jenis: 'masuk', kategori: 'gaji', keterangan: 'Gaji Budi Hartono — November', jumlah: 8500000 },
  { id: 2, tanggal: '2026-11-01', jenis: 'keluar', kategori: 'cicilan', keterangan: 'Cicilan motor — bulan ke-14', jumlah: 1500000 },
  { id: 3, tanggal: '2026-11-02', jenis: 'keluar', kategori: 'belanja', keterangan: 'Belanja mingguan pasar Parapat', jumlah: 385000 },
  { id: 4, tanggal: '2026-11-03', jenis: 'keluar', kategori: 'transport', keterangan: 'Bensin motor — 2 minggu', jumlah: 150000 },
  { id: 5, tanggal: '2026-11-04', jenis: 'keluar', kategori: 'listrik', keterangan: 'Token listrik PLN 200 kWh', jumlah: 310000 },
  { id: 6, tanggal: '2026-11-05', jenis: 'keluar', kategori: 'pendidikan', keterangan: 'SPP anak — Dina & Rudi', jumlah: 600000 },
  { id: 7, tanggal: '2026-11-06', jenis: 'keluar', kategori: 'belanja', keterangan: 'Beras 10 kg + minyak goreng', jumlah: 212000 },
  { id: 8, tanggal: '2026-11-08', jenis: 'masuk', kategori: 'usaha', keterangan: 'Jualan kue Sari — pesanan minggu ini', jumlah: 640000 },
  { id: 9, tanggal: '2026-11-09', jenis: 'keluar', kategori: 'belanja', keterangan: 'Sayur, telur & tempe — warung Bu Tini', jumlah: 148000 },
  { id: 10, tanggal: '2026-11-10', jenis: 'keluar', kategori: 'kesehatan', keterangan: 'Periksa gigi Dina di puskesmas', jumlah: 85000 },
  { id: 11, tanggal: '2026-11-11', jenis: 'keluar', kategori: 'transport', keterangan: 'Ongkos angkot sekolah anak', jumlah: 120000 },
  { id: 12, tanggal: '2026-11-12', jenis: 'keluar', kategori: 'hiburan', keterangan: 'Nonton bareng keluarga — bioskop', jumlah: 180000 },
  { id: 13, tanggal: '2026-11-14', jenis: 'keluar', kategori: 'belanja', keterangan: 'Belanja mingguan — ikan, ayam, buah', jumlah: 342000 },
  { id: 14, tanggal: '2026-11-15', jenis: 'masuk', kategori: 'usaha', keterangan: 'Jualan kue Sari — pesanan arisan', jumlah: 425000 },
  { id: 15, tanggal: '2026-11-16', jenis: 'keluar', kategori: 'listrik', keterangan: 'Tagihan air PDAM', jumlah: 95000 },
  { id: 16, tanggal: '2026-11-17', jenis: 'keluar', kategori: 'pendidikan', keterangan: 'Buku & alat tulis anak', jumlah: 230000 },
  { id: 17, tanggal: '2026-11-18', jenis: 'keluar', kategori: 'belanja', keterangan: 'Belanja harian — lauk & bumbu', jumlah: 96000 },
  { id: 18, tanggal: '2026-11-20', jenis: 'keluar', kategori: 'kesehatan', keterangan: 'Obat & vitamin keluarga', jumlah: 142000 },
  { id: 19, tanggal: '2026-11-21', jenis: 'keluar', kategori: 'transport', keterangan: 'Bensin motor — 2 minggu', jumlah: 150000 },
  { id: 20, tanggal: '2026-11-22', jenis: 'masuk', kategori: 'lain', keterangan: 'Arisan keluarga — giliran Hartono', jumlah: 500000 },
  { id: 21, tanggal: '2026-11-23', jenis: 'keluar', kategori: 'belanja', keterangan: 'Belanja mingguan — sayur & lauk', jumlah: 298000 },
  { id: 22, tanggal: '2026-11-24', jenis: 'keluar', kategori: 'lainnya', keterangan: 'Servis kipas angin', jumlah: 75000 },
  { id: 23, tanggal: '2026-11-25', jenis: 'keluar', kategori: 'hiburan', keterangan: 'Langganan streaming — 1 bulan', jumlah: 54000 },
  { id: 24, tanggal: '2026-11-26', jenis: 'keluar', kategori: 'pendidikan', keterangan: 'Les matematika Rudi', jumlah: 300000 },
];

// Ringkasan pemasukan vs pengeluaran Januari–November 2026 (untuk grafik tren).
export const RIWAYAT_BULANAN = [
  { bulan: 'Jan', masuk: 9200000, keluar: 8100000 },
  { bulan: 'Feb', masuk: 9100000, keluar: 7950000 },
  { bulan: 'Mar', masuk: 9450000, keluar: 8600000 },
  { bulan: 'Apr', masuk: 9300000, keluar: 8200000 },
  { bulan: 'Mei', masuk: 9600000, keluar: 8400000 },
  { bulan: 'Jun', masuk: 9500000, keluar: 9100000 },
  { bulan: 'Jul', masuk: 9800000, keluar: 8700000 },
  { bulan: 'Agu', masuk: 9700000, keluar: 8500000 },
  { bulan: 'Sep', masuk: 9900000, keluar: 8800000 },
  { bulan: 'Okt', masuk: 9850000, keluar: 8600000 },
  { bulan: 'Nov', masuk: 10065000, keluar: 0 }, // keluar November dihitung dari transaksi
];

// Target tabungan keluarga bulan ini.
export const TARGET_TABUNGAN = 1500000;

// State aplikasi: salinan transaksi yang bisa diubah pengguna lewat form.
// Sengaja in-memory (tanpa localStorage) supaya hasil selalu deterministik:
// setiap kali halaman dimuat, angka kembali ke data awal yang sama.
export const state = {
  transaksi: TRANSAKSI_AWAL.map((t) => ({ ...t })),
  idBerikutnya: 25,
};

export function totalMasuk(list) {
  return list.filter((t) => t.jenis === 'masuk').reduce((s, t) => s + t.jumlah, 0);
}

export function totalKeluar(list) {
  return list.filter((t) => t.jenis === 'keluar').reduce((s, t) => s + t.jumlah, 0);
}

export function keluarPerKategori(list) {
  const hasil = {};
  for (const k of KATEGORI) hasil[k.id] = 0;
  for (const t of list) {
    if (t.jenis === 'keluar' && hasil[t.kategori] !== undefined) hasil[t.kategori] += t.jumlah;
  }
  return hasil;
}

export function formatRp(n) {
  return 'Rp ' + Math.round(n).toLocaleString('id-ID');
}

export function formatTanggal(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const namaBulan = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${d} ${namaBulan[m - 1]} ${y}`;
}
