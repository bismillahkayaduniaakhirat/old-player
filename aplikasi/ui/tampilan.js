(async () => {
const $ = i => document.getElementById(i), tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
const svg = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const IKON = { main: svg('M6 3v18l15-9z'), jeda: svg('M5 3h5v18H5zM14 3h5v18h-5z'), suara: svg('M3 9v6h4l6 5V4L7 9zM16 8a5 5 0 0 1 0 8zM16 4a9 9 0 0 1 0 16v-2a7 7 0 0 0 0-12z'), bisu: svg('M3 9v6h4l6 5V4L7 9zM15 9l2-1 5 7-2 1zM20 8l2 1-5 7-2-1z'),
  ulang: svg('M17 1l5 4.500-5 4.500V7H6v5H3V6.500L5.500 4H17zM7 23l-5-4.500L7 14v3h11v-5h3v5.500L18.500 20H7z'), satu: svg('M17 1l5 4.500-5 4.500V7H6v5H3V6.500L5.500 4H17zM7 23l-5-4.500L7 14v3h11v-5h3v5.500L18.500 20H7zM11 9h2.200v6H11v-3.800H9.800V9.800z') };
const POTONG = '<path d="M5.500 4L12 10.500 18.500 4 20 5.500 13.500 12l6.500 6.500-1.500 1.500L12 13.500 5.500 20 4 18.500 10.500 12 4 5.500z"/>', TAMBAH = '<path d="M10.700 4h2.600v6.700H20v2.600h-6.700V20h-2.600v-6.700H4v-2.600h6.700z"/>';
document.documentElement.classList.toggle('mac', aplikasi.mac);

const awal = await aplikasi.ambil(), atur = awal.atur || {};
Bahasa.pakai(awal.bahasa); Bahasa.halaman();
let pustaka = new Map(awal.lagu.map(l => [l.id, l]));
const antrean = new Antrean(), daftar = new Daftar($('daftar'), $('ruang'));
antrean.ulang = atur.ulang || 'tidak';
{ const ids = (atur.antrean || []).filter(i => pustaka.has(i)); if (ids.length) { antrean.ganti(ids, 0); const n = ids.indexOf(atur.lagu); antrean.i = n < 0 ? 0 : n; } antrean.acak = !!atur.acak; }

MEDIA.forEach(m => { m.judul = 'Putaran Lama'; m.oleh = T('Belum ada lagu'); m.iLaju = 0; if (atur.kulit && m.pilihan.includes(atur.kulit[m.id])) m.kulit = atur.kulit[m.id]; });
let kini = MEDIA.find(m => m.id === atur.media) || MEDIA.find(m => m.id === 'kaset');
let main = false, laju = 0, tahan = 0, posMaya = 0, menggeser = false, volume = atur.volume ?? .8, bisu = false, efek = atur.efek ?? true, tab = antrean.isi.length || !pustaka.size ? 'antrean' : 'semua', gagal = 0;
let segar = 0, istirahat = false;
const bangunkan = (d = 2.5) => { segar = Math.max(segar, performance.now() + d * 1000); };
const laguKini = () => antrean.kini && pustaka.get(antrean.kini.id);
const durasi = () => Number.isFinite(Mesin.nyata) && Mesin.nyata > 0 ? Mesin.nyata : laguKini()?.durasi || 0;

// ---------- simpan ----------
let tundaSimpan; const simpan = () => { clearTimeout(tundaSimpan); tundaSimpan = setTimeout(simpanSekarang, 500); };
function simpanSekarang() { aplikasi.atur({ antrean: antrean.isi.map(x => x.id), lagu: antrean.kini?.id, pos: Mesin.el.currentTime || 0, acak: antrean.acak, ulang: antrean.ulang, media: kini.id, volume, efek, kulit: Object.fromEntries(MEDIA.map(m => [m.id, m.kulit])), panel: !$('app').classList.contains('tutup') }); }
setInterval(() => { if (main) simpanSekarang(); }, 10000); addEventListener('beforeunload', simpanSekarang);
let tundaPesan; const pesan = (t, lama = 3500) => { $('pesan').textContent = t; clearTimeout(tundaPesan); if (lama) tundaPesan = setTimeout(() => { $('pesan').textContent = ''; }, lama); };

// ---------- 3D ----------
const pg = new Panggung($('kanvas'), tenang), rot = pg.rot, label = m => labelLagu(m, laguKini());
const rak = $('rak');
MEDIA.forEach(m => { const b = document.createElement('button'), c = document.createElement('canvas'); b.type = 'button'; b.id = 'rak-' + m.id; c.width = 198; c.height = 150; c.setAttribute('aria-hidden', 'true'); b.append(c, T(m.nama)); b.onclick = () => pilih(m); rak.append(b); m.potret = c; });
function ukur() {
  const a = $('app').getBoundingClientRect(), v = $('lihat').getBoundingClientRect(), k = v.width < 640;
  pg.ukur(Math.round(a.width), Math.round(a.height), { x: v.left + v.width * (k ? .6 : .55), y: v.top + v.height / 2, w: v.width * (k ? .74 : .88), h: v.height }); bangunkan();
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
  if (m === kini) return; const arah = MEDIA.indexOf(m) > MEDIA.indexOf(kini) ? 1 : -1; Mesin.klik(.4); kini = m; label(m); pg.ganti(m, arah); setBongkar(false); Mesin.karakter(m.id); tampilMedia(); bangunkan(); simpan(); kirim();
}
function setBongkar(v, putarBalik) {
  pg.tBongkar = v ? 1 : 0; $('bongkar').setAttribute('aria-pressed', v); $('bongkar').textContent = T(v ? 'Rakit' : 'Bongkar'); if (!putarBalik) return;
  const g = kini.id === 'gramofon'; rot.ty = v && !g ? Math.sign(kini.putar[1]) * .8 : kini.putar[1]; rot.tx = v ? g ? .3 : kini.id === 'piringan' ? -.95 : .2 : kini.putar[0]; rot.y = ((rot.y + Math.PI) % TAU + TAU) % TAU - Math.PI; rot.bebas = false; Mesin.klik(.4); bangunkan();
}

// ---------- kabar untuk kapsul dan standby ----------
let siap = false;
function kirim() {
  if (!siap) return; const l = laguKini(), b = antrean.isi[antrean.i + 1] || (antrean.ulang === 'semua' ? antrean.isi[0] : null), n = b && pustaka.get(b.id), r = x => x ? { judul: x.judul, artis: x.artis, album: x.album, durasi: x.durasi } : null;
  aplikasi.kabar({ lagu: r(l), berikut: r(n), main, pos: posMaya, dur: durasi(), laju: main ? kini.laju[kini.iLaju][1] : 0, media: kini.id, kulit: kini.kulit, volume: bisu ? 0 : volume });
}
setInterval(() => { if (main) kirim(); }, 1000);
setInterval(() => { if (main) aplikasi.keras(Mesin.kekuatan()); }, 100);

// ---------- lagu dan antrean ----------
function tampilLagu() {
  const l = laguKini(); $('judul').textContent = l ? l.judul : T('Belum ada lagu'); $('artis').textContent = l ? [l.artis || T('Artis tidak diketahui'), l.album].filter(Boolean).join(', ') : T('Tambahkan lagu untuk mulai memutar');
  $('total').textContent = menit(durasi()); $('geser').disabled = !l; document.title = l ? `${l.judul} · Putaran Lama` : 'Putaran Lama';
  if (navigator.mediaSession) navigator.mediaSession.metadata = l ? new MediaMetadata({ title: l.judul, artist: l.artis, album: l.album }) : null;
}
function muat(pos = 0) {
  const l = laguKini(); posMaya = pos; tahan = 0; if (l) Mesin.muat(l.id, pos); else { Mesin.kosong(); setMain(false); }
  pg.f = l && l.durasi ? pos / l.durasi : 0; label(kini); tampilLagu(); tampilDaftar(); bangunkan(3); simpan(); kirim();
}
function setMain(v) {
  if (v && !laguKini()) { if (pustaka.size) { antrean.ganti([...pustaka.keys()], 0); muat(); } else return tambah(false); }
  if (v && Mesin.el.ended) Mesin.el.currentTime = posMaya = 0;
  if (v !== main) Mesin.klik(.4); main = v; $('main').innerHTML = v ? IKON.jeda : IKON.main; $('main').setAttribute('aria-label', T(v ? 'Jeda' : 'Putar')); if (navigator.mediaSession) navigator.mediaSession.playbackState = v ? 'playing' : 'paused';
  bangunkan(3); if (document.hidden) langkah(1); simpan(); kirim();
}
function berikutnya(otomatis) { if (antrean.maju(otomatis)) { muat(); if (document.hidden) langkah(.1); } else { setMain(false); antrean.i = 0; muat(); } }
function sebelumnya() { if (Mesin.el.currentTime > 3) loncat(0); else if (antrean.mundur()) muat(); }
function loncat(d) { const t = Math.max(0, Math.min(d, Math.max(0, durasi() - .2))); posMaya = t; if (Mesin.el.src) Mesin.el.currentTime = t; bangunkan(); kirim(); }

function saring() { const q = $('cari').value.trim().toLocaleLowerCase(); const s = [...pustaka.values()]; return q ? s.filter(l => `${l.judul} ${l.artis} ${l.album}`.toLocaleLowerCase().includes(q)) : s; }
function tampilDaftar(gulung = true) {
  const a = tab === 'antrean', id = antrean.kini?.id; $('tab-antrean').setAttribute('aria-selected', a); $('tab-semua').setAttribute('aria-selected', !a); $('cari').hidden = a || !pustaka.size; $('bersih').hidden = !a || !antrean.isi.length;
  let n, total;
  if (a) {
    const d = antrean.isi.map((x, i) => ({ lagu: pustaka.get(x.id), kini: i === antrean.i, lewat: i < antrean.i })); n = d.length; total = d.reduce((s, x) => s + (x.lagu.durasi || 0), 0);
    daftar.isi(d, { putar: i => { antrean.i = i; muat(); setMain(true); }, pindah: (x, y) => { antrean.pindah(x, y); tampilDaftar(false); simpan(); },
      tombol: [{ label: T('Hapus dari antrean'), ikon: POTONG, jalan: i => { const k = antrean.isi[i], kena = antrean.buang(x => x === k); kena ? muat() : (tampilDaftar(false), simpan()); } }] });
    if (gulung && antrean.i >= 0) daftar.gulung(antrean.i);
  } else {
    const s = saring(); n = s.length; total = s.reduce((t, l) => t + (l.durasi || 0), 0);
    daftar.isi(s.map(l => ({ lagu: l, kini: l.id === id })), { putar: i => { antrean.ganti(s.map(l => l.id), i); muat(); setMain(true); }, pindah: null, tombol: [
      { label: T('Putar setelah lagu ini'), ikon: TAMBAH, jalan: i => { const ada = !!laguKini(); antrean.sisip([s[i].id], true); if (!ada) muat(); else { tampilDaftar(false); simpan(); } pesan(T(ada ? 'Diputar setelah lagu ini' : 'Masuk antrean')); } },
      { label: T('Hapus dari daftar'), ikon: POTONG, jalan: async i => { const l = s[i]; await aplikasi.hapus([l.id]); const kena = antrean.buang(x => x.id === l.id); pustaka.delete(l.id); kena ? muat() : (tampilDaftar(false), simpan()); pesan(T('Dihapus dari daftar. File aslinya tetap ada.')); } }] });
  }
  kirim(); const mnt = Math.max(1, Math.round(total / 60));
  $('jumlah').textContent = n ? `${T('{n} lagu', { n })}, ${mnt >= 60 ? T('{j} jam {m} menit', { j: Math.floor(mnt / 60), m: mnt % 60 }) : T('{n} menit', { n: mnt })}` : '';
  $('kosong').hidden = n > 0; if (!n) { const t = !pustaka.size ? ['Rak masih kosong', 'Pilih file atau folder musik di bawah, atau seret langsung ke jendela ini.'] : a ? ['Antrean kosong', 'Buka Semua lagu, lalu klik lagu yang ingin diputar.'] : ['Tidak ketemu', 'Coba kata lain dari judul, artis, atau album.']; $('kosong-judul').textContent = T(t[0]); $('kosong-teks').textContent = T(t[1]); }
}
function terima(r) {
  if (!r) return; pustaka = new Map(r.lagu.map(l => [l.id, l])); if (!r.ditemukan.length) return pesan(T('Tidak ada file musik di sana.'));
  const n = r.baru.length, kosong = !antrean.isi.length; pesan(n ? T('{n} lagu ditambahkan', { n }) : T('Lagu itu sudah ada di daftar'));
  if (kosong) { antrean.ganti(r.ditemukan, 0); tab = 'antrean'; muat(); setMain(true); } else { tab = 'semua'; tampilDaftar(false); }
}
async function tambah(folder) { try { terima(await aplikasi.pilih(folder)); } catch (e) { console.error(e); pesan(T('Lagu gagal ditambahkan. Coba lagi.')); } }

Mesin.el.addEventListener('ended', () => berikutnya(true));
Mesin.el.addEventListener('playing', () => { gagal = 0; });
Mesin.el.addEventListener('durationchange', () => { const l = laguKini(); if (l && Number.isFinite(Mesin.nyata)) { const beda = Math.floor(l.durasi) !== Math.floor(Mesin.nyata); l.durasi = Mesin.nyata; if (beda) label(kini); $('total').textContent = menit(Mesin.nyata); kirim(); } });
Mesin.el.addEventListener('error', () => {
  const l = laguKini(); if (!l || !Mesin.el.src) return; pesan(T('"{judul}" tidak bisa diputar. File mungkin dipindah atau rusak.', { judul: pendek(l.judul) }), 6000);
  if (!main) return; if (++gagal >= antrean.isi.length || antrean.ulang === 'satu') { gagal = 0; setMain(false); } else berikutnya(false);
});

// ---------- kendali ----------
$('main').onclick = () => setMain(!main);
[['mundur', -1, sebelumnya], ['maju', 1, () => berikutnya(false)]].forEach(([id, a, klik]) => {
  const b = $(id); let t, lama = false;
  const lepas = () => { clearTimeout(t); if (tahan === a) { tahan = 0; loncat(posMaya); Mesin.klik(.3); } };
  b.onpointerdown = e => { if (e.button) return; b.setPointerCapture(e.pointerId); lama = false; t = setTimeout(() => { if (!laguKini()) return; lama = true; posMaya = Mesin.el.currentTime; tahan = a; bangunkan(60); }, 350); };
  b.onpointerup = b.onpointercancel = lepas; b.onclick = () => { if (lama) lama = false; else klik(); };
});
$('geser').oninput = e => { menggeser = true; posMaya = e.target.value / 1000 * durasi(); bangunkan(); }; $('geser').onchange = () => { menggeser = false; loncat(posMaya); };
const tampilVolume = () => { $('volume').value = volume * 100; $('volume').style.setProperty('--p', volume * 100 + '%'); const b = bisu || !volume; $('bisu').innerHTML = b ? IKON.bisu : IKON.suara; $('bisu').setAttribute('aria-pressed', bisu); $('bisu').setAttribute('aria-label', T(bisu ? 'Bunyikan' : 'Bisukan')); Mesin.volume = volume; Mesin.bisu = bisu; kirim(); };
const setVolume = v => { volume = Math.max(0, Math.min(1, v)); bisu = false; tampilVolume(); simpan(); };
$('volume').oninput = e => setVolume(e.target.value / 100); $('bisu').onclick = () => { bisu = !bisu; tampilVolume(); }; $('suara').addEventListener('wheel', e => setVolume(volume - Math.sign(e.deltaY) * .02), { passive: true });
const tampilUrut = () => { $('acak').setAttribute('aria-pressed', antrean.acak); const u = antrean.ulang, t = T({ tidak: 'Ulangi: mati', semua: 'Ulangi semua', satu: 'Ulangi satu lagu' }[u]); $('ulang').innerHTML = u === 'satu' ? IKON.satu : IKON.ulang; $('ulang').setAttribute('aria-pressed', u !== 'tidak'); $('ulang').title = t; $('ulang').setAttribute('aria-label', t); };
$('acak').onclick = () => { antrean.setAcak(!antrean.acak); tampilUrut(); tampilDaftar(); simpan(); };
$('ulang').onclick = () => { antrean.ulang = { tidak: 'semua', semua: 'satu', satu: 'tidak' }[antrean.ulang]; tampilUrut(); pesan($('ulang').title, 1500); simpan(); };
$('efek').onclick = () => { efek = !efek; Mesin.efek = efek; $('efek').setAttribute('aria-pressed', efek); pesan(T(efek ? 'Karakter suara media menyala' : 'Suara asli tanpa efek'), 1800); simpan(); };
$('laju').onclick = () => { kini.iLaju = (kini.iLaju + 1) % kini.laju.length; tampilLaju(); Mesin.klik(.3); };
$('bongkar').onclick = () => setBongkar(!pg.tBongkar, true);
$('balik').onclick = () => { if (rot.bebas) { rot.tx = kini.putar[0]; rot.ty = Math.round((rot.y - kini.putar[1]) / Math.PI) * Math.PI + kini.putar[1]; } rot.ty += Math.PI; rot.bebas = false; Mesin.klik(.3); bangunkan(); };
$('tab-antrean').onclick = () => { tab = 'antrean'; tampilDaftar(); }; $('tab-semua').onclick = () => { tab = 'semua'; $('daftar').scrollTop = 0; tampilDaftar(false); }; $('cari').oninput = () => { $('daftar').scrollTop = 0; tampilDaftar(false); };
$('bersih').onclick = () => { setMain(false); antrean.ganti([]); muat(); }; $('tambah-file').onclick = () => tambah(false); $('tambah-folder').onclick = () => tambah(true);
const panel = v => { $('app').classList.toggle('tutup', !v); $('buka-panel').setAttribute('aria-pressed', v); simpan(); }; $('buka-panel').onclick = () => panel($('app').classList.contains('tutup'));
const cari = () => { panel(true); tab = 'semua'; tampilDaftar(false); $('cari').focus(); $('cari').select(); };
aplikasi.saatPerintah((n, isi) => ({ main: () => setMain(!main), berikut: () => berikutnya(false), sebelum: sebelumnya, 'tambah-file': () => tambah(false), 'tambah-folder': () => tambah(true), loncat: () => loncat(+isi || 0), volume: () => setVolume(+isi || 0), istirahat: () => { istirahat = !!isi; bangunkan(); }, pilihan: () => tampilAtur(isi), cari, panel: () => $('buka-panel').click(), kemajuan: () => pesan(T('Membaca lagu {a} dari {b}', { a: isi[0], b: isi[1] }), 0), bahasa: () => gantiBahasa(isi) })[n]?.());
if (navigator.mediaSession) Object.entries({ play: () => setMain(true), pause: () => setMain(false), nexttrack: () => berikutnya(false), previoustrack: sebelumnya, seekto: d => loncat(d.seekTime) }).forEach(([k, f]) => navigator.mediaSession.setActionHandler(k, f));
// setelah diklik dengan mouse, tombol melepas fokus supaya spasi selalu berarti main atau jeda
addEventListener('click', e => { if (e.detail) e.target.closest('button')?.blur(); }, true);
addEventListener('keydown', e => {
  const tag = e.target.tagName, teks = tag === 'INPUT' && e.target.type === 'search'; bangunkan(); if (teks) { if (e.key === 'Escape') { $('cari').value = ''; $('cari').blur(); tampilDaftar(false); } return; }
  if (e.metaKey || e.ctrlKey || e.altKey) return; const geser = tag === 'INPUT' || tag === 'SELECT';
  if (e.key === ' ' && tag !== 'BUTTON' && tag !== 'SELECT' && e.target.type !== 'checkbox') { e.preventDefault(); setMain(!main); } else if (!geser && e.key === 'ArrowRight') loncat(Mesin.el.currentTime + 5); else if (!geser && e.key === 'ArrowLeft') loncat(Mesin.el.currentTime - 5);
  else if (!geser && e.key === 'ArrowUp') { e.preventDefault(); setVolume(volume + .05); } else if (!geser && e.key === 'ArrowDown') { e.preventDefault(); setVolume(volume - .05); } else if (MEDIA[e.key - 1]) pilih(MEDIA[e.key - 1]);
});
let dalam = 0; const adaFile = e => [...e.dataTransfer.types].includes('Files');
addEventListener('dragenter', e => { if (adaFile(e)) { dalam++; $('jatuh').hidden = false; } }); addEventListener('dragleave', e => { if (adaFile(e) && --dalam <= 0) { dalam = 0; $('jatuh').hidden = true; } }); addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', async e => { e.preventDefault(); dalam = 0; $('jatuh').hidden = true; const f = [...e.dataTransfer.files]; if (f.length) try { terima(await aplikasi.tambah(f)); } catch (x) { console.error(x); pesan(T('Lagu gagal ditambahkan. Coba lagi.')); } });

const lihat = $('lihat'); let jauh = 0, letak = null;
lihat.onpointerdown = e => { if (e.button) return; lihat.setPointerCapture(e.pointerId); letak = [e.clientX, e.clientY]; jauh = 0; rot.seret = rot.bebas = true; rot.vx = rot.vy = 0; };
lihat.onpointermove = e => { if (!letak) return; const dx = e.clientX - letak[0], dy = e.clientY - letak[1]; letak = [e.clientX, e.clientY]; jauh += Math.abs(dx) + Math.abs(dy); if (jauh < 6) return; rot.y += dx * .009; rot.x = Math.max(-1.4, Math.min(1.4, rot.x + dy * .007)); rot.vy = dx * .54; rot.vx = dy * .42; bangunkan(); };
lihat.onpointerup = lihat.onpointercancel = e => { if (!letak) return; letak = null; rot.seret = false; if (e.type === 'pointerup' && jauh < 6) { rot.bebas = false; setMain(!main); } };
lihat.addEventListener('wheel', e => { e.preventDefault(); pg.tZoom = Math.max(.6, Math.min(2.6, pg.tZoom * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)))); bangunkan(); }, { passive: false });

// ---------- pengaturan ----------
const tampilAtur = a => { $('atur-kapsul').checked = a.kapsul; $('atur-standby').value = a.standby; };
Object.entries(Bahasa.nama).forEach(([k, n]) => $('atur-bahasa').add(new Option(n, k))); $('atur-bahasa').value = atur.bahasa || 'auto';
function gantiBahasa(k) {
  Bahasa.pakai(k); Bahasa.halaman(); if (!laguKini()) MEDIA.forEach(label); else label(kini);
  MEDIA.forEach(m => { $('rak-' + m.id).lastChild.textContent = T(m.nama); }); tampilMedia(); tampilLagu(); tampilDaftar(false); tampilUrut(); tampilVolume(); $('main').setAttribute('aria-label', T(main ? 'Jeda' : 'Putar')); $('bongkar').textContent = T(pg.tBongkar ? 'Rakit' : 'Bongkar'); bangunkan();
}
tampilAtur({ kapsul: atur.kapsul ?? true, standby: atur.standby ?? 5 });
$('buka-atur').onclick = () => { const v = $('atur').hidden; $('atur').hidden = !v; $('buka-atur').setAttribute('aria-expanded', v); };
addEventListener('pointerdown', e => { if (!$('atur').hidden && !e.target.closest('#atur,#buka-atur')) $('buka-atur').click(); });
$('atur').onkeydown = e => { if (e.key === 'Escape') { $('buka-atur').click(); $('buka-atur').focus(); } };
$('atur-kapsul').onchange = $('atur-standby').onchange = $('atur-bahasa').onchange = () => aplikasi.pilihan({ kapsul: $('atur-kapsul').checked, standby: +$('atur-standby').value, bahasa: $('atur-bahasa').value });
$('standby').onclick = () => aplikasi.kendali('standby');

// ---------- putaran utama ----------
// laju naik turun berangsur seperti motor sungguhan; dipisah dari gambar supaya tetap jalan saat jendela tersembunyi
function langkah(dt) {
  const d = durasi();
  if (tahan) { posMaya = Math.max(0, Math.min(d - .3, posMaya + tahan * Math.max(12, d / 14) * dt)); laju = tahan * 7; }
  else { const t = main && laguKini() ? kini.laju[kini.iLaju][1] : 0; laju = Math.abs(laju) > 4 ? t * .5 : laju + (t - laju) * (1 - Math.exp(-dt * kini.inersia)); if (!t && laju < .07) laju = 0; else if (Math.abs(t - laju) < .004) laju = t; if (!menggeser) posMaya = Mesin.el.currentTime || 0; }
  Mesin.sinkron(Math.max(0, laju), tahan !== 0);
}
let lalu = performance.now(), tk = '';
// jendela yang tertutup jendela lain juga berhenti menggambar, jadi yang diperiksa adalah kapan terakhir menggambar
setInterval(() => { if (document.hidden || performance.now() - lalu > 400) langkah(.25); }, 250);
function bingkai(t) {
  requestAnimationFrame(bingkai); const dt = Math.min(.05, Math.max(0, (t - lalu) / 1000)); lalu = t; langkah(dt);
  if (istirahat || (!laju && !main && t > segar && pg.tahap >= 1 && !pg.minta)) return; // tidak perlu menggambar, hemat baterai
  const d = durasi(), f = d ? posMaya / d : 0;
  if (pg.minta) { const m = pg.terpasang; pg.potret(pg.minta, pg.minta.potret); pg.minta = null; ukur(); pg.pasang(m); }
  pg.gambar(dt, { laju, f, keras: Mesin.kekuatan(), cepat: tahan !== 0, aktif: kini });
  if (!menggeser) $('geser').value = f * 1000; $('geser').style.setProperty('--p', f * 100 + '%'); const x = menit(posMaya); if (x !== tk) $('kini').textContent = tk = x;
}

// ---------- mulai ----------
if (atur.panel === false) panel(false);
Mesin.karakter(kini.id); Mesin.efek = efek; $('efek').setAttribute('aria-pressed', efek); $('main').innerHTML = IKON.main; tampilVolume(); tampilUrut(); tampilMedia();
pg.warna(kini, true);
await Promise.all([document.fonts.load('40px "Bowlby One"'), document.fonts.load('600 40px "Familjen Grotesk"')]).catch(() => {});
MEDIA.forEach(m => { pg.bangun(m); pg.potret(m, m.potret); }); pg.pasang(kini); pg.hadap(kini, tenang ? 0 : -1.6); siap = true; muat(antrean.kini ? atur.pos || 0 : 0); ukur();
new ResizeObserver(ukur).observe($('lihat')); requestAnimationFrame(bingkai);
})();
