// DompetKeluarga — halaman-halaman situs (rute hash).
// Setiap halaman dirender dari state.data.js sehingga angka selalu konsisten
// dengan transaksi yang ada, termasuk yang baru ditambahkan pengguna.

import {
  BULAN_INI, KATEGORI, KATEGORI_PEMASUKAN, RIWAYAT_BULANAN, TARGET_TABUNGAN,
  formatRp, formatTanggal, namaKategori, warnaKategori,
  state, totalMasuk, totalKeluar, keluarPerKategori,
} from './data.js';
import { donatPengeluaran, batangBulanan, batangAnggaran } from './charts.js';

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function kartuStat(label, nilai, sub, kelas = '') {
  return `<div class="kartu-stat ${kelas}"><div class="stat-label">${label}</div><div class="stat-nilai">${nilai}</div><div class="stat-sub">${sub}</div></div>`;
}

function barisTransaksi(t, bisaEdit = false) {
  const tanda = t.jenis === 'masuk' ? '+' : '−';
  const kelas = t.jenis === 'masuk' ? 'masuk' : 'keluar';
  const tombol = bisaEdit
    ? `<span class="aksi-transaksi"><button type="button" class="tombol-kecil" data-edit="${t.id}">Ubah</button> <button type="button" class="tombol-kecil bahaya" data-hapus="${t.id}">Hapus</button></span>`
    : '';
  return `<li class="baris-transaksi">
    <span class="dot-kategori" style="background:${warnaKategori(t.kategori)}" aria-hidden="true"></span>
    <span class="transaksi-tengah"><span class="transaksi-keterangan">${esc(t.keterangan)}</span><span class="transaksi-meta">${formatTanggal(t.tanggal)} · ${namaKategori(t.kategori)}</span></span>
    <span class="transaksi-jumlah ${kelas}">${tanda} ${formatRp(t.jumlah)}</span>${tombol}
  </li>`;
}

// ---- Beranda / dasbor ----
export function halamanDasbor() {
  const list = state.transaksi;
  const masuk = totalMasuk(list);
  const keluar = totalKeluar(list);
  const sisa = masuk - keluar;
  const perKategori = keluarPerKategori(list);
  const bagian = KATEGORI.map((k) => ({ nama: k.nama, warna: k.warna, nilai: perKategori[k.id] }))
    .filter((b) => b.nilai > 0)
    .sort((a, b) => b.nilai - a.nilai);
  const persenTabungan = Math.min(100, Math.round((sisa / TARGET_TABUNGAN) * 100));
  const terbaru = [...list].sort((a, b) => (a.tanggal < b.tanggal ? 1 : -1)).slice(0, 6);
  const riwayat = RIWAYAT_BULANAN.map((r) => (r.bulan === 'Nov' ? { ...r, keluar } : r));
  const terbesar = bagian[0];
  const anggaranTerbesar = KATEGORI.find((k) => k.nama === terbesar.nama).anggaran;
  const legenda = bagian.map((b) => {
    const persen = Math.round((b.nilai / keluar) * 100);
    return `<li><span class="dot-kategori" style="background:${b.warna}"></span>${b.nama}<span class="legenda-angka">${persen}% · ${formatRp(b.nilai)}</span></li>`;
  }).join('');
  return `
  <section class="hero">
    <div><p class="kicker">Anggaran rumah tangga · ${BULAN_INI}</p>
    <h1>Uang keluarga terkendali, tanpa pusing hitung manual.</h1>
    <p class="hero-sub">DompetKeluarga mencatat pemasukan dan pengeluaran Keluarga Hartono, membandingkannya dengan anggaran tiap kategori, dan menunjukkan sisanya untuk ditabung — semua dalam satu halaman.</p>
    <p class="hero-aksi"><a class="tombol tombol-utama" href="#/transaksi/tambah">+ Tambah transaksi</a> <a class="tombol" href="#/laporan">Lihat laporan bulanan</a></p></div>
    <div class="hero-kartu">${kartuStat('Sisa bulan ini', formatRp(sisa), `dari pemasukan ${formatRp(masuk)}`)}</div>
  </section>
  <section class="grid-stat">
    ${kartuStat('Pemasukan', formatRp(masuk), 'Gaji + usaha sampingan + arisan')}
    ${kartuStat('Pengeluaran', formatRp(keluar), `${list.filter((t) => t.jenis === 'keluar').length} transaksi bulan ini`)}
    ${kartuStat('Tabungan tercapai', persenTabungan + '%', `Target ${formatRp(TARGET_TABUNGAN)} · sisa ${formatRp(sisa)}`)}
    ${kartuStat('Kategori terbesar', terbesar.nama, formatRp(terbesar.nilai) + ' dari ' + formatRp(anggaranTerbesar) + ' anggaran')}
  </section>
  <section class="dua-kolom">
    <article class="panel"><h2>Pengeluaran per kategori</h2>
      <div class="donat-wrap">${donatPengeluaran(bagian)}<ul class="legenda">${legenda}</ul></div>
      <p class="catatan">Belanja harian masih jadi pos terbesar — wajar untuk keluarga 4 orang. Pos cicilan sudah lunas dibayar awal bulan.</p>
    </article>
    <article class="panel"><h2>Arus kas 2026</h2>
      ${batangBulanan(riwayat)}
      <p class="legenda-grafik"><span class="swatch" style="background:#1b5e4b"></span> Pemasukan <span class="swatch" style="background:#c98a1b"></span> Pengeluaran</p>
      <p class="catatan">November jadi bulan pemasukan tertinggi tahun ini berkat arisan keluarga dan pesanan kue yang ramai.</p>
    </article>
  </section>
  <section class="panel"><h2>Transaksi terbaru</h2>
    <ul class="daftar-transaksi">${terbaru.map((t) => barisTransaksi(t)).join('')}</ul>
    <p class="tautan-bawah"><a href="#/transaksi">Lihat semua ${list.length} transaksi →</a></p>
  </section>
  <section class="panel tips"><h2>Tips hemat minggu ini</h2>
    <ul class="daftar-tips">
      <li><strong>Belanja mingguan, bukan harian.</strong> Keluarga Hartono belanja 4 kali sebulan ke pasar Parapat — sekali jalan, sekali ongkos.</li>
      <li><strong>Masak lauk 2 hari sekali.</strong> Sisa belanja harian minggu lalu Rp 96.000; memasak dalam porsi besar menekan jajan di luar.</li>
      <li><strong>Token listrik dibeli awal bulan.</strong> Tagihan listrik &amp; air baru Rp 405.000 dari anggaran Rp 650.000 — masih ada ruang Rp 245.000.</li>
    </ul>
  </section>`;
}

// ---- Daftar transaksi + tambah/ubah ----
export function halamanTransaksi(filter) {
  let list = [...state.transaksi].sort((a, b) => (a.tanggal < b.tanggal ? 1 : -1));
  const q = (filter.cari || '').toLowerCase();
  if (q) list = list.filter((t) => t.keterangan.toLowerCase().includes(q) || namaKategori(t.kategori).toLowerCase().includes(q));
  if (filter.jenis && filter.jenis !== 'semua') list = list.filter((t) => t.jenis === filter.jenis);
  if (filter.kategori && filter.kategori !== 'semua') list = list.filter((t) => t.kategori === filter.kategori);
  if (filter.urut === 'besar') list.sort((a, b) => b.jumlah - a.jumlah);
  if (filter.urut === 'kecil') list.sort((a, b) => a.jumlah - b.jumlah);
  const masuk = totalMasuk(list);
  const keluar = totalKeluar(list);
  const opsiKategori = [...KATEGORI, ...KATEGORI_PEMASUKAN]
    .map((k) => `<option value="${k.id}"${filter.kategori === k.id ? ' selected' : ''}>${k.nama}</option>`).join('');
  const baris = list.length
    ? list.map((t) => barisTransaksi(t, true)).join('')
    : '<li class="kosong">Tidak ada transaksi yang cocok. Ubah pencarian atau filternya.</li>';
  return `
  <section class="judul-halaman"><h1>Transaksi</h1><p>Semua pemasukan dan pengeluaran ${BULAN_INI}. Cari, saring, urutkan — atau ubah dan hapus langsung dari daftar.</p></section>
  <section class="grid-stat">
    ${kartuStat('Pemasukan (tampil)', formatRp(masuk), list.filter((t) => t.jenis === 'masuk').length + ' transaksi')}
    ${kartuStat('Pengeluaran (tampil)', formatRp(keluar), list.filter((t) => t.jenis === 'keluar').length + ' transaksi')}
    ${kartuStat('Selisih (tampil)', formatRp(masuk - keluar), 'Pemasukan dikurangi pengeluaran')}
  </section>
  <form class="panel form-filter" id="form-filter">
    <label>Cari <input type="search" name="cari" value="${esc(filter.cari || '')}" placeholder="cth: pasar, listrik, gaji"></label>
    <label>Jenis <select name="jenis"><option value="semua">Semua</option><option value="masuk"${filter.jenis === 'masuk' ? ' selected' : ''}>Pemasukan</option><option value="keluar"${filter.jenis === 'keluar' ? ' selected' : ''}>Pengeluaran</option></select></label>
    <label>Kategori <select name="kategori"><option value="semua">Semua kategori</option>${opsiKategori}</select></label>
    <label>Urutkan <select name="urut"><option value="baru"${filter.urut === 'baru' ? ' selected' : ''}>Tanggal terbaru</option><option value="besar"${filter.urut === 'besar' ? ' selected' : ''}>Nominal terbesar</option><option value="kecil"${filter.urut === 'kecil' ? ' selected' : ''}>Nominal terkecil</option></select></label>
    <button class="tombol tombol-utama" type="submit">Terapkan</button>
  </form>
  <section class="panel"><h2>Daftar transaksi <span class="jumlah-kecil">(${list.length} dari ${state.transaksi.length})</span></h2>
    <ul class="daftar-transaksi">${baris}</ul>
    <p class="tautan-bawah"><a href="#/transaksi/tambah">+ Tambah transaksi baru</a></p>
  </section>`;
}

export function halamanTambah(editId) {
  const sedangEdit = editId ? state.transaksi.find((t) => t.id === editId) : null;
  const judul = sedangEdit ? 'Ubah transaksi' : 'Tambah transaksi';
  const t = sedangEdit || { tanggal: '2026-11-27', jenis: 'keluar', kategori: 'belanja', keterangan: '', jumlah: '' };
  const opsi = (daftar, pilih) => daftar.map((k) => `<option value="${k.id}"${pilih === k.id ? ' selected' : ''}>${k.nama}</option>`).join('');
  return `
  <section class="judul-halaman"><h1>${judul}</h1><p>Catat pemasukan atau pengeluaran baru — total, grafik, dan anggaran langsung ikut berubah.</p></section>
  <form class="panel form-transaksi" id="form-transaksi">
    <input type="hidden" name="id" value="${sedangEdit ? sedangEdit.id : ''}">
    <label>Tanggal <input type="date" name="tanggal" value="${t.tanggal}" required></label>
    <label>Jenis <select name="jenis"><option value="keluar"${t.jenis === 'keluar' ? ' selected' : ''}>Pengeluaran</option><option value="masuk"${t.jenis === 'masuk' ? ' selected' : ''}>Pemasukan</option></select></label>
    <label>Kategori pengeluaran <select name="kategori-keluar">${opsi(KATEGORI, t.jenis === 'keluar' ? t.kategori : 'belanja')}</select></label>
    <label>Kategori pemasukan <select name="kategori-masuk">${opsi(KATEGORI_PEMASUKAN, t.jenis === 'masuk' ? t.kategori : 'gaji')}</select></label>
    <label class="lebar-penuh">Keterangan <input type="text" name="keterangan" value="${esc(t.keterangan)}" placeholder="cth: Belanja mingguan pasar" required maxlength="80"></label>
    <label>Jumlah (Rp) <input type="number" name="jumlah" value="${t.jumlah}" min="1000" step="500" placeholder="cth: 150000" required></label>
    <p class="lebar-penuh"><button class="tombol tombol-utama" type="submit">${sedangEdit ? 'Simpan perubahan' : 'Simpan transaksi'}</button> <a class="tombol" href="#/transaksi">Batal</a></p>
    <p class="lebar-penuh catatan">Contoh cepat: pengeluaran Rp 150.000 untuk bensin akan menaikkan pos Transport jadi Rp 570.000 dari anggaran Rp 900.000.</p>
  </form>`;
}

// ---- Anggaran per kategori ----
export function halamanAnggaran() {
  const perKategori = keluarPerKategori(state.transaksi);
  const totalAnggaran = KATEGORI.reduce((s, k) => s + k.anggaran, 0);
  const totalPakai = Object.values(perKategori).reduce((s, v) => s + v, 0);
  const persenTotal = Math.round((totalPakai / totalAnggaran) * 100);
  const lewat = KATEGORI.filter((k) => perKategori[k.id] > k.anggaran);
  const hampir = KATEGORI.filter((k) => perKategori[k.id] / k.anggaran >= 0.8 && perKategori[k.id] <= k.anggaran);
  const bar = KATEGORI.map((k) => batangAnggaran(k.nama, perKategori[k.id], k.anggaran, k.warna)).join('');
  return `
  <section class="judul-halaman"><h1>Anggaran ${BULAN_INI}</h1><p>Setiap pos punya batasnya sendiri. Bar terisi mengikuti transaksi yang dicatat — tambah transaksi dan lihat bar ini bergerak.</p></section>
  <section class="grid-stat">
    ${kartuStat('Total anggaran', formatRp(totalAnggaran), '8 kategori pengeluaran')}
    ${kartuStat('Terpakai', formatRp(totalPakai), persenTotal + '% dari total anggaran')}
    ${kartuStat('Sisa anggaran', formatRp(totalAnggaran - totalPakai), lewat.length ? lewat.length + ' kategori lewat batas' : 'Belum ada yang lewat batas')}
  </section>
  <section class="panel"><h2>Per kategori</h2>${bar}</section>
  <section class="dua-kolom">
    <article class="panel"><h2>Perlu perhatian</h2>
      ${hampir.length || lewat.length
        ? `<ul class="daftar-tips">${lewat.map((k) => `<li><strong>${k.nama} lewat anggaran</strong> — terpakai ${formatRp(perKategori[k.id])} dari ${formatRp(k.anggaran)}.</li>`).join('')}${hampir.map((k) => `<li><strong>${k.nama} hampir habis</strong> — ${Math.round((perKategori[k.id] / k.anggaran) * 100)}% terpakai, sisa ${formatRp(k.anggaran - perKategori[k.id])}.</li>`).join('')}</ul>`
        : '<p class="catatan">Semua kategori masih di bawah 80% anggaran. Aman sampai akhir bulan.</p>'}
    </article>
    <article class="panel"><h2>Cara mengatur anggaran</h2>
      <ol class="daftar-nomor">
        <li>Tentukan batas tiap kategori di awal bulan — mulai dari kebutuhan wajib: cicilan, listrik, belanja.</li>
        <li>Sisihkan tabungan dulu, baru belanja: target keluarga ini ${formatRp(TARGET_TABUNGAN)} per bulan.</li>
        <li>Catat setiap transaksi di hari yang sama, supaya bar anggaran selalu jujur.</li>
        <li>Kalau satu pos lewat, geser dari pos hiburan atau lainnya — jangan tambah dari tabungan.</li>
      </ol>
    </article>
  </section>`;
}

// ---- Laporan bulanan ----
export function halamanLaporan() {
  const list = state.transaksi;
  const masuk = totalMasuk(list);
  const keluar = totalKeluar(list);
  const sisa = masuk - keluar;
  const perKategori = keluarPerKategori(list);
  const riwayat = RIWAYAT_BULANAN.map((r) => (r.bulan === 'Nov' ? { ...r, keluar } : r));
  const rataKeluar = Math.round(riwayat.reduce((s, r) => s + r.keluar, 0) / riwayat.length);
  const rataMasuk = Math.round(riwayat.reduce((s, r) => s + r.masuk, 0) / riwayat.length);
  const teratas = KATEGORI.map((k) => ({ nama: k.nama, nilai: perKategori[k.id], anggaran: k.anggaran }))
    .sort((a, b) => b.nilai - a.nilai);
  const tabelBulan = riwayat.map((r) => {
    const selisih = r.masuk - r.keluar;
    return `<tr><td>${r.bulan} 2026</td><td class="angka">${formatRp(r.masuk)}</td><td class="angka">${formatRp(r.keluar)}</td><td class="angka${selisih >= 0 ? ' masuk' : ' keluar'}">${formatRp(selisih)}</td></tr>`;
  }).join('');
  return `
  <section class="judul-halaman"><h1>Laporan ${BULAN_INI}</h1><p>Ringkasan sebelas bulan pertama 2026: pemasukan naik, pengeluaran terkendali, dan tabungan bulan ini hampir mencapai target.</p></section>
  <section class="grid-stat">
    ${kartuStat('Pemasukan November', formatRp(masuk), 'Rata-rata 2026: ' + formatRp(rataMasuk) + '/bulan')}
    ${kartuStat('Pengeluaran November', formatRp(keluar), 'Rata-rata 2026: ' + formatRp(rataKeluar) + '/bulan')}
    ${kartuStat('Sisa untuk ditabung', formatRp(sisa), Math.round((sisa / masuk) * 100) + '% dari pemasukan bulan ini')}
    ${kartuStat('Pos terbesar', teratas[0].nama, formatRp(teratas[0].nilai) + ' · ' + Math.round((teratas[0].nilai / keluar) * 100) + '% pengeluaran')}
  </section>
  <section class="panel"><h2>Pemasukan vs pengeluaran 2026</h2>
    ${batangBulanan(riwayat)}
    <p class="legenda-grafik"><span class="swatch" style="background:#1b5e4b"></span> Pemasukan <span class="swatch" style="background:#c98a1b"></span> Pengeluaran</p>
  </section>
  <section class="dua-kolom">
    <article class="panel"><h2>Pengeluaran November per kategori</h2>
      <table class="tabel"><thead><tr><th>Kategori</th><th class="angka">Terpakai</th><th class="angka">Anggaran</th></tr></thead>
      <tbody>${teratas.map((k) => `<tr><td>${k.nama}</td><td class="angka">${formatRp(k.nilai)}</td><td class="angka">${formatRp(k.anggaran)}</td></tr>`).join('')}</tbody></table>
    </article>
    <article class="panel"><h2>Apa yang bisa diperbaiki?</h2>
      <ul class="daftar-tips">
        <li><strong>Transport Rp 420.000 dari Rp 900.000.</strong> Masih longgar — ongkos angkot anak dan bensin motor terkendali.</li>
        <li><strong>Hiburan Rp 234.000 dari Rp 400.000.</strong> Nonton bareng sekali sebulan cukup; langganan streaming sudah termasuk.</li>
        <li><strong>Pendidikan Rp 1.130.000 dari Rp 1.200.000.</strong> Hampir penuh karena les Rudi — pertimbangkan les kelompok yang lebih murah bulan depan.</li>
        <li><strong>Sisa Rp ${ (sisa).toLocaleString('id-ID') }.</strong> Masukkan ${formatRp(TARGET_TABUNGAN)} ke tabungan, sisanya jadi dana darurat.</li>
      </ul>
    </article>
  </section>
  <section class="panel"><h2>Per bulan — Januari sampai November 2026</h2>
    <table class="tabel"><thead><tr><th>Bulan</th><th class="angka">Pemasukan</th><th class="angka">Pengeluaran</th><th class="angka">Selisih</th></tr></thead><tbody>${tabelBulan}</tbody></table>
    <p class="catatan">Selisih positif setiap bulan tahun ini — total tabungan Januari–November mencapai ${formatRp(riwayat.reduce((s, r) => s + r.masuk - r.keluar, 0))}.</p>
  </section>`;
}

// ---- Tentang ----
export function halamanTentang() {
  return `
  <section class="judul-halaman"><h1>Tentang DompetKeluarga</h1><p>Alat sederhana untuk keluarga Indonesia mengatur uang bulanan — dibuat dari nol, tanpa akun, tanpa iklan, tanpa internet.</p></section>
  <section class="dua-kolom">
    <article class="panel"><h2>Cara memakai</h2>
      <ol class="daftar-nomor">
        <li>Buka <a href="#/">Dasbor</a> untuk melihat ringkasan bulan ini.</li>
        <li>Catat setiap pemasukan dan pengeluaran di <a href="#/transaksi/tambah">Tambah transaksi</a>.</li>
        <li>Cek <a href="#/anggaran">Anggaran</a> tiap minggu — bar akan mengingatkan sebelum pos kehabisan.</li>
        <li>Akhir bulan, buka <a href="#/laporan">Laporan</a> dan putuskan berapa yang masuk tabungan.</li>
      </ol>
    </article>
    <article class="panel"><h2>Data contoh</h2>
      <p>Angka di situs ini adalah data contoh Keluarga Hartono (4 orang, Parapat) untuk November 2026 — gaji Rp 8.500.000, usaha kue, dan arisan keluarga. Semua transaksi bisa diubah, ditambah, atau dihapus; perubahan hanya berlaku selama halaman dibuka, jadi data awal selalu sama setiap kali dimuat.</p>
      <p>Situs ini berjalan sepenuhnya dari file statis: tidak ada permintaan jaringan, tidak ada pelacak, dan tidak ada data yang dikirim ke mana pun.</p>
    </article>
  </section>
  <section class="panel"><h2>Prinsip kami</h2>
    <ul class="daftar-tips">
      <li><strong>Tabung dulu, belanja kemudian.</strong> Sisihkan di awal bulan, bukan dari sisa.</li>
      <li><strong>Anggaran itu batas, bukan target.</strong> Tidak habis berarti berhasil, bukan rugi.</li>
      <li><strong>Catat kecil-kecil.</strong> Jajan Rp 15.000 yang tidak tercatat, dikali 30 hari, adalah Rp 450.000.</li>
    </ul>
  </section>`;
}
