(async () => {
const $ = i => document.getElementById(i), tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
const svg = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const IKON = { main: svg('M6 3v18l15-9z'), jeda: svg('M5 3h5v18H5zM14 3h5v18h-5z'), suara: svg('M3 9v6h4l6 5V4L7 9zM16 8a5 5 0 0 1 0 8zM16 4a9 9 0 0 1 0 16v-2a7 7 0 0 0 0-12z'), bisu: svg('M3 9v6h4l6 5V4L7 9zM15 9l2-1 5 7-2 1zM20 8l2 1-5 7-2-1z'),
  ulang: svg('M17 1l5 4.500-5 4.500V7H6v5H3V6.500L5.500 4H17zM7 23l-5-4.500L7 14v3h11v-5h3v5.500L18.500 20H7z'), satu: svg('M17 1l5 4.500-5 4.500V7H6v5H3V6.500L5.500 4H17zM7 23l-5-4.500L7 14v3h11v-5h3v5.500L18.500 20H7zM11 9h2.200v6H11v-3.800H9.800V9.800z') };
const POTONG = '<path d="M5.500 4L12 10.500 18.500 4 20 5.500 13.500 12l6.500 6.500-1.500 1.500L12 13.500 5.500 20 4 18.500 10.500 12 4 5.500z"/>', TAMBAH = '<path d="M10.700 4h2.600v6.700H20v2.600h-6.700V20h-2.600v-6.700H4v-2.600h6.700z"/>';
document.documentElement.classList.toggle('mac', aplikasi.mac);

const awal = await aplikasi.ambil(), atur = awal.atur || {};
Bahasa.pakai(awal.bahasa); Bahasa.halaman();
let pustaka = new Map(awal.lagu.map(l => [l.id, l])), album = new Map(awal.album.map(a => [a.id, a])), albumKini = atur.album || null, isiAlbum = null;
const antrean = new Antrean(), daftar = new Daftar($('daftar'), $('ruang'));
antrean.ulang = atur.ulang || 'tidak';
{ const ids = (atur.antrean || []).filter(i => pustaka.has(i)); if (ids.length) { antrean.ganti(ids, 0); const n = ids.indexOf(atur.lagu); antrean.i = n < 0 ? 0 : n; } antrean.acak = !!atur.acak; }

MEDIA.forEach(m => { m.judul = 'Putaran Lama'; m.oleh = T('Belum ada lagu'); m.iLaju = 0; if (atur.kulit && m.pilihan.includes(atur.kulit[m.id])) m.kulit = atur.kulit[m.id]; });
let kini = MEDIA.find(m => m.id === atur.media) || MEDIA.find(m => m.id === 'kaset');
let main = false, laju = 0, tahan = 0, posMaya = 0, menggeser = false, volume = atur.volume ?? .8, bisu = false, efek = atur.efek ?? true, tab = antrean.isi.length || !pustaka.size ? 'antrean' : 'semua', gagal = 0;
let segar = 0, istirahat = false, tundaTv = false, tersembunyi = false;
const posisi = atur.posisi || {}; // podcast dilanjutkan dari menit terakhir
const bangunkan = (d = 2.5) => { segar = Math.max(segar, performance.now() + d * 1000); };
const laguKini = () => antrean.kini && pustaka.get(antrean.kini.id);
const video = () => laguKini()?.jenis === 'youtube', jauhkah = l => ['youtube', 'podcast', 'siaran'].includes(l?.jenis);
const durasi = () => video() ? Tv.durasi || laguKini().durasi || 0 : Number.isFinite(Mesin.nyata) && Mesin.nyata > 0 ? Mesin.nyata : laguKini()?.durasi || 0;

// ---------- simpan ----------
let tundaSimpan; const simpan = () => { clearTimeout(tundaSimpan); tundaSimpan = setTimeout(simpanSekarang, 500); };
let idMuat = null; // lagu yang benar-benar termuat; antrean bisa sudah pindah lebih dulu
function ingatPosisi() { const l = pustaka.get(idMuat); if (l?.jenis !== 'podcast') return; const d = l.durasi; if (posMaya > 15 && (!d || posMaya < d - 30)) posisi[l.id] = Math.round(posMaya); else delete posisi[l.id]; }
function simpanSekarang() { ingatPosisi(); aplikasi.atur({ posisi, antrean: antrean.isi.map(x => x.id), lagu: antrean.kini?.id, album: albumKini, pos: posMaya, acak: antrean.acak, ulang: antrean.ulang, media: kini.id, volume, efek, kulit: Object.fromEntries(MEDIA.map(m => [m.id, m.kulit])), panel: !$('app').classList.contains('tutup') }); }
setInterval(() => { if (main) simpanSekarang(); }, 10000); addEventListener('beforeunload', simpanSekarang);
let tundaPesan; const pesan = (t, lama = 3500) => { $('pesan').textContent = t; clearTimeout(tundaPesan); if (lama) tundaPesan = setTimeout(() => { $('pesan').textContent = ''; }, lama); };

// ---------- 3D ----------
const pg = new Panggung($('kanvas'), tenang, false), rot = pg.rot, label = m => labelLagu(m, laguKini());
const rak = $('rak'), lem = new Lemari(pg);
MEDIA.forEach(m => { const b = document.createElement('button'), c = document.createElement('canvas'); b.type = 'button'; b.id = 'rak-' + m.id; c.width = 198; c.height = 150; c.setAttribute('aria-hidden', 'true'); b.append(c, T(m.nama)); b.onclick = () => pilih(m); rak.append(b); m.potret = c; });
function ukur() {
  const a = $('app').getBoundingClientRect(), v = $('lihat').getBoundingClientRect(), k = v.width < 640;
  // TV kecil di pojok kanan bawah: medianya bergeser ke kiri supaya tetap kelihatan utuh
  const sisa = tataKecil() ? Math.max(v.width * .58, v.width - Math.max(380, innerWidth * .3) - 50) : 0;
  pg.ukur(Math.round(a.width), Math.round(a.height), sisa ? { x: v.left + sisa * .52, y: v.top + v.height * .54, w: sisa * .96, h: v.height * .86 } : { x: v.left + v.width * (k ? .6 : .55), y: v.top + v.height / 2, w: v.width * (k ? .74 : .88), h: v.height });
  lem.kotak = { dx: v.left + v.width / 2 - pg.kotak.x, dy: -v.height * .03, w: v.width * .94, h: v.height * .86 }; bangunkan();
}

// ---------- media ----------
const tampilLaju = () => { const l = T(kini.laju[kini.iLaju][0]); $('laju').textContent = l; $('laju').title = T('Laju putaran'); $('laju').setAttribute('aria-label', T('Laju putaran {l}', { l })); };
function tampilMedia() {
  $('nama').textContent = T(kini.nama); $('tahun').textContent = kini.tahun; $('balik').hidden = !kini.balik; tampilLaju();
  const r = document.documentElement.style; r.setProperty('--bg', kini.bg); r.setProperty('--ink', kini.ink); pg.warna(kini);
  $('warna').replaceChildren(...kini.pilihan.map((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', c); b.setAttribute('aria-label', T('Warna {n}', { n: i + 1 })); b.setAttribute('aria-pressed', c === kini.kulit); b.onclick = () => { pg.kulit(kini, c); [...$('warna').children].forEach((x, n) => x.setAttribute('aria-pressed', n === i)); pg.minta = kini; bangunkan(); simpan(); kirim(); }; return b; }));
  MEDIA.forEach(m => $('rak-' + m.id).setAttribute('aria-pressed', m === kini)); $('rak-' + kini.id).scrollIntoView({ inline: 'center', block: 'nearest', behavior: tenang ? 'auto' : 'smooth' });
}
function pilih(m) {
  if (m === kini) return; const arah = MEDIA.indexOf(m) > MEDIA.indexOf(kini) ? 1 : -1; Mesin.klik(.4); kini = m; label(m); lem.media(m); lemariUrut(); pg.ganti(m, arah); setBongkar(false); Mesin.karakter(m.id); tampilMedia(); if (video()) gantiMediaTv(); bangunkan(); simpan(); kirim();
}
function setBongkar(v, putarBalik) {
  pg.tBongkar = v ? 1 : 0; $('bongkar').setAttribute('aria-pressed', v); $('bongkar').textContent = T(v ? 'Rakit' : 'Bongkar'); if (!putarBalik) return;
  const g = kini.id === 'gramofon'; rot.ty = v && !g ? Math.sign(kini.putar[1]) * .8 : kini.putar[1]; rot.tx = v ? g ? .3 : kini.id === 'piringan' ? -.95 : .2 : kini.putar[0]; rot.y = ((rot.y + Math.PI) % TAU + TAU) % TAU - Math.PI; rot.bebas = false; Mesin.klik(.4); bangunkan();
}

// ---------- kabar untuk kapsul dan standby ----------
let siap = false;
function kirim() {
  if (!siap) return; const l = laguKini(), b = antrean.isi[antrean.i + 1] || (antrean.ulang === 'semua' ? antrean.isi[0] : null), n = b && pustaka.get(b.id), r = x => x ? { judul: x.judul, artis: x.artis, album: x.album, durasi: x.durasi } : null;
  const a = milik(l); aplikasi.kabar({ album: a && { id: a.id, nama: a.nama, artis: a.artis, versi: a.versi }, lagu: r(l), berikut: r(n), main, video: video(), pos: posMaya, dur: durasi(), laju: main ? kini.laju[kini.iLaju][1] : 0, media: kini.id, kulit: kini.kulit, volume: bisu ? 0 : volume });
}
setInterval(() => { if (main) kirim(); }, 1000);
setInterval(() => { if (main) aplikasi.keras(Mesin.kekuatan()); }, 100);

// ---------- lagu dan antrean ----------
function tampilLagu() {
  const l = laguKini(); $('judul').textContent = l ? l.judul : T('Belum ada lagu'); $('artis').textContent = l ? [l.artis || T('Artis tidak diketahui'), l.album === l.artis ? '' : l.album].filter(Boolean).join(', ') : T('Tambahkan lagu untuk mulai memutar');
  $('total').textContent = menit(durasi()); $('geser').disabled = !l; document.title = l ? `${l.judul} · Putaran Lama` : 'Putaran Lama';
  if (navigator.mediaSession) navigator.mediaSession.metadata = l ? new MediaMetadata({ title: l.judul, artist: l.artis, album: l.album }) : null;
}
// ---------- TV untuk YouTube ----------
// media yang lahir sebelum zaman video tidak masuk ke TV: medianya yang besar dan berputar, videonya di TV kecil
const TANPA_TV = new Set(['gramofon', 'reel', 'piringan', 'kaset']);
let masuk = null, tataLama = ''; // masuk: media yang sudah berada di dalam TV
const tvTampil = () => $('app').classList.contains('tv'), tataKecil = () => video() && TANPA_TV.has(kini.id), tvBesar = () => tvTampil() && !tataKecil(), perluSisip = () => tvBesar() && masuk !== kini.id;
const jedaMain = () => lem.jeda + (video() && !tataKecil() && !pg.langsung ? 550 : 0);
const nyalakan = () => $('app').classList.toggle('nyala', tataKecil() || masuk === kini.id);
function masukkan() {
  if (pg.langsung) { masuk = kini.id; nyalakan(); if (main) Tv.main(true); return; }
  if (pg.berikut) { pg.pasang(pg.berikut); pg.hadap(pg.berikut); pg.berikut = null; } pg.tahap = 1; pg.bongkar = 0; nyalakan(); $('app').classList.add('menyisip'); bangunkan(4);
  pg.sisip = { t: 0, kanvas: $('lapis'), slot: () => { const r = $('celah').getBoundingClientRect(), a = $('app').getBoundingClientRect(); return { x: r.left + r.width / 2 - a.left - pg.kotak.x, y: r.top + r.height / 2 - a.top - pg.kotak.y, w: r.width }; },
    usai: () => { $('app').classList.remove('menyisip'); masuk = kini.id; nyalakan(); Mesin.klik(.5); if (main && video()) Tv.main(true); } };
}
function batalSisip() { masuk = null; pg.batalSisip(); $('app').classList.remove('menyisip'); }
function gantiMediaTv() { if (!tvTampil()) return tampilTv(); batalSisip(); if (!tataKecil() && main) Tv.main(false); tampilTv(main); if (main && perluSisip()) masukkan(); }
function tampilTv(akanMain) {
  const v = video() && !lemariTerbuka() && !tundaTv; $('tv').hidden = !v; $('app').classList.toggle('tv', v); $('app').classList.toggle('kecil', v && tataKecil()); $('app').classList.toggle('besar', v && !tataKecil()); $('tv').dataset.media = kini.id;
  if (!v || tataKecil()) batalSisip(); else if (!akanMain && !main && !masuk && !pg.sisip) masuk = kini.id; nyalakan(); const tata = tataKecil() ? 'kecil' : ''; if (tata !== tataLama) { tataLama = tata; ukur(); }
  if (v) $('tonton').href = 'https://www.youtube.com/watch?v=' + laguKini().yt; if (v && !$('atur').hidden && $('app').classList.contains('tutup')) $('buka-atur').click(); bangunkan(4);
}
const GALAT_YT = { 100: 'Video ini sudah tidak ada atau dibuat privat.', 101: 'Pemilik video tidak mengizinkan diputar di luar YouTube.', 150: 'Pemilik video tidak mengizinkan diputar di luar YouTube.', jaringan: 'Tidak tersambung ke YouTube. Cek internetmu.' };
Tv.saat = { main: v => { if (!video() || !v && pg.sisip) return; if (v && (pg.sisip || istirahat || tersembunyi || !tvTampil())) return Tv.main(false); if (v !== main) setMain(v, true); }, selesai: () => { if (video()) berikutnya(true); }, galat: v => { if (!video()) return; pesan(T(GALAT_YT[v] || 'Video ini tidak bisa diputar di sini. Coba tonton di YouTube.'), 7000); setMain(false); },
  durasi: d => { const l = laguKini(); if (!l) return; l.durasi = d; $('total').textContent = menit(d); kirim(); } };
// ---------- album dan lemari ----------
// album yang sedang diputar, atau album pertama yang memuat lagu ini
function milik(l) { if (!l) return null; const a = album.get(albumKini); return a && a.lagu.includes(l.id) ? a : [...album.values()].find(x => x.lagu.includes(l.id)) || null; }
const isiLagu = a => a.lagu.map(i => pustaka.get(i)).filter(Boolean), urutAlbum = () => [...album.values()].sort((a, b) => (a.artis || a.nama).localeCompare(b.artis || b.nama, 'id', { numeric: true }) || a.nama.localeCompare(b.nama, 'id', { numeric: true }));
const ketAlbum = a => a.jenis === 'youtube' ? [a.artis, 'YouTube'].filter(Boolean).join(', ') : [a.artis === a.nama ? '' : a.artis, a.tahun, T(a.jenis === 'podcast' ? '{n} episode' : '{n} lagu', { n: a.lagu.length })].filter(Boolean).join(', ');
let coverKini, tundaMain = 0, giliran = 0;
async function pasangCover() {
  const a = milik(laguKini()), k = a ? JSON.stringify(a) : ''; if (k === coverKini) return; coverKini = k; await lem.pasang(a, a ? isiLagu(a) : []); const c = a && await Sampul.kotak(a); if (k !== coverKini) return;
  MEDIA.forEach(m => { m.sampul = c && c.kanvas; }); if (kini.id === 'cd') label(kini); bangunkan();
}
const lemariTerbuka = () => $('app').classList.contains('lemari');
function lemariUrut() { if (lemariTerbuka()) tampilTajuk(); }
function tampilTajuk() { const a = lem.daftar[lem.sorot]; $('tajuk').hidden = !lemariTerbuka(); $('tajuk').textContent = a ? `${a.nama} · ${ketAlbum(a)}` : lem.daftar.length ? T('{n} album. Klik satu untuk memutarnya.', { n: lem.daftar.length }) : T('Lemari masih kosong. Tambahkan folder musik, satu folder jadi satu album.'); }
function sorot(i) { if (i === lem.sorot) return; lem.sorot = i; $('lihat').classList.toggle('tunjuk', i >= 0); tampilTajuk(); bangunkan(); }
function tandaLemari(v) { $('app').classList.toggle('lemari', v); $('buka-lemari').setAttribute('aria-pressed', v); $('lihat').classList.remove('tunjuk'); tampilTajuk(); tampilTv(); bangunkan(4); }
function bukaLemari() { if (lemariTerbuka()) return; if (video()) setMain(false); setBongkar(false); lem.isiRak(urutAlbum()); tab = 'album'; isiAlbum = null; tampilDaftar(false); tandaLemari(true); Mesin.klik(.3); return lem.simpan('rak'); }
function tutupLemari() { if (!lemariTerbuka()) return; tandaLemari(false); return lem.ambil(); }
async function putarAlbum(id, mulai = 0) {
  const a = album.get(id); if (!a) return; if (!isiLagu(a).length) return pesan(T('Album ini belum ada isinya.')); const g = ++giliran, sama = milik(laguKini())?.id === id && albumKini === id;
  if (sama && !mulai && lemariTerbuka()) { tutupLemari(); if (!main) { tundaTv = video(); tampilTv(); tundaMain = setTimeout(() => setMain(true), jedaMain()); } return; }
  if (sama) { antrean.ganti(isiLagu(a).map(l => l.id), mulai); muat(); setMain(true); return; }
  setMain(false); tundaTv = true; tampilTv(); if (!lemariTerbuka()) { setBongkar(false); bangunkan(6); await lem.simpan('bawah'); if (g !== giliran) return; } // media lama masuk lagi ke wadahnya
  albumKini = id; antrean.ganti(isiLagu(a).map(l => l.id), mulai); muat(); await pasangCover(); if (g !== giliran) return;
  if (lemariTerbuka()) tutupLemari(); else lem.ambil(); Mesin.klik(.4); bangunkan(5); tundaMain = setTimeout(() => setMain(true), jedaMain()); // lagu mulai saat medianya sudah di luar
}
function terimaAlbum(r) { if (!r) return; const dulu = new Map([...pustaka].map(([i, l]) => [i, l.durasi])); r.lagu.forEach(l => { l.durasi = l.durasi || dulu.get(l.id) || 0; }); pustaka = new Map(r.lagu.map(l => [l.id, l])); album = new Map(r.album.map(a => [a.id, a])); if (!album.has(isiAlbum)) isiAlbum = null; if (lemariTerbuka()) { lem.isiRak(urutAlbum()); tampilTajuk(); } pasangCover(); kirim(); }
async function ubahAlbum(u) { terimaAlbum(await aplikasi.ubahAlbum(isiAlbum, u)); tampilDaftar(false); }
async function tampilRincian() {
  const a = tab === 'album' && album.get(isiAlbum); $('rincian').hidden = !a; $('tambah').hidden = !!a; if (!a) return; if (document.activeElement !== $('nama-album')) $('nama-album').value = a.nama; if (document.activeElement !== $('artis-album')) $('artis-album').value = a.artis;
  $('isi-album').hidden = !!a.jenis; $('perbarui').hidden = a.jenis !== 'podcast'; $('hapus-album').textContent = T('Hapus album'); $('hapus-album').dataset.yakin = ''; const c = await Sampul.kotak(a); if (isiAlbum === a.id) $('sampul-kecil').getContext('2d').drawImage(c.kanvas, 0, 0, 176, 176);
}

function muat(pos) {
  ingatPosisi(); const l = laguKini(); idMuat = l?.id; pos = pos ?? (l && posisi[l.id] || 0); posMaya = pos; tahan = 0; if (l?.jenis === 'youtube') { if (main && (tersembunyi || lemariTerbuka())) setMain(false); Mesin.kosong(); Tv.suara(bisu ? 0 : volume * 100); Tv.muat(l.yt, pos, main && (tataKecil() || tvTampil() && masuk === kini.id)); } else Tv.tutup(); if (video()); else if (l) Mesin.muat(l.id, pos); else { Mesin.kosong(); setMain(false); }
  pg.f = l && l.durasi ? pos / l.durasi : 0; label(kini); tampilLagu(); tampilDaftar(); pasangCover(); tampilTv(main); if (main && perluSisip()) masukkan(); bangunkan(3); simpan(); kirim();
}
function setMain(v, dariTv) {
  clearTimeout(tundaMain); if (v) { tundaTv = false; if (video()) { if (lemariTerbuka()) tutupLemari(); if (tersembunyi) aplikasi.kendali('buka'); } tampilTv(true); }
  const sisip = v && perluSisip();
  if (v && !laguKini()) { if (pustaka.size) { antrean.ganti(saring().map(l => l.id), 0); muat(); } else return tambah(false); }
  if (video() && !dariTv && !sisip) Tv.main(v); if (!v) ingatPosisi();
  if (v && !video() && Mesin.el.ended) Mesin.el.currentTime = posMaya = 0;
  if (v !== main) Mesin.klik(.4); main = v; $('main').innerHTML = v ? IKON.jeda : IKON.main; $('main').setAttribute('aria-label', T(v ? 'Jeda' : 'Putar')); if (navigator.mediaSession) navigator.mediaSession.playbackState = v ? 'playing' : 'paused';
  if (sisip && !pg.sisip) masukkan(); bangunkan(3); if (document.hidden) langkah(1); simpan(); kirim();
}
function berikutnya(otomatis) { if (antrean.maju(otomatis)) { muat(); if (document.hidden) langkah(.1); } else { setMain(false); antrean.i = 0; muat(); } }
function sebelumnya() { if (posMaya > 3 && !(laguKini()?.jenis === 'siaran')) loncat(0); else if (antrean.mundur()) muat(); }
function loncat(d) { if (!durasi()) return; const t = Math.max(0, Math.min(d, Math.max(0, durasi() - .2))); posMaya = t; if (video()) Tv.loncat(t); else if (Mesin.el.src) Mesin.el.currentTime = t; bangunkan(); kirim(); }

function saring() { const q = $('cari').value.trim().toLocaleLowerCase(); const s = [...pustaka.values()].filter(l => q || l.jenis !== 'podcast'); return q ? s.filter(l => `${l.judul} ${l.artis} ${l.album}`.toLocaleLowerCase().includes(q)) : s; }
function tampilDaftar(gulung = true) {
  const a = tab === 'antrean', al = tab === 'album', id = antrean.kini?.id; ['antrean', 'album', 'semua'].forEach(t => $('tab-' + t).setAttribute('aria-selected', t === tab)); $('cari').hidden = tab !== 'semua' || !pustaka.size; tampilRincian(); $('bersih').hidden = !a || !antrean.isi.length;
  let n, total;
  if (a) {
    const d = antrean.isi.map((x, i) => ({ lagu: pustaka.get(x.id), kini: i === antrean.i, lewat: i < antrean.i })); n = d.length; total = d.reduce((s, x) => s + (x.lagu.durasi || 0), 0);
    daftar.isi(d, { putar: i => { giliran++; antrean.i = i; muat(); setMain(true); tutupLemari(); }, pindah: (x, y) => { antrean.pindah(x, y); tampilDaftar(false); simpan(); },
      tombol: [{ label: T('Hapus dari antrean'), ikon: POTONG, jalan: i => { const k = antrean.isi[i], kena = antrean.buang(x => x === k); kena ? muat() : (tampilDaftar(false), simpan()); } }] });
    if (gulung && antrean.i >= 0) daftar.gulung(antrean.i);
  } else if (al && album.has(isiAlbum)) {
    const x = album.get(isiAlbum), s = isiLagu(x); n = s.length; total = s.reduce((t, l) => t + (l.durasi || 0), 0);
    daftar.isi(s.map(l => ({ lagu: l, kini: l.id === id })), { putar: i => putarAlbum(x.id, i), pindah: x.jenis ? null : (p, q) => { const u = s.map(l => l.id); u.splice(q, 0, ...u.splice(p, 1)); if (p === q) return tampilDaftar(false); x.lagu = u; tampilDaftar(false); ubahAlbum({ lagu: u }); },
      tombol: x.jenis ? [{ label: T('Putar setelah lagu ini'), ikon: TAMBAH, jalan: i => { const ada = !!laguKini(); antrean.sisip([s[i].id], true); if (!ada) muat(); else simpan(); pesan(T(ada ? 'Diputar setelah lagu ini' : 'Masuk antrean')); } }] : [{ label: T('Keluarkan dari album'), ikon: POTONG, jalan: async i => { const u = s.map(l => l.id); u.splice(i, 1); await ubahAlbum({ lagu: u }); if (albumKini === x.id && milik(laguKini())?.id === x.id) { antrean.buang(k => k.id === s[i].id && k !== antrean.kini); simpan(); } pesan(T('Dikeluarkan dari album. Lagunya tetap ada di Semua lagu.')); } }] });
  } else if (al) {
    const s = urutAlbum(), m = milik(laguKini())?.id; n = s.length; total = 0;
    daftar.isi(s.map(x => ({ lagu: { judul: x.nama, artis: ketAlbum(x) }, kini: x.id === m })), { putar: i => putarAlbum(s[i].id), pindah: null, tombol: [{ label: T('Buka isi album'), ikon: '<path d="M4 5h16v2.500H4zM4 10.700h16v2.600H4zM4 16.500h10V19H4z"/>', jalan: i => { isiAlbum = s[i].id; $('daftar').scrollTop = 0; tampilDaftar(false); } }] });
  } else {
    const s = saring(); n = s.length; total = s.reduce((t, l) => t + (l.durasi || 0), 0);
    daftar.isi(s.map(l => ({ lagu: l, kini: l.id === id })), { putar: i => { giliran++; antrean.ganti(s.map(l => l.id), i); muat(); setMain(true); tutupLemari(); }, pindah: null, tombol: [
      { label: T('Putar setelah lagu ini'), ikon: TAMBAH, jalan: i => { const ada = !!laguKini(); antrean.sisip([s[i].id], true); if (!ada) muat(); else { tampilDaftar(false); simpan(); } pesan(T(ada ? 'Diputar setelah lagu ini' : 'Masuk antrean')); } },
      { label: T('Hapus dari daftar'), ikon: POTONG, jalan: async i => { const l = s[i]; await aplikasi.hapus([l.id]); album.forEach(x => { x.lagu = x.lagu.filter(k => k !== l.id); if (!x.lagu.length) album.delete(x.id); }); const kena = antrean.buang(x => x.id === l.id); pustaka.delete(l.id); kena ? muat() : (tampilDaftar(false), simpan()); pesan(T(jauhkah(l) ? 'Dihapus dari daftar.' : 'Dihapus dari daftar. File aslinya tetap ada.')); } }] });
  }
  kirim(); const mnt = Math.max(1, Math.round(total / 60));
  $('jumlah').textContent = !n ? '' : al && !isiAlbum ? T('{n} album', { n }) : `${T(al && album.get(isiAlbum)?.jenis === 'podcast' ? '{n} episode' : '{n} lagu', { n })}, ${mnt >= 60 ? T('{j} jam {m} menit', { j: Math.floor(mnt / 60), m: mnt % 60 }) : T('{n} menit', { n: mnt })}`;
  $('kosong').hidden = n > 0; $('kosong').classList.toggle('turun', al && !!isiAlbum); if (!n) { const t = !pustaka.size ? ['Rak masih kosong', 'Pilih file atau folder musik di bawah, atau seret langsung ke jendela ini.'] : al && !isiAlbum ? ['Lemari masih kosong', 'Tambahkan folder musik, satu folder jadi satu album.'] : al ? ['Album ini kosong', 'Klik Tambah lagu untuk mengisinya.'] : a ? ['Antrean kosong', 'Buka Semua lagu, lalu klik lagu yang ingin diputar.'] : !$('cari').value.trim() ? ['Belum ada lagu', 'Episode podcast ada di tab Album.'] : ['Tidak ketemu', 'Coba kata lain dari judul, artis, atau album.']; $('kosong-judul').textContent = T(t[0]); $('kosong-teks').textContent = T(t[1]); }
}
async function terima(r, ke) {
  if (!r) return; const kosong = !antrean.isi.length, terbuka = lemariTerbuka(); terimaAlbum(r); if (!r.ditemukan.length) return pesan(T('Tidak ada file musik di sana.'));
  const n = r.baru.length, folder = r.albumBaru.filter(i => i !== 'mixtape'); pesan(n ? T('{n} lagu ditambahkan', { n }) : T('Lagu itu sudah ada di daftar'));
  if (ke) { if (ke === albumKini && milik(laguKini())?.id === ke) { const ada = new Set(antrean.isi.map(x => x.id)); antrean.sisip(r.ditemukan.filter(i => !ada.has(i)), false); simpan(); } return tampilDaftar(false); }
  // folder baru masuk lemari dulu supaya terlihat; satu album pertama langsung diambil dan diputar
  if (folder.length) { await bukaLemari(); sorot(lem.daftar.findIndex(a => a.id === folder[0])); lem.tampakkan(lem.sorot); tampilDaftar(false); if (kosong && r.kena.length === 1) { const g = giliran; setTimeout(() => { if (g === giliran && lemariTerbuka()) putarAlbum(folder[0]); }, tenang ? 0 : 900); } }
  else if (kosong) { antrean.ganti(r.ditemukan, 0); tab = 'antrean'; muat(); setMain(true); } else { if (!terbuka) tab = 'semua'; tampilDaftar(false); }
}
async function tambah(folder, ke) { try { await terima(await aplikasi.pilih(folder, ke), ke); } catch (e) { console.error(e); pesan(T('Lagu gagal ditambahkan. Coba lagi.')); } }

// ---------- tambah dari URL ----------
const GALAT_URL = { 'bukan-tautan': 'Itu belum berupa tautan. Contohnya: https://www.youtube.com/watch?v=…', 'yt-bukan-video': 'Itu tautan YouTube, tapi bukan video. Buka videonya dulu, lalu salin tautannya.', 'yt-dilarang': 'Pemilik video tidak mengizinkan diputar di luar YouTube.', spotify: 'Spotify tidak bisa diputar di sini. Kalau itu podcast, coba tautan dari Apple Podcasts atau RSS-nya.',
  jaringan: 'Tidak tersambung. Cek internetmu, lalu coba lagi.', 'tidak-ada': 'Halamannya tidak ada, atau videonya privat.', ditolak: 'Situs itu menolak dibuka dari aplikasi.', 'podcast-kosong': 'Podcast itu tidak punya episode audio yang bisa diputar.', kebesaran: 'Halaman itu terlalu besar untuk dibaca.', 'tidak-dikenal': 'Tidak ada podcast atau audio di halaman itu. Coba tautan RSS podcastnya.', lain: 'Tautan gagal disimpan. Coba lagi.' };
let nomorUrl = 0;
function formUrl(v) { if (v) panel(true); if (v && tab === 'album' && isiAlbum) { isiAlbum = null; tampilDaftar(false); } nomorUrl++; $('url').hidden = !v; $('tambah-url').setAttribute('aria-expanded', v); $('url-kabar').textContent = ''; $('simpan-url').disabled = false; if (v) { $('alamat').focus(); $('alamat').select(); } else $('alamat').value = ''; }
$('tambah-url').onclick = () => formUrl($('url').hidden); $('batal-url').onclick = () => { formUrl(false); $('tambah-url').focus(); };
$('url').onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); $('batal-url').click(); } };
$('url').onsubmit = async e => {
  e.preventDefault(); const t = $('alamat').value.trim(); if (!t || $('simpan-url').disabled) return; const n = ++nomorUrl; $('simpan-url').disabled = true; $('url-kabar').textContent = T('Membaca tautan…');
  let r; try { r = await aplikasi.tautan(t); } catch (x) { console.error(x); r = { galat: 'lain' }; } if (n === nomorUrl) $('simpan-url').disabled = false;
  if (r.galat) { if (n === nomorUrl) $('url-kabar').textContent = T(GALAT_URL[r.galat] || GALAT_URL.lain); return; }
  if (n === nomorUrl) formUrl(false); await terimaTautan(r);
};
async function terimaTautan(r) {
  terimaAlbum(r); const a = album.get(r.kena[0]); pesan(T(r.baru.length ? '"{judul}" masuk lemari' : '"{judul}" sudah ada di lemari', { judul: pendek(a.nama) })); await bukaLemari(); tab = 'album'; isiAlbum = null; sorot(lem.daftar.findIndex(x => x.id === a.id)); lem.tampakkan(lem.sorot); tampilDaftar(false);
}
$('perbarui').onclick = async () => { const b = $('perbarui'), r = (b.disabled = true, await aplikasi.perbarui(isiAlbum).catch(() => ({ galat: 'lain' }))); b.disabled = false; if (!r) return; if (r.galat) return pesan(T(GALAT_URL[r.galat] || GALAT_URL.lain), 5000); terimaAlbum(r); tampilDaftar(false); pesan(r.baru.length ? T('{n} episode baru', { n: r.baru.length }) : T('Belum ada episode baru')); };

Mesin.el.addEventListener('ended', () => berikutnya(true));
Mesin.el.addEventListener('playing', () => { gagal = 0; });
Mesin.el.addEventListener('durationchange', () => { const l = laguKini(); if (l && Number.isFinite(Mesin.nyata)) { const beda = Math.floor(l.durasi) !== Math.floor(Mesin.nyata); l.durasi = Mesin.nyata; if (beda) label(kini); $('total').textContent = menit(Mesin.nyata); kirim(); } });
Mesin.el.addEventListener('error', () => {
  const l = laguKini(); if (!l || !Mesin.el.src) return; if (jauhkah(l)) { pesan(T('"{judul}" tidak bisa diputar. Cek internetmu, lalu coba lagi.', { judul: pendek(l.judul) }), 6000); return setMain(false); } pesan(T('"{judul}" tidak bisa diputar. File mungkin dipindah atau rusak.', { judul: pendek(l.judul) }), 6000);
  if (!main) return; if (++gagal >= antrean.isi.length || antrean.ulang === 'satu') { gagal = 0; setMain(false); } else berikutnya(false);
});

// ---------- kendali ----------
$('main').onclick = () => setMain(!main);
[['mundur', -1, sebelumnya], ['maju', 1, () => berikutnya(false)]].forEach(([id, a, klik]) => {
  const b = $(id); let t, lama = false;
  const lepas = () => { clearTimeout(t); if (tahan === a) { tahan = 0; loncat(posMaya); Mesin.klik(.3); } };
  b.onpointerdown = e => { if (e.button) return; b.setPointerCapture(e.pointerId); lama = false; t = setTimeout(() => { if (!laguKini() || video() || !durasi()) return; lama = true; posMaya = Mesin.el.currentTime; tahan = a; bangunkan(60); }, 350); };
  b.onpointerup = b.onpointercancel = lepas; b.onclick = () => { if (lama) lama = false; else klik(); };
});
$('geser').oninput = e => { menggeser = true; posMaya = e.target.value / 1000 * durasi(); bangunkan(); }; $('geser').onchange = () => { menggeser = false; loncat(posMaya); };
const tampilVolume = () => { $('volume').value = volume * 100; $('volume').style.setProperty('--p', volume * 100 + '%'); const b = bisu || !volume; $('bisu').innerHTML = b ? IKON.bisu : IKON.suara; $('bisu').setAttribute('aria-pressed', bisu); $('bisu').setAttribute('aria-label', T(bisu ? 'Bunyikan' : 'Bisukan')); Mesin.volume = volume; Mesin.bisu = bisu; Tv.suara(bisu ? 0 : Math.round(volume * 100)); kirim(); };
const setVolume = v => { volume = Math.max(0, Math.min(1, v)); bisu = false; tampilVolume(); simpan(); };
$('volume').oninput = e => setVolume(e.target.value / 100); $('bisu').onclick = () => { bisu = !bisu; tampilVolume(); }; $('suara').addEventListener('wheel', e => setVolume(volume - Math.sign(e.deltaY) * .02), { passive: true });
const tampilUrut = () => { $('acak').setAttribute('aria-pressed', antrean.acak); const u = antrean.ulang, t = T({ tidak: 'Ulangi: mati', semua: 'Ulangi semua', satu: 'Ulangi satu lagu' }[u]); $('ulang').innerHTML = u === 'satu' ? IKON.satu : IKON.ulang; $('ulang').setAttribute('aria-pressed', u !== 'tidak'); $('ulang').title = t; $('ulang').setAttribute('aria-label', t); };
$('acak').onclick = () => { antrean.setAcak(!antrean.acak); tampilUrut(); tampilDaftar(); simpan(); };
$('ulang').onclick = () => { antrean.ulang = { tidak: 'semua', semua: 'satu', satu: 'tidak' }[antrean.ulang]; tampilUrut(); pesan($('ulang').title, 1500); simpan(); };
$('efek').onclick = () => { efek = !efek; Mesin.efek = efek; $('efek').setAttribute('aria-pressed', efek); pesan(T(efek ? 'Karakter suara media menyala' : 'Suara asli tanpa efek'), 1800); simpan(); };
$('laju').onclick = () => { kini.iLaju = (kini.iLaju + 1) % kini.laju.length; tampilLaju(); Mesin.klik(.3); };
$('bongkar').onclick = () => setBongkar(!pg.tBongkar, true);
$('balik').onclick = () => { if (rot.bebas) { rot.tx = kini.putar[0]; rot.ty = Math.round((rot.y - kini.putar[1]) / Math.PI) * Math.PI + kini.putar[1]; } rot.ty += Math.PI; rot.bebas = false; Mesin.klik(.3); bangunkan(); };
$('tab-antrean').onclick = () => { tab = 'antrean'; tampilDaftar(); }; $('tab-album').onclick = () => { tab = 'album'; isiAlbum = null; $('daftar').scrollTop = 0; tampilDaftar(false); }; $('tab-semua').onclick = () => { tab = 'semua'; $('daftar').scrollTop = 0; tampilDaftar(false); }; $('cari').oninput = () => { $('daftar').scrollTop = 0; tampilDaftar(false); };
$('bersih').onclick = () => { setMain(false); antrean.ganti([]); muat(); }; $('tambah-file').onclick = () => tambah(false); $('tambah-folder').onclick = () => tambah(true);
$('buka-lemari').onclick = () => { if (lemariTerbuka()) { giliran++; tutupLemari(); } else bukaLemari(); };
$('kembali').onclick = () => { isiAlbum = null; tampilDaftar(false); }; $('putar-album').onclick = () => putarAlbum(isiAlbum); $('isi-album').onclick = () => tambah(false, isiAlbum);
$('ganti-sampul').onclick = async () => { const r = await aplikasi.pilihSampul(isiAlbum); if (r) { terimaAlbum(r); tampilDaftar(false); } };
$('nama-album').onchange = e => ubahAlbum({ nama: e.target.value }); $('artis-album').onchange = e => ubahAlbum({ artis: e.target.value }); [$('nama-album'), $('artis-album')].forEach(e => { e.onkeydown = v => { if (v.key === 'Enter') e.blur(); }; });
$('hapus-album').onclick = async e => {
  const b = e.currentTarget; if (!b.dataset.yakin) { b.dataset.yakin = 1; b.textContent = T('Yakin hapus?'); setTimeout(() => { b.dataset.yakin = ''; b.textContent = T('Hapus album'); }, 3500); return; }
  const jenis = album.get(isiAlbum)?.jenis, r = await aplikasi.hapusAlbum(isiAlbum); terimaAlbum(r); const kena = antrean.buang(x => !pustaka.has(x.id)); kena ? (setMain(false), muat()) : tampilDaftar(false); pesan(T(jenis ? 'Dihapus dari lemari.' : 'Album dihapus dari lemari. File aslinya tetap ada.'));
};
const panel = v => { $('app').classList.toggle('tutup', !v); $('buka-panel').setAttribute('aria-pressed', v); simpan(); }; $('buka-panel').onclick = () => panel($('app').classList.contains('tutup'));
const cari = () => { panel(true); tab = 'semua'; tampilDaftar(false); $('cari').focus(); $('cari').select(); };
aplikasi.saatPerintah((n, isi) => ({ main: () => setMain(!main), berikut: () => berikutnya(false), sebelum: sebelumnya, 'tambah-file': () => tambah(false), 'tambah-folder': () => tambah(true), loncat: () => loncat(+isi || 0), volume: () => setVolume(+isi || 0), istirahat: () => { istirahat = !!isi; if (isi && video()) setMain(false); bangunkan(); }, sembunyi: () => { tersembunyi = !!isi; if (isi && video()) setMain(false); }, segar: () => { terimaAlbum(isi); tampilDaftar(false); tampilLagu(); }, 'tambah-url': () => formUrl(true), pilihan: () => tampilAtur(isi), cari, lemari: () => $('buka-lemari').click(), panel: () => $('buka-panel').click(), kemajuan: () => pesan(T('Membaca lagu {a} dari {b}', { a: isi[0], b: isi[1] }), 0), bahasa: () => gantiBahasa(isi) })[n]?.());
if (navigator.mediaSession) Object.entries({ play: () => setMain(true), pause: () => setMain(false), nexttrack: () => berikutnya(false), previoustrack: sebelumnya, seekto: d => loncat(d.seekTime) }).forEach(([k, f]) => navigator.mediaSession.setActionHandler(k, f));
// setelah diklik dengan mouse, tombol melepas fokus supaya spasi selalu berarti main atau jeda
addEventListener('click', e => { if (e.detail) e.target.closest('button')?.blur(); }, true);
addEventListener('keydown', e => {
  const tag = e.target.tagName, teks = tag === 'INPUT' && ['search', 'text'].includes(e.target.type); bangunkan(); if (teks) { if (e.key === 'Escape') { if (e.target === $('cari')) $('cari').value = ''; e.target.blur(); tampilDaftar(false); } return; }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (lemariTerbuka() && tag !== 'INPUT' && tag !== 'SELECT') {
    if (e.key === 'Escape') { giliran++; return tutupLemari(); } const n = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: lem.per, ArrowUp: -lem.per }[e.key], u = lem.daftar.length;
    if (n && u) { e.preventDefault(); const i = lem.sorot < 0 ? 0 : lem.sorot + n; if (i >= 0 && i < u) { sorot(i); lem.tampakkan(i); } return; } if (e.key === 'Enter' && tag !== 'BUTTON' && lem.sorot >= 0) return putarAlbum(lem.daftar[lem.sorot].id);
  }
  const geser = tag === 'INPUT' || tag === 'SELECT';
  if (e.key === ' ' && tag !== 'BUTTON' && tag !== 'SELECT' && e.target.type !== 'checkbox') { e.preventDefault(); setMain(!main); } else if (!geser && e.key === 'ArrowRight') loncat(posMaya + 5); else if (!geser && e.key === 'ArrowLeft') loncat(posMaya - 5);
  else if (!geser && e.key === 'ArrowUp') { e.preventDefault(); setVolume(volume + .05); } else if (!geser && e.key === 'ArrowDown') { e.preventDefault(); setVolume(volume - .05); } else if (MEDIA[e.key - 1]) pilih(MEDIA[e.key - 1]);
});
let dalam = 0; const adaFile = e => [...e.dataTransfer.types].includes('Files');
addEventListener('dragenter', e => { if (adaFile(e)) { dalam++; $('jatuh').hidden = false; } }); addEventListener('dragleave', e => { if (adaFile(e) && --dalam <= 0) { dalam = 0; $('jatuh').hidden = true; } }); addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', async e => { e.preventDefault(); dalam = 0; $('jatuh').hidden = true; const f = [...e.dataTransfer.files]; if (f.length) try { { const ke = tab === 'album' && isiAlbum || undefined; await terima(await aplikasi.tambah(f, ke), ke); } } catch (x) { console.error(x); pesan(T('Lagu gagal ditambahkan. Coba lagi.')); } });

const lihat = $('lihat'); let jauh = 0, letak = null;
const titik = e => { const r = $('app').getBoundingClientRect(); return lem.cari(e.clientX - r.left, e.clientY - r.top); };
lihat.onpointerleave = () => { if (lemariTerbuka()) sorot(-1); };
lihat.onclick = e => { if (!lemariTerbuka() || !lem.buka || lem.sibuk) return; const i = titik(e); if (i >= 0) { sorot(i); putarAlbum(lem.daftar[i].id); } };
lihat.onpointerdown = e => { if (e.button || lemariTerbuka()) return; lihat.setPointerCapture(e.pointerId); letak = [e.clientX, e.clientY]; jauh = 0; rot.seret = rot.bebas = true; rot.vx = rot.vy = 0; };
lihat.onpointermove = e => { if (lemariTerbuka()) { if (!lem.sibuk) sorot(titik(e)); return; } if (!letak) return; const dx = e.clientX - letak[0], dy = e.clientY - letak[1]; letak = [e.clientX, e.clientY]; jauh += Math.abs(dx) + Math.abs(dy); if (jauh < 6) return; rot.y += dx * .009; rot.x = Math.max(-1.4, Math.min(1.4, rot.x + dy * .007)); rot.vy = dx * .54; rot.vx = dy * .42; bangunkan(); };
lihat.onpointerup = lihat.onpointercancel = e => { if (!letak) return; letak = null; rot.seret = false; if (e.type === 'pointerup' && jauh < 6) { rot.bebas = false; setMain(!main); } };
lihat.addEventListener('wheel', e => { e.preventDefault(); if (lemariTerbuka()) { lem.geserGulir(e.deltaY * .03); sorot(titik(e)); bangunkan(); return; } pg.tZoom = Math.max(.6, Math.min(2.6, pg.tZoom * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)))); bangunkan(); }, { passive: false });

// ---------- pengaturan ----------
const tampilAtur = a => { $('atur-kapsul').checked = a.kapsul; $('atur-standby').value = a.standby; };
Object.entries(Bahasa.nama).forEach(([k, n]) => $('atur-bahasa').add(new Option(n, k))); $('atur-bahasa').value = atur.bahasa || 'auto';
function gantiBahasa(k) {
  Bahasa.pakai(k); Bahasa.halaman(); if (!laguKini()) MEDIA.forEach(label); else label(kini);
  MEDIA.forEach(m => { $('rak-' + m.id).lastChild.textContent = T(m.nama); }); tampilMedia(); tampilLagu(); tampilDaftar(false); lem.susun(); tampilTajuk(); tampilUrut(); tampilVolume(); $('main').setAttribute('aria-label', T(main ? 'Jeda' : 'Putar')); $('bongkar').textContent = T(pg.tBongkar ? 'Rakit' : 'Bongkar'); bangunkan();
}
tampilAtur({ kapsul: atur.kapsul ?? true, standby: atur.standby ?? 5 });
$('buka-atur').onclick = () => { const v = $('atur').hidden; if (v && tvTampil()) panel(true); $('atur').hidden = !v; $('buka-atur').setAttribute('aria-expanded', v); };
addEventListener('pointerdown', e => { if (!$('atur').hidden && !e.target.closest('#atur,#buka-atur')) $('buka-atur').click(); });
$('atur').onkeydown = e => { if (e.key === 'Escape') { $('buka-atur').click(); $('buka-atur').focus(); } };
$('atur-kapsul').onchange = $('atur-standby').onchange = $('atur-bahasa').onchange = () => aplikasi.pilihan({ kapsul: $('atur-kapsul').checked, standby: +$('atur-standby').value, bahasa: $('atur-bahasa').value });
$('standby').onclick = () => aplikasi.kendali('standby');

// ---------- putaran utama ----------
// laju naik turun berangsur seperti motor sungguhan; dipisah dari gambar supaya tetap jalan saat jendela tersembunyi
function langkah(dt) {
  const d = durasi();
  if (tahan) { posMaya = Math.max(0, Math.min(d - .3, posMaya + tahan * Math.max(12, d / 14) * dt)); laju = tahan * 7; }
  else { const t = main && laguKini() ? kini.laju[kini.iLaju][1] : 0; laju = Math.abs(laju) > 4 ? t * .5 : laju + (t - laju) * (1 - Math.exp(-dt * kini.inersia)); if (!t && laju < .07) laju = 0; else if (Math.abs(t - laju) < .004) laju = t; if (!menggeser) posMaya = (video() ? Tv.waktu : Mesin.el.currentTime) || 0; }
  Mesin.sinkron(Math.max(0, laju), tahan !== 0);
}
let lalu = performance.now(), tk = '';
// jendela yang tertutup jendela lain juga berhenti menggambar, jadi yang diperiksa adalah kapan terakhir menggambar
setInterval(() => { if (document.hidden || performance.now() - lalu > 400) langkah(.25); }, 250);
function bingkai(t) {
  requestAnimationFrame(bingkai); const dt = Math.min(.05, Math.max(0, (t - lalu) / 1000)); lalu = t; langkah(dt);
  if (istirahat || (!laju && !main && t > segar && pg.tahap >= 1 && !pg.minta && !lem.sibuk)) return; // tidak perlu menggambar, hemat baterai
  const d = durasi(), f = d ? posMaya / d : 0;
  pg.hanyaLatar = tvBesar() && !pg.sisip; if (!pg.hanyaLatar || t < segar) { if (pg.minta) { const m = pg.terpasang; pg.potret(pg.minta, pg.minta.potret); pg.minta = null; ukur(); pg.pasang(m); }
  pg.gambar(dt, { laju, f, keras: Mesin.kekuatan(), cepat: tahan !== 0, aktif: kini }); }
  $('info').classList.toggle('sembunyi', lem.sibuk);
  if (!menggeser) $('geser').value = f * 1000; $('geser').style.setProperty('--p', f * 100 + '%'); const x = menit(posMaya); if (x !== tk) $('kini').textContent = tk = x;
}

// ---------- mulai ----------
if (atur.panel === false) panel(false);
Mesin.karakter(kini.id); Mesin.efek = efek; $('efek').setAttribute('aria-pressed', efek); $('main').innerHTML = IKON.main; tampilVolume(); tampilUrut(); tampilMedia();
pg.warna(kini, true);
await Promise.all([document.fonts.load('40px "Bowlby One"'), document.fonts.load('600 40px "Familjen Grotesk"')]).catch(() => {});
MEDIA.forEach(m => { pg.bangun(m); pg.potret(m, m.potret); }); pg.pasang(kini); lem.media(kini); pg.hadap(kini, tenang ? 0 : -1.6); siap = true; muat(antrean.kini ? atur.pos || 0 : 0); ukur();
new ResizeObserver(ukur).observe($('lihat')); requestAnimationFrame(bingkai);
})();
