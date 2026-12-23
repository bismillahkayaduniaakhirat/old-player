(async () => {
Bahasa.pakai(new URLSearchParams(location.search).get('b')); Bahasa.halaman();
const $ = i => document.getElementById(i), tenang = matchMedia('(prefers-reduced-motion: reduce)').matches, akar = document.documentElement;
const pg = new Panggung($('kanvas'), tenang), ikon = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
let k = await aplikasi.kabarTerakhir(), diterima = performance.now(), m = null, cover = '', tulisan = '', laju = 0, keras = 0, baterai = false;
await Promise.all([document.fonts.load('40px "Bowlby One"'), document.fonts.load('600 40px "Familjen Grotesk"')]).catch(() => {});
const ukur = () => pg.ukur(innerWidth, innerHeight, { x: innerWidth * .72, y: innerHeight * .5, w: innerWidth * .48, h: innerHeight * .84 });
function terima(x) {
  if (!x) return; k = x; diterima = performance.now(); const b = MEDIA.find(v => v.id === k.media), l = JSON.stringify(k.lagu), baru = b !== m; b.kulit = k.kulit;
  if (!b.obj) { pg.bangun(b); b.kulitKini = k.kulit; }
  if (baru || l !== tulisan) { if (l !== tulisan) pg.f = k.dur ? k.pos / k.dur : 0; tulisan = l; labelLagu(b, k.lagu); } if (b.kulitKini !== k.kulit) { pg.kulit(b, k.kulit); b.kulitKini = k.kulit; }
  if (baru) { if (m) pg.ganti(b, MEDIA.indexOf(b) > MEDIA.indexOf(m) ? 1 : -1); else { pg.pasang(b); pg.hadap(b, tenang ? 0 : -1.2); } pg.warna(b, !m); akar.style.setProperty('--bg', b.bg); akar.style.setProperty('--ink', b.ink); m = b; }
  const s = k.album ? k.album.id + k.album.versi + k.album.nama : ''; if (s !== cover) { cover = s; (k.album ? Sampul.kotak(k.album) : Promise.resolve(null)).then(c => { if (s !== cover) return; MEDIA.forEach(v => { v.sampul = c && c.kanvas; }); if (m.id === 'cd') labelLagu(m, k.lagu); }); }
  $('judul').textContent = k.lagu ? k.lagu.judul : T('Belum ada lagu'); $('artis').textContent = k.lagu ? k.lagu.artis || k.lagu.album || T('Artis tidak diketahui') : ''; $('nanti').textContent = k.berikut ? T('Berikutnya: {judul}', { judul: k.berikut.judul }) : ''; $('garis').hidden = !k.lagu;
  $('main').innerHTML = ikon(k.main ? 'M5 3h5v18H5zM14 3h5v18h-5z' : 'M6 3v18l15-9z'); $('main').setAttribute('aria-label', T(k.main ? 'Jeda' : 'Putar')); if (!k.main) keras = 0;
}
const waktu = () => { const d = new Date(); $('jam').textContent = d.toLocaleTimeString(Bahasa.lokal[Bahasa.kini], { hour: '2-digit', minute: '2-digit', hour12: false }); $('tanggal').textContent = d.toLocaleDateString(Bahasa.lokal[Bahasa.kini], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); };
terima(k || { media: 'kaset', kulit: MEDIA.find(v => v.id === 'kaset').kulit, lagu: null, main: false, laju: 0, pos: 0, dur: 0 }); waktu(); ukur(); addEventListener('resize', ukur); setInterval(waktu, 1000);
// geser sedikit tiap menit supaya gambar tidak membekas di layar
let g = 0; if (!tenang) setInterval(() => { g++; $('isi').style.transform = `translate(${[0, 12, 18, 8, -6][g % 5]}px,${[0, -14, 6, 16, -8, 10, -18][g % 7]}px)`; }, 60000);

aplikasi.saatPerintah((n, isi) => { if (n === 'kabar') terima(isi); else if (n === 'keras') keras = isi; else if (n === 'baterai') baterai = isi; });
let diam, titik = null; const gerak = () => { akar.classList.add('gerak'); clearTimeout(diam); diam = setTimeout(() => akar.classList.remove('gerak'), 3000); };
addEventListener('mousemove', e => { if (titik && Math.hypot(e.screenX - titik[0], e.screenY - titik[1]) > 4) gerak(); titik = [e.screenX, e.screenY]; });
['sebelum', 'main', 'berikut'].forEach(i => { $(i).onclick = e => { e.stopPropagation(); gerak(); aplikasi.kendali(i); }; }); $('kendali').onclick = e => { if (e.target.closest('button')) e.stopPropagation(); };
addEventListener('click', () => aplikasi.kendali('tutup-standby'));
// setelah diklik dengan mouse, tombol melepas fokus supaya spasi selalu berarti main atau jeda
addEventListener('click', e => { if (e.detail) e.target.closest('button')?.blur(); }, true);
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === 'Escape') aplikasi.kendali('tutup-standby'); else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); aplikasi.kendali('main'); gerak(); } else if (e.key === 'ArrowRight') aplikasi.kendali('berikut'); else if (e.key === 'ArrowLeft') aplikasi.kendali('sebelum'); else gerak(); });

let lalu = performance.now(), n = 0;
function bingkai(t) {
  requestAnimationFrame(bingkai); if (baterai && n++ % 2) return; // di baterai cukup separuh jumlah gambar
  const dt = Math.min(.06, Math.max(0, (t - lalu) / 1000)); lalu = t; const tuju = k?.main ? k.laju : 0; laju += (tuju - laju) * (1 - Math.exp(-dt * m.inersia));
  const p = k ? Math.min(k.dur || 0, k.pos + (k.main ? (t - diterima) / 1000 * k.laju : 0)) : 0, f = k?.dur ? Math.max(0, p / k.dur) : 0;
  pg.gambar(dt, { laju, f, keras, cepat: false, aktif: m }); $('garis').firstChild.style.transform = `scaleX(${f})`;
}
pg.f = k?.dur ? k.pos / k.dur : 0; requestAnimationFrame(bingkai); requestAnimationFrame(() => aplikasi.kendali('standby-siap'));
})();
