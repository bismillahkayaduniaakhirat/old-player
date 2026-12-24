{
// Isi alamat file di sini setelah aplikasinya jadi. Selama kosong, halaman menulis "Segera hadir".
const RILIS = 'https://github.com/bismillahkayaduniaakhirat/old-player/releases/latest/download/';
const UNDUHAN = { mac: RILIS + 'Putaran-Lama-Mac.dmg', windows: RILIS + 'Putaran-Lama-Windows.exe' };

Object.assign(Bahasa.kamus.en, {
  'Pertama dibuka, Mac akan memblokirnya. Buka System Settings, Privacy & Security, lalu pilih Open Anyway.': 'macOS blocks it the first time. Go to System Settings, Privacy & Security, then choose Open Anyway.', 'Kalau muncul peringatan, pilih More info, lalu Run anyway.': 'If a warning appears, choose More info, then Run anyway.',
  'Unduh': 'Download', 'Putar lagumu di kaset, vinil, sampai disket': 'Play your songs on cassette, vinyl, even a floppy',
  'Pemutar musik untuk Mac dan Windows. Filenya lagumu sendiri, pemutarnya delapan media lawas dalam 3D yang benar-benar berputar.': 'A music player for Mac and Windows. The files are your own; the player is one of eight old media in 3D that really spin.',
  'Coba satu lagumu': 'Try one of your songs', 'Suara menyala': 'Sound is on', 'Nyalakan suara': 'Turn sound on', 'Membaca lagu…': 'Reading the song…',
  'Lagumu sudah terpasang. Pindah media di bawah untuk mendengar bedanya.': 'Your song is loaded. Switch media below to hear the difference.', 'Tambah lagu lain di aplikasi': 'Add more songs in the app', 'File ini tidak bisa dibaca. Coba MP3 atau WAV.': 'This file can’t be read. Try an MP3 or WAV.', 'Lagumu': 'Your song',
  'Perangkat ini tidak bisa menampilkan 3D. Coba peramban lain atau aktifkan akselerasi perangkat keras.': 'This device can’t show 3D. Try another browser or turn on hardware acceleration.',
  'Tahan untuk mundur cepat': 'Hold to rewind', 'Tahan untuk maju cepat': 'Hold to fast-forward', 'Ulang dari awal': 'Start over',
  'Laptop didiamkan, layarnya jadi pajangan': 'Leave your laptop alone and it becomes a showpiece', 'Mode standby memenuhi layar dengan jam, lagu yang sedang main, dan media yang terus berputar mengikuti lagunya.': 'Standby fills the screen with a clock, the song that’s playing, and a medium that keeps turning with it.',
  'Muncul sendiri saat laptop didiamkan dan musik masih main, atau kapan saja lewat satu tombol. Klik atau tekan Esc untuk kembali.': 'It appears by itself when the laptop is idle and music is playing, or any time with one button. Click or press Esc to go back.', 'Coba layar penuh': 'Try it full screen', 'Kembali': 'Back',
  'Notch yang tadinya kosong, sekarang memutar lagu': 'The empty notch now plays your music', 'Kapsul kecil menempel di notch Mac dan tetap terlihat di atas aplikasi lain. Dekatkan kursor, ia melebar dan menampilkan tombol pemutar.': 'A small capsule hugs the Mac notch and stays visible above other apps. Point at it and it opens up to show the player buttons.',
  'Laptop tanpa notch atau Windows? Kapsulnya duduk rapi di tengah atas layar.': 'No notch, or on Windows? The capsule sits neatly at the top centre of the screen.', 'Jenis layar': 'Screen type', 'Dengan notch': 'With a notch', 'Tanpa notch': 'Without a notch', 'Berkas\u2002Edit': 'File\u2002Edit',
  'Koleksimu berjajar di lemari kayu': 'Your collection, lined up in a wooden cabinet', 'Satu folder musik jadi satu album, lengkap dengan covernya. Belum punya cover? Aplikasi melukiskannya, dan kamu bisa menggantinya sendiri.': 'One music folder becomes one album, cover included. No cover? The app paints one, and you can swap in your own.',
  'Klik satu album, medianya keluar dari wadahnya, lalu berputar.': 'Click an album and the medium comes out of its case and starts to spin.',
  'Tempel tautan, kasetnya masuk ke TV': 'Paste a link and the tape slides into the TV', 'Video YouTube diputar di TV tua dengan pemutar resminya. VHS, CD, disket, dan MiniDisc masuk ke celah TV. Gramofon, pita reel, piringan hitam, dan kaset pita tetap berputar di samping TV kecil.': 'YouTube videos play on an old TV with the official player. VHS, CD, floppy and MiniDisc slide into its slot. Gramophone, reel-to-reel, vinyl and cassette keep spinning beside a small TV.',
  'Podcast berputar di kaset seperti lagumu sendiri, dan dilanjutkan dari menit terakhir kamu berhenti.': 'Podcasts spin on tape like your own songs, and pick up at the minute you stopped.', 'Podcast dan YouTube butuh internet. Lagumu sendiri tidak.': 'Podcasts and YouTube need the internet. Your own songs don’t.',
  'Album di gambar lemari hanya contoh. Big Buck Bunny oleh Blender Foundation, CC BY 3.0.': 'The albums in the cabinet picture are examples. Big Buck Bunny by Blender Foundation, CC BY 3.0.',
  'Lemari kayu berisi dua belas album bergaya retro': 'Wooden cabinet holding twelve retro-style albums', 'Kaset VHS masuk ke celah TV tua': 'VHS tape sliding into the slot of an old TV',
  'Yang kamu dapat di aplikasinya': 'What you get in the app', 'Semua lagumu, bukan cuma satu': 'All your songs, not just one', 'Tambahkan file atau satu folder sekaligus: MP3, M4A, FLAC, WAV, OGG, dan Opus.': 'Add files or a whole folder at once: MP3, M4A, FLAC, WAV, OGG and Opus.',
  'Antrean sungguhan': 'A real queue', 'Acak, ulangi, cari, dan urutkan lagu dengan menyeretnya.': 'Shuffle, repeat, search, and drag songs into order.', 'Suara khas tiap media': 'Each medium has its own sound', 'Kresek gramofon, desis kaset, bersihnya CD. Bisa dimatikan kalau ingin suara asli.': 'Gramophone crackle, tape hiss, clean CD. Turn it off to hear the original.',
  'Pita mengikuti lagu': 'The tape follows the song', 'Gulungan penuh di awal dan habis tepat di akhir lagu. Judul dan durasinya tercetak di label.': 'The reel is full at the start and runs out exactly when the song ends. Title and length are printed on the label.',
  'Lagu tetap di komputermu': 'Your songs stay on your computer', 'Tidak perlu akun dan tidak ada lagu yang diunggah.': 'No account needed, and no songs are uploaded.', 'Dua bahasa': 'Two languages', 'Indonesia dan Inggris, mengikuti bahasa komputermu.': 'Indonesian and English, matching your computer’s language.',
  'Unduh Putaran Lama': 'Download Putaran Lama', 'Unduh untuk {s}': 'Download for {s}', 'Segera hadir': 'Coming soon', 'Kapsul menyatu dengan notch.': 'The capsule blends into the notch.', 'Kapsul di tengah atas layar.': 'The capsule sits at the top centre.', 'Lagu yang kamu coba di halaman ini tidak dikirim ke mana pun.': 'The song you try on this page is not sent anywhere.',
  'Tanpa listrik sama sekali. Engkol mengisi pegas, pegas memutar piringan, dan getaran jarum dibesarkan oleh corong.': 'No electricity at all. The crank winds a spring, the spring turns the record, and the horn amplifies the needle.',
  'Pita terbuka di dua gulungan besar, andalan studio rekaman dan radio. Jarum VU bergerak mengikuti kerasnya lagu.': 'Open tape on two big reels, a favourite of recording studios and radio. The VU needles follow the loudness of the song.',
  'Musiknya berupa alur sungguhan di permukaan vinil. Perhatikan lengannya: ia bergeser ke tengah seiring lagu berjalan.': 'The music is a real groove in the vinyl. Watch the arm: it moves towards the centre as the song plays.',
  'Gulungan kiri menipis, gulungan kanan menebal. Yang tipis berputar lebih cepat, persis seperti di radio tape.': 'The left reel gets thinner while the right one grows. The thin one turns faster, just like in a real tape deck.',
  'Kaset video yang dulu disewa di rental. Pitanya selebar setengah inci dan lewat di balik penutup atas.': 'The video tape you used to rent. The tape is half an inch wide and runs behind the top flap.',
  'Pintu logamnya bergeser saat diputar dan memperlihatkan cakram magnetik di dalamnya. Tekan Bongkar untuk melihat seluruhnya.': 'The metal shutter slides open when it plays and shows the magnetic disk inside. Press Open up to see all of it.',
  'Dibaca laser, bukan jarum. Pelanginya muncul dari jalur data yang sangat rapat. Putar cakramnya dan warnanya ikut berubah.': 'Read by a laser, not a needle. The rainbow comes from tightly packed data tracks. Turn the disc and the colours change.',
  'Cakram kecil di dalam rumah plastik tembus pandang. Bisa direkam ulang berkali-kali, dan sempat jadi idaman sebelum MP3.': 'A small disc in a see-through shell. It could be re-recorded many times, and was the thing to have before MP3.'
});

const $ = i => document.getElementById(i), tenang = matchMedia('(prefers-reduced-motion: reduce)').matches, akar = document.documentElement.style;
const svg = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`, IKON = { main: svg('M6 3v18l15-9z'), jeda: svg('M5 3h5v18H5zM14 3h5v18h-5z'), on: svg('M3 9v6h4l6 5V4L7 9zM16 8a5 5 0 0 1 0 8zM16 4a9 9 0 0 1 0 16v-2a7 7 0 0 0 0-12z'), off: svg('M3 9v6h4l6 5V4L7 9zM15 9l2-1 5 7-2 1zM20 8l2 1-5 7-2-1z') };
const menit = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const ingat = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} };
Bahasa.pakai(ingat('putaran-lama-bahasa') || Bahasa.tebak(navigator.language)); Bahasa.halaman();

// satu lagu untuk semua media: contoh, lalu diganti satu lagu milik pengunjung
let kini = MEDIA.find(m => '#' + m.id === location.hash) || MEDIA.find(m => m.id === 'kaset');
const contoh = MEDIA.find(m => m.id === 'kaset').lagu; let milik = null;
MEDIA.forEach(m => { m.lagu = contoh; m.iLaju = 0; });
const lagu = () => ({ judul: milik ? milik.judul : 'Rindu Radio', artis: T(milik ? 'Lagumu' : 'Lagu contoh'), durasi: Suara.durasi(kini) });
let pos = Suara.durasi(kini) * .12, main = !tenang, laju = 0, tahan = 0, gulungBalik = false, keras = 0, menggeser = false;

// ---------- panggung ----------
let pg = null, pgS = null, mS = null; const M2 = MEDIA.map(m => ({ ...m })), tampak = { coba: true, standby: false };
const intipC = new IntersectionObserver(l => l.forEach(e => { tampak.coba = e.isIntersecting; })); intipC.observe($('coba'));
const intipS = new IntersectionObserver(l => l.forEach(e => { tampak.standby = e.isIntersecting; if (e.isIntersecting) bukaS(); }), { rootMargin: '200px' });
function ukur() {
  const a = $('coba').getBoundingClientRect(), v = $('lihat').getBoundingClientRect(); if (!v.width) return;
  pg.ukur(Math.round(a.width), Math.round(a.height), { x: v.left - a.left + v.width / 2, y: v.top - a.top + v.height / 2, w: v.width, h: v.height });
}
function ukurS() { const r = $('standby'), W = r.clientWidth, H = r.clientHeight, tegak = W < H; if (pgS && W) pgS.ukur(W, H, tegak ? { x: W / 2, y: H * .66, w: W * .86, h: H * .5 } : { x: W * .72, y: H * .5, w: W * .48, h: H * .84 }); }
function bukaS() { if (pgS || !siap) return; try { pgS = new Panggung($('k-standby'), tenang); } catch (e) { return; } samakanS(); ukurS(); new ResizeObserver(ukurS).observe($('standby')); }
function samakanS() {
  if (!pgS) return; const m = M2[MEDIA.indexOf(kini)]; m.kulit = kini.kulit; if (!m.obj) pgS.bangun(m); m.obj.kulit.forEach(k => k.color.set(m.kulit)); labelLagu(m, lagu());
  if (m !== mS) { if (mS) pgS.ganti(m, 1); else { pgS.pasang(m); pgS.hadap(m); } pgS.warna(m, !mS); mS = m; }
}
let siap = false;

// ---------- tampilan ----------
const tombolMain = () => { ['main', 'k-main'].forEach(i => { $(i).innerHTML = main ? IKON.jeda : IKON.main; $(i).setAttribute('aria-label', T(main ? 'Jeda' : 'Putar')); }); $('kapsul').classList.toggle('jalan', main); };
const tombolSuara = () => { const n = Suara.nyala; $('suara').innerHTML = n ? IKON.on : IKON.off; $('suara').append(T(n ? 'Suara menyala' : 'Nyalakan suara')); $('suara').setAttribute('aria-pressed', n); };
const tombolBongkar = () => { const v = !!pg?.tBongkar; $('bongkar').textContent = T(v ? 'Rakit' : 'Bongkar'); $('bongkar').setAttribute('aria-pressed', v); };
function tampilLagu() {
  const l = lagu(); $('lagu').textContent = `${l.judul}, ${l.artis}`; $('total').textContent = menit(l.durasi);
  ['s-judul', 'k-judul', 'r-judul'].forEach(i => { $(i).textContent = l.judul; }); ['s-artis', 'k-artis'].forEach(i => { $(i).textContent = l.artis; });
  if (siap) { labelLagu(kini, l); samakanS(); }
}
function tampil() {
  $('nama').textContent = `${T(kini.nama)}, ${kini.tahun}`; $('cerita').textContent = T(kini.teks); $('balik').hidden = !kini.balik; $('laju').textContent = T('Laju {l}', { l: T(kini.laju[kini.iLaju][0]) });
  $('warna').replaceChildren(...kini.pilihan.map((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', c); b.setAttribute('aria-label', T('Warna {n}', { n: i + 1 })); b.setAttribute('aria-pressed', c === kini.kulit); b.onclick = () => { kini.kulit = c; if (siap) { pg.kulit(kini, c); samakanS(); pg.minta = kini; } tampil(); $('warna').children[i].focus({ preventScroll: true }); }; return b; }));
  MEDIA.forEach(m => { const b = $('rak-' + m.id); b.setAttribute('aria-pressed', m === kini); b.lastChild.textContent = T(m.nama); });
  akar.setProperty('--bg', kini.bg); akar.setProperty('--ink', kini.ink); kini.garis.forEach((g, i) => akar.setProperty('--g' + i, g)); akar.setProperty('--a', [...kini.garis, kini.bg].find(c => { const n = parseInt(c.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255; return .3 * r + .59 * g + .11 * b > 120 && Math.max(r, g, b) - Math.min(r, g, b) > 90; }) || '#ffffff');
  document.querySelectorAll('.gambar').forEach(g => { g.innerHTML = ikonMedia(kini); }); tampilLagu(); tombolBongkar();
}
function toko() {
  $('toko').replaceChildren(...[['mac', 'Mac', 'Kapsul menyatu dengan notch.'], ['windows', 'Windows', 'Kapsul di tengah atas layar.']].map(([k, n, t]) => {
    const d = document.createElement('div'), h = document.createElement('p'), p = document.createElement('p'), b = document.createElement(UNDUHAN[k] ? 'a' : 'button'); h.className = 'besar'; h.textContent = n; p.textContent = T(t); b.id = 'unduh-' + k;
    if (UNDUHAN[k]) { b.className = 'tombol penuh'; b.href = UNDUHAN[k]; b.textContent = T('Unduh untuk {s}', { s: n }); } else { b.type = 'button'; b.disabled = true; b.textContent = T('Segera hadir'); }
    d.append(h, p, b);
    if (UNDUHAN[k]) { b.rel = 'noopener'; b.target = '_blank'; const c = document.createElement('p'); c.textContent = T(k === 'mac' ? 'Pertama dibuka, Mac akan memblokirnya. Buka System Settings, Privacy & Security, lalu pilih Open Anyway.' : 'Kalau muncul peringatan, pilih More info, lalu Run anyway.'); d.append(c); }
    return d;
  }));
}
function waktu() { const d = new Date(), l = Bahasa.lokal[Bahasa.kini], j = d.toLocaleTimeString(l, { hour: '2-digit', minute: '2-digit', hour12: false }); $('s-jam').textContent = $('m-jam').textContent = j; $('s-tanggal').textContent = d.toLocaleDateString(l, { weekday: 'long', day: 'numeric', month: 'long' }); }
function semua() { tampil(); tombolMain(); tombolSuara(); toko(); waktu(); if (milik) terpakai(); }

// ---------- kendali ----------
const setMain = v => { main = v; if (v && !Suara.nyala) { Suara.setNyala(true); tombolSuara(); } Suara.klik(.5); tombolMain(); };
const loncat = p => { pos = p; gulungBalik = false; Suara.lompat(); };
function pilih(m) {
  if (m === kini) return; const arah = MEDIA.indexOf(m) > MEDIA.indexOf(kini) ? 1 : -1; Suara.klik(.4); Suara.lompat(); kini = m; laju = 0; tahan = 0;
  if (siap) { pg.tBongkar = 0; labelLagu(m, lagu()); pg.ganti(m, arah); pg.warna(m); } tampil();
  const b = $('rak-' + m.id), r = $('rak'); r.scrollTo({ left: b.offsetLeft - r.clientWidth / 2 + b.offsetWidth / 2, behavior: tenang ? 'auto' : 'smooth' });
}
MEDIA.forEach(m => { const b = document.createElement('button'), c = document.createElement('canvas'); b.type = 'button'; b.id = 'rak-' + m.id; c.width = 252; c.height = 192; c.setAttribute('aria-hidden', 'true'); b.append(c, m.nama); b.onclick = () => pilih(m); $('rak').append(b); m.potret = c; });
$('main').onclick = $('k-main').onclick = () => setMain(!main); $('k-awal').onclick = () => loncat(0);
$('suara').onclick = () => { Suara.setNyala(!Suara.nyala); tombolSuara(); if (Suara.nyala && !main) setMain(true); };
[['mundur', -1], ['maju', 1]].forEach(([id, a]) => {
  const b = $(id), stop = () => { if (tahan === a) { tahan = 0; Suara.lompat(); Suara.klik(.4); } };
  b.onpointerdown = e => { b.setPointerCapture(e.pointerId); tahan = a; Suara.klik(.4); }; b.onpointerup = b.onpointercancel = stop; b.oncontextmenu = e => e.preventDefault();
  b.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); tahan = a; } }; b.onkeyup = b.onblur = stop;
});
$('geser').oninput = e => { menggeser = true; loncat(e.target.value / 1000 * Suara.durasi(kini)); }; $('geser').onchange = () => { menggeser = false; };
$('laju').onclick = () => { kini.iLaju = (kini.iLaju + 1) % kini.laju.length; $('laju').textContent = T('Laju {l}', { l: T(kini.laju[kini.iLaju][0]) }); Suara.klik(.3); };
$('bongkar').onclick = () => {
  if (!pg) return; const v = pg.tBongkar ? 0 : 1, r = pg.rot, g = kini.id === 'gramofon'; pg.tBongkar = v; tombolBongkar();
  r.ty = v && !g ? Math.sign(kini.putar[1]) * .8 : kini.putar[1]; r.tx = v ? g ? .3 : kini.id === 'piringan' ? -.95 : .2 : kini.putar[0]; r.y = ((r.y + Math.PI) % TAU + TAU) % TAU - Math.PI; r.bebas = false; Suara.klik(.5);
};
$('balik').onclick = () => { if (!pg) return; const r = pg.rot; if (r.bebas) { r.tx = kini.putar[0]; r.ty = Math.round((r.y - kini.putar[1]) / Math.PI) * Math.PI + kini.putar[1]; } r.ty += Math.PI; r.bebas = false; Suara.klik(.3); };
// percobaan dibatasi satu lagu; daftar lagu ada di aplikasi
function terpakai() { $('pesan').textContent = T('Lagumu sudah terpasang. Pindah media di bawah untuk mendengar bedanya.'); $('pilih-file').hidden = true; let b = $('lagi'); if (!b) { b = document.createElement('button'); b.id = 'lagi'; b.type = 'button'; b.className = 'penuh'; b.onclick = keUnduh; $('pilih-file').after(b); } b.textContent = T('Tambah lagu lain di aplikasi'); }
$('file').onchange = async e => {
  const f = e.target.files[0]; if (!f || milik) return; $('pesan').textContent = T('Membaca lagu…');
  try { const b = await Suara.bacaFile(f); milik = { judul: f.name.replace(/\.[^.]+$/, '').replace(/^\d+[\s.\-_]+/, '').trim() || f.name }; MEDIA.forEach(m => { m.laguSendiri = b; }); loncat(0); tampilLagu(); setMain(true); terpakai(); }
  catch (x) { $('pesan').textContent = T('File ini tidak bisa dibaca. Coba MP3 atau WAV.'); }
  e.target.value = '';
};
function keUnduh() { $('unduh').scrollIntoView({ behavior: tenang ? 'auto' : 'smooth' }); } $('ke-unduh').onclick = keUnduh;
Object.entries(Bahasa.nama).forEach(([k, n]) => $('bahasa').add(new Option(n, k))); $('bahasa').value = Bahasa.kini;
$('bahasa').onchange = e => { ingat('putaran-lama-bahasa', Bahasa.pakai(e.target.value)); Bahasa.halaman(); semua(); };

const lihat = $('lihat'); let jauh = 0, letak = null;
lihat.onpointerdown = e => { if (e.button || !pg) return; lihat.setPointerCapture(e.pointerId); letak = [e.clientX, e.clientY]; jauh = 0; Object.assign(pg.rot, { seret: true, bebas: true, vx: 0, vy: 0 }); };
lihat.onpointermove = e => { if (!letak) return; const r = pg.rot, dx = e.clientX - letak[0], dy = e.clientY - letak[1]; letak = [e.clientX, e.clientY]; jauh += Math.abs(dx) + Math.abs(dy); if (jauh < 6) return; r.y += dx * .009; r.x = Math.max(-1.4, Math.min(1.4, r.x + dy * .007)); r.vy = dx * .54; r.vx = dy * .42; };
lihat.onpointerup = lihat.onpointercancel = e => { if (!letak) return; letak = null; pg.rot.seret = false; if (jauh < 6) { pg.rot.bebas = false; if (e.type === 'pointerup') setMain(!main); } };
addEventListener('keydown', e => {
  if (e.key === 'Escape' && penuh) return setPenuh(false); if (/INPUT|SELECT|BUTTON/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target === lihat && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); pilih(MEDIA[(MEDIA.indexOf(kini) + (e.key === 'ArrowRight' ? 1 : -1) + MEDIA.length) % MEDIA.length]); } else if (e.key === ' ' && e.target === lihat) { e.preventDefault(); setMain(!main); }
});

// demo standby dan kapsul memakai lagu yang sedang main di halaman ini
let penuh = false; function setPenuh(v) { penuh = v; $('standby').classList.toggle('besar-penuh', v); document.body.style.overflow = v ? 'hidden' : ''; (v ? $('tutup-penuh') : $('buka-penuh')).focus({ preventScroll: true }); }
$('buka-penuh').onclick = () => setPenuh(true); $('standby').onclick = () => setPenuh(!penuh);
const kapsul = $('kapsul'), lebar = v => kapsul.classList.toggle('lebar', v);
kapsul.onpointerenter = () => lebar(true); kapsul.onpointerleave = e => { if (e.pointerType === 'mouse') lebar(false); }; kapsul.onclick = e => { if (!e.target.closest('button')) lebar(true); };
[['ada-takik', true], ['tanpa-takik', false]].forEach(([i, v]) => { $(i).onclick = () => { $('meja').classList.toggle('takik', v); $('ada-takik').setAttribute('aria-pressed', v); $('tanpa-takik').setAttribute('aria-pressed', !v); }; });

// ---------- putaran utama ----------
let lalu = performance.now(), jam = 0, n = 0; const batang = [...$('batang').children];
function bingkai(t) {
  requestAnimationFrame(bingkai); const nyata = (t - lalu) / 1000, dt = Math.min(.05, Math.max(0, nyata)); lalu = t; jam += dt; n++;
  const dur = Suara.durasi(kini), cepat = tahan !== 0 || gulungBalik;
  if (cepat) { const a = gulungBalik ? -1 : tahan; pos += a * dur / (gulungBalik ? 1.6 : 6) * dt; laju = a * 7; if (pos <= 0) { pos = 0; if (gulungBalik) { gulungBalik = false; Suara.lompat(); } } pos = Math.min(pos, dur - .05); }
  else { const x = main && (!pg || pg.tahap >= 1) ? kini.laju[kini.iLaju][1] : 0; laju = Math.abs(laju) > 4 ? x * .5 : laju + (x - laju) * (1 - Math.exp(-dt * kini.inersia)); if (!main && laju < .015) laju = 0; if (!menggeser) pos += Math.max(0, laju) * (Suara.nyala ? nyata : Math.min(nyata, 2)); /* suara tetap jalan saat tab ditinggal */ if (pos >= dur - .05) { pos = dur - .05; gulungBalik = true; Suara.lompat(); } }
  Suara.sinkron(kini, pos, menggeser ? 0 : Math.max(0, laju), cepat, jam);
  const k = Suara.kekuatan(), kt = k === null ? (main && !cepat ? .28 + .4 * Math.exp(-(jam * contoh.bpm / 60 % 1) * 5) : 0) : k; keras += (kt - keras) * Math.min(1, dt * 14);
  const f = pos / dur, s = { laju, f, keras, cepat };
  if (siap) {
    if (pg.minta) { const m = pg.terpasang; pg.potret(pg.minta, pg.minta.potret); pg.minta = null; ukur(); pg.pasang(m); }
    if (tampak.coba && !penuh) pg.gambar(dt, { ...s, aktif: kini }); if (pgS && tampak.standby && (penuh || n % 2)) pgS.gambar(penuh ? dt : dt * 2, { ...s, aktif: mS });
  }
  $('geser').style.setProperty('--p', f * 100 + '%'); if (!menggeser) $('geser').value = f * 1000; const tk = menit(pos); if ($('kini').textContent !== tk) $('kini').textContent = tk;
  $('s-garis').firstChild.style.transform = $('k-garis').firstChild.style.transform = `scaleX(${f})`;
  if (n % 6 === 0) batang.forEach((b, i) => { b.style.transform = `scaleY(${main ? Math.min(1, .2 + keras * [.8, 1.25, 1.05, .7][i] * (.65 + Math.random() * .6)) : .2})`; });
}

// ---------- mulai ----------
semua(); setInterval(waktu, 5000); intipS.observe($('standby')); requestAnimationFrame(bingkai);
const huruf = Promise.race([Promise.all([document.fonts.load('40px "Bowlby One"'), document.fonts.load('600 40px "Familjen Grotesk"')]).catch(() => {}), new Promise(r => setTimeout(r, 2500))]);
huruf.then(() => {
  try { pg = new Panggung($('kanvas'), tenang); } catch (e) { $('gagal').hidden = false; return; }
  pg.warna(kini, true); MEDIA.forEach(m => { pg.bangun(m); labelLagu(m, lagu()); pg.potret(m, m.potret); }); pg.pasang(kini); pg.hadap(kini, tenang ? 0 : -1.6); siap = true; ukur(); new ResizeObserver(ukur).observe($('coba')); if (tampak.standby) bukaS();
});
}
