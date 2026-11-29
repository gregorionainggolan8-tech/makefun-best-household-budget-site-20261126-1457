// DompetKeluarga — program penyerahan (Node 22, pustaka standar saja).
// Menyalin app/ dan screenshots/ dari repo ini ke direktori keluaran, lalu
// menulis /output/dossier.json dengan buildDossier dari vendor/makefun-frontend.ts.
// Di luar grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Program berjalan dua kali dan kedua hasilnya harus identik byte demi byte,
// jadi tidak ada stempel waktu, angka acak, atau urutan direktori yang
// bergantung pada sistem berkas di dalam keluaran.

import { closeSync, cpSync, existsSync, lstatSync, mkdirSync, openSync, readdirSync, readFileSync, readSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';
import {
  APP_PATH_MAX_BYTES,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Batas yang sama dengan yang dipakai penilai (lihat RULES.txt, "The gate").
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

// Pemeriksaan awal sebelum menyalin: tangkapan layar harus 3–4 buah,
// masing-masing utuh dan di bawah batas 256 KiB, supaya kegagalan ketahuan
// di sini, bukan sesudah dossier gagal dibangun.
function periksaTangkapanLayar() {
  const dir = join(repoRoot, 'screenshots');
  const nama = readdirSync(dir)
    .filter((n) => !n.startsWith('.') && lstatSync(join(dir, n)).isFile())
    .sort();
  if (nama.length < 3 || nama.length > 4) {
    throw new Error(`screenshots/ harus berisi 3 atau 4 gambar, ditemukan ${nama.length}`);
  }
  for (const n of nama) {
    const ukuran = lstatSync(join(dir, n)).size;
    if (ukuran > caps.screenshots.max_bytes) {
      throw new Error(`screenshots/${n} berukuran ${ukuran} byte, melebihi batas ${caps.screenshots.max_bytes}`);
    }
  }
  return nama;
}

const daftarGambar = periksaTangkapanLayar();

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outDir, 'app'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(laporanPenolakan(outDir, caps, err));
  process.exitCode = 1;
}

if (process.exitCode !== 1) {
  // Verifikasi balik: setiap tangkapan layar di keluaran harus sama persis
  // (byte demi byte) dengan aslinya di repo — kalau salinan rusak, entri
  // gagal di sini, bukan di tangan penilai.
  for (const nama of daftarGambar) {
    const asli = readFileSync(join(repoRoot, 'screenshots', nama));
    const salinan = readFileSync(join(outDir, 'screenshots', nama));
    if (!asli.equals(salinan)) {
      throw new Error(`screenshots/${nama} di keluaran tidak sama dengan aslinya`);
    }
  }
  const ukuranDossier = lstatSync(join(outDir, 'dossier.json')).size;
  console.log(
    `DompetKeluarga: disalin app/ dan ${daftarGambar.length} tangkapan layar ` +
      `(${daftarGambar.join(', ')}), salinan terverifikasi sama; dossier.json ${ukuranDossier} byte.`,
  );
}

// ---- laporan penolakan dossier (blok ini ditulis ulang untuk entri ini) ----

/** Semua penolakan yang akan dibuat buildDossier atas `dir` di bawah `caps`, satu baris tiap penolakan. */
function penolakanDossier(dir: string, caps: DossierCaps): string[] {
  const ditemukan: string[] = [];
  const angka = (v: number): string => v.toLocaleString('en-US');
  const adalahDirektori = (path: string): boolean => {
    try {
      return lstatSync(path).isDirectory();
    } catch {
      return false;
    }
  };
  const isiDirektori = (path: string, tampil: string) => {
    try {
      return readdirSync(path, { withFileTypes: true });
    } catch {
      ditemukan.push(`dossier: ${tampil} tidak bisa dibaca`);
      return [];
    }
  };

  // app/: setiap berkas, direktori, dan tautan dihitung sebagai satu entri.
  const dirApp = join(dir, 'app');
  const maksEntri = caps.app_max_files ?? Infinity;
  const maksByteApp = caps.app_max_bytes ?? Infinity;
  const maksBytePath = caps.app_path_max_bytes ?? APP_PATH_MAX_BYTES;
  if (!adalahDirektori(dirApp)) {
    ditemukan.push('dossier: app/ hilang atau bukan direktori (situs berupa berkas statis, index.html di akarnya)');
  } else {
    const berkas: { path: string; bytes: number }[] = [];
    let entri = 0;
    const tumpukan = [''];
    while (tumpukan.length > 0) {
      const rel = tumpukan.pop()!;
      for (const e of isiDirektori(rel === '' ? dirApp : join(dirApp, rel), rel === '' ? 'app/' : `app/${rel}/`)) {
        const path = rel === '' ? e.name : `${rel}/${e.name}`;
        const bytePath = Buffer.byteLength(path);
        if (bytePath > maksBytePath) {
          ditemukan.push(`dossier cap: app/${path} adalah path ${angka(bytePath)} byte (maks ${angka(maksBytePath)})`);
        }
        entri++;
        const st = lstatSync(join(dirApp, path));
        if (st.isDirectory()) tumpukan.push(path);
        else if (st.isFile()) berkas.push({ path, bytes: st.size });
        else ditemukan.push(`dossier: app/${path} adalah tautan simbolik atau berkas khusus (app/ hanya berisi berkas biasa)`);
      }
    }
    if (entri > maksEntri) {
      ditemukan.push(`dossier cap: app/ berisi ${angka(entri)} berkas dan direktori (maks ${angka(maksEntri)})`);
    }
    const total = berkas.reduce((jumlah, f) => jumlah + f.bytes, 0);
    if (total > maksByteApp) {
      const terbesar = [...berkas]
        .sort((a, b) => b.bytes - a.bytes)
        .slice(0, 3)
        .map((f) => `app/${f.path} (${angka(f.bytes)} byte)`);
      ditemukan.push(
        `dossier cap: berkas app/ berjumlah ${angka(total)} byte (maks ${angka(maksByteApp)}); terbesar: ${terbesar.join(', ')}`,
      );
    }
    const indeks = berkas.find((f) => f.path === 'index.html');
    if (indeks === undefined) {
      ditemukan.push("dossier: app/index.html hilang (halaman yang dibuka peramban, di akar app/)");
    } else if (indeks.bytes > INDEX_HTML_MAX_BYTES) {
      ditemukan.push(`dossier cap: app/index.html ${angka(indeks.bytes)} byte (maks ${angka(INDEX_HTML_MAX_BYTES)})`);
    }
  }

  // screenshots/: berkas biasa yang namanya tidak diawali '.', diurutkan nama.
  const dirGambar = join(dir, 'screenshots');
  const maksGambar = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maksByteGambar = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!adalahDirektori(dirGambar)) {
    ditemukan.push('dossier: screenshots/ hilang atau bukan direktori (berisi gambar tangkapan layar; pertama menurut nama adalah sampul)');
  } else {
    const gambar = isiDirektori(dirGambar, 'screenshots/')
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (gambar.length === 0) ditemukan.push('dossier: screenshots/ tidak berisi gambar');
    if (gambar.length > maksGambar) {
      ditemukan.push(`dossier cap: screenshots/ berisi ${angka(gambar.length)} berkas (maks ${angka(maksGambar)}): ${gambar.join(', ')}`);
    }
    for (const nama of gambar) {
      const path = join(dirGambar, nama);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(nama)) {
        ditemukan.push(`dossier: screenshots/${nama}: nama hanya huruf, angka, dan . _ -, 1–128 karakter, tidak diawali . atau -`);
      }
      const ukuran = lstatSync(path).size;
      if (ukuran > maksByteGambar) {
        ditemukan.push(`dossier cap: screenshots/${nama} ${angka(ukuran)} byte (maks ${angka(maksByteGambar)})`);
      }
      const kepala = Buffer.alloc(8);
      const fd = openSync(path, 'r');
      try {
        readSync(fd, kepala, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
      if (!kepala.equals(png) && !(kepala[0] === 0xff && kepala[1] === 0xd8 && kepala[2] === 0xff)) {
        ditemukan.push(`dossier: screenshots/${nama} bukan PNG maupun JPEG`);
      }
    }
  }
  return ditemukan;
}

/** Pesan yang dicetak main.ts ke stderr saat buildDossier menolak entri ini. */
function laporanPenolakan(dir: string, caps: DossierCaps, err: Error): string {
  let ditemukan: string[] = [];
  try {
    ditemukan = penolakanDossier(dir, caps);
  } catch {
    // Berkas hilang di tengah jalan: pesan buildDossier di bawah tetap menyebut alasannya.
  }
  if (ditemukan.length === 0) return `main.ts: dossier.json tidak ditulis: ${err.message}`;
  return [
    `main.ts: dossier.json tidak ditulis: buildDossier menolak entri ini (${ditemukan.length === 1 ? '1 alasan' : `${ditemukan.length} alasan`}):`,
    ...ditemukan.map((baris) => `  ${baris}`),
    `(buildDossier berhenti pada yang pertama ditemuinya: ${err.message})`,
  ].join('\n');
}
