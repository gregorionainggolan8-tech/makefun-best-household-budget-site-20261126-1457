// DompetKeluarga — pembuat grafik SVG murni (tanpa pustaka luar).
// Semua grafik digambar sebagai SVG inline dari angka yang dihitung di data.js.

import { formatRp } from './data.js';

// Grafik donat: bagian pengeluaran per kategori.
export function donatPengeluaran(bagian, ukuran = 220) {
  const total = bagian.reduce((s, b) => s + b.nilai, 0);
  const cx = ukuran / 2;
  const cy = ukuran / 2;
  const r = ukuran / 2 - 14;
  const tebal = 34;
  let sudutAwal = -90;
  let potongan = '';
  for (const b of bagian) {
    if (b.nilai <= 0) continue;
    const porsi = b.nilai / total;
    const sudutAkhir = sudutAwal + porsi * 360;
    const besar = porsi > 0.5 ? 1 : 0;
    const x1 = cx + r * Math.cos((sudutAwal * Math.PI) / 180);
    const y1 = cy + r * Math.sin((sudutAwal * Math.PI) / 180);
    const x2 = cx + r * Math.cos((sudutAkhir * Math.PI) / 180);
    const y2 = cy + r * Math.sin((sudutAkhir * Math.PI) / 180);
    potongan += `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${besar} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${b.warna}" stroke-width="${tebal}"><title>${b.nama}: ${formatRp(b.nilai)}</title></path>`;
    sudutAwal = sudutAkhir;
  }
  const persen = total > 0 ? Math.round((bagian[0].nilai / total) * 100) : 0;
  const namaTerbesar = bagian.length ? bagian[0].nama.toLowerCase() : '';
  return `<svg viewBox="0 0 ${ukuran} ${ukuran}" role="img" aria-label="Grafik donat pengeluaran per kategori" class="grafik-donat">${potongan}<text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donat-angka">${persen}%</text><text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donat-label">${namaTerbesar}</text></svg>`;
}

// Grafik batang vertikal: pemasukan vs pengeluaran per bulan.
export function batangBulanan(riwayat, lebar = 640, tinggi = 240) {
  const maks = Math.max(...riwayat.map((r) => Math.max(r.masuk, r.keluar))) * 1.08;
  const padBawah = 26;
  const padAtas = 14;
  const padKiri = 38;
  const area = tinggi - padBawah - padAtas;
  const lebarGrup = (lebar - padKiri) / riwayat.length;
  const lebarBatang = Math.min(22, (lebarGrup - 14) / 2);
  let batang = '';
  let label = '';
  riwayat.forEach((r, i) => {
    const x0 = padKiri + i * lebarGrup + (lebarGrup - lebarBatang * 2 - 6) / 2;
    const tMasuk = (r.masuk / maks) * area;
    const tKeluar = (r.keluar / maks) * area;
    batang += `<rect x="${x0.toFixed(1)}" y="${(padAtas + area - tMasuk).toFixed(1)}" width="${lebarBatang}" height="${tMasuk.toFixed(1)}" rx="3" fill="#1b5e4b"><title>${r.bulan}: pemasukan ${formatRp(r.masuk)}</title></rect>`;
    batang += `<rect x="${(x0 + lebarBatang + 6).toFixed(1)}" y="${(padAtas + area - tKeluar).toFixed(1)}" width="${lebarBatang}" height="${tKeluar.toFixed(1)}" rx="3" fill="#c98a1b"><title>${r.bulan}: pengeluaran ${formatRp(r.keluar)}</title></rect>`;
    label += `<text x="${(padKiri + i * lebarGrup + lebarGrup / 2).toFixed(1)}" y="${(tinggi - 8).toFixed(1)}" text-anchor="middle" class="sumbu-label">${r.bulan}</text>`;
  });
  const garis = [0.25, 0.5, 0.75, 1].map((f) => {
    const y = padAtas + area * (1 - f);
    return `<line x1="${padKiri}" y1="${y.toFixed(1)}" x2="${lebar}" y2="${y.toFixed(1)}" class="garis-grid" /><text x="${padKiri - 6}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="sumbu-label">${Math.round((maks * f) / 1000000)} jt</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${lebar} ${tinggi}" role="img" aria-label="Grafik batang pemasukan dan pengeluaran per bulan" class="grafik-batang">${garis}${batang}${label}</svg>`;
}

// Grafik batang horizontal sederhana: perbandingan anggaran vs realisasi.
export function batangAnggaran(nama, dipakai, anggaran, warna) {
  const persen = anggaran > 0 ? Math.min(100, (dipakai / anggaran) * 100) : 0;
  const lebih = dipakai > anggaran;
  return `<div class="baris-anggaran">
    <div class="anggaran-kepala"><span class="anggaran-nama">${nama}</span><span class="anggaran-angka">${formatRp(dipakai)} / ${formatRp(anggaran)}</span></div>
    <div class="anggaran-bar" role="img" aria-label="${nama}: ${Math.round(persen)} persen dari anggaran"><div class="anggaran-isi${lebih ? ' lewat' : ''}" style="width:${persen.toFixed(1)}%;background:${warna}"></div></div>
    <div class="anggaran-sisa">${lebih ? 'Lewat anggaran ' + formatRp(dipakai - anggaran) : 'Sisa ' + formatRp(anggaran - dipakai) + ' · ' + Math.round(persen) + '% terpakai'}</div>
  </div>`;
}
