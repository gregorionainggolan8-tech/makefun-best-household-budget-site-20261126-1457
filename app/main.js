// DompetKeluarga — router hash dan interaksi formulir.
// Rute: #/ (dasbor), #/transaksi, #/transaksi/tambah, #/transaksi/ubah/<id>,
// #/anggaran, #/laporan, #/tentang. Semua perubahan state langsung
// merender ulang halaman sehingga total, grafik, dan anggaran ikut berubah.

import { state, formatRp } from './data.js';
import {
  halamanDasbor, halamanTransaksi, halamanTambah, halamanAnggaran,
  halamanLaporan, halamanTentang,
} from './pages.js';

const app = document.getElementById('app');
const nav = document.querySelectorAll('.nav-tautan a');

function tandaiNav(rute) {
  nav.forEach((a) => {
    const cocok = rute === '#/' ? a.getAttribute('href') === '#/'
      : a.getAttribute('href') !== '#/' && rute.startsWith(a.getAttribute('href'));
    a.classList.toggle('aktif', cocok);
  });
}

function render() {
  const hash = location.hash || '#/';
  const [jalur, query] = hash.split('?');
  const bagian = jalur.replace(/^#\//, '').split('/');
  const rute = bagian[0] || '';
  const filter = {};
  if (rute === 'transaksi' && bagian[1] === 'tambah') {
    app.innerHTML = halamanTambah(0);
    pasangFormTransaksi();
  } else if (rute === 'transaksi' && bagian[1] === 'ubah') {
    app.innerHTML = halamanTambah(Number(bagian[2]));
    pasangFormTransaksi();
  } else if (rute === 'transaksi') {
    const params = new URLSearchParams(query || '');
    filter.cari = params.get('cari') || '';
    filter.jenis = params.get('jenis') || 'semua';
    filter.kategori = params.get('kategori') || 'semua';
    filter.urut = params.get('urut') || 'baru';
    app.innerHTML = halamanTransaksi(filter);
    pasangFilter();
    pasangAksiTransaksi();
  } else if (rute === 'anggaran') {
    app.innerHTML = halamanAnggaran();
  } else if (rute === 'laporan') {
    app.innerHTML = halamanLaporan();
  } else if (rute === 'tentang') {
    app.innerHTML = halamanTentang();
  } else {
    app.innerHTML = halamanDasbor();
  }
  tandaiNav('#/' + rute);
  window.scrollTo(0, 0);
}

function pasangFilter() {
  const form = document.getElementById('form-filter');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const params = new URLSearchParams();
    for (const [k, v] of data.entries()) {
      if (v && v !== 'semua') params.set(k, v);
    }
    const query = params.toString();
    location.hash = '#/transaksi' + (query ? '?' + query : '');
  });
}

function pasangAksiTransaksi() {
  app.querySelectorAll('[data-hapus]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = Number(btn.getAttribute('data-hapus'));
      const t = state.transaksi.find((x) => x.id === id);
      if (!t) return;
      if (window.confirm(`Hapus transaksi "${t.keterangan}" (${formatRp(t.jumlah)})?`)) {
        state.transaksi = state.transaksi.filter((x) => x.id !== id);
        render();
      }
    });
  });
  app.querySelectorAll('[data-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      location.hash = '#/transaksi/ubah/' + btn.getAttribute('data-edit');
    });
  });
}

function pasangFormTransaksi() {
  const form = document.getElementById('form-transaksi');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const jenis = data.get('jenis');
    const id = Number(data.get('id') || 0);
    const transaksi = {
      id: id || state.idBerikutnya++,
      tanggal: data.get('tanggal'),
      jenis,
      kategori: jenis === 'masuk' ? data.get('kategori-masuk') : data.get('kategori-keluar'),
      keterangan: String(data.get('keterangan')).trim(),
      jumlah: Math.round(Number(data.get('jumlah'))),
    };
    if (!transaksi.keterangan || !(transaksi.jumlah > 0)) return;
    if (id) {
      const idx = state.transaksi.findIndex((x) => x.id === id);
      if (idx >= 0) state.transaksi[idx] = transaksi;
    } else {
      state.transaksi.push(transaksi);
    }
    location.hash = '#/transaksi';
    render();
  });
}

window.addEventListener('hashchange', render);
render();
