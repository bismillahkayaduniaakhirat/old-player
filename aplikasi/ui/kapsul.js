const $ = i => document.getElementById(i), akar = document.documentElement, menit = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const ikon = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`; Bahasa.pakai(new URLSearchParams(location.search).get('b')); Bahasa.halaman(); let k = null, diterima = 0, geser = false, lebar = false, gambar = '';
// warna aksen: garis media yang paling terbaca di atas hitam
const aksen = m => [...m.garis, m.bg].map(c => { const n = parseInt(c.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255, x = Math.max(r, g, b), y = Math.min(r, g, b); return [c, (.3 * r + .59 * g + .11 * b) / 255, (x - y) / x]; }).filter(([, l, s]) => l > .42 && s > .35).sort((a, b) => b[1] * b[2] - a[1] * a[2])[0]?.[0] || '#ffffff';
const posisi = () => k ? Math.min(k.dur || 0, k.pos + (k.main ? (performance.now() - diterima) / 1000 * k.laju : 0)) : 0;
function jalan() { if (!k || geser) return; const p = posisi(), f = k.dur ? p / k.dur : 0; $('geser').value = f * 1000; $('geser').style.setProperty('--p', f * 100 + '%'); $('kini').textContent = menit(p); $('total').textContent = menit(k.dur || 0); }
function terima(x) {
  if (!x || !x.lagu) return; k = x; diterima = performance.now(); const m = MEDIA.find(m => m.id === k.media); m.kulit = k.kulit;
  if (gambar !== k.media + k.kulit) { gambar = k.media + k.kulit; document.querySelectorAll('.gambar').forEach(g => { g.innerHTML = ikonMedia(m); }); akar.style.setProperty('--a', aksen(m)); }
  $('judul').textContent = $('r-judul').textContent = k.lagu.judul; $('artis').textContent = k.lagu.artis || k.lagu.album || T('Artis tidak diketahui');
  akar.classList.toggle('main', k.main); $('main').innerHTML = ikon(k.main ? 'M5 3h5v18H5zM14 3h5v18h-5z' : 'M6 3v18l15-9z'); $('main').setAttribute('aria-label', T(k.main ? 'Jeda' : 'Putar')); if (!k.main) keras(0); if (lebar) jalan();
}
const batang = [...document.querySelectorAll('#batang i')], keras = v => batang.forEach((b, i) => { b.style.transform = `scaleY(${v ? Math.min(1, .2 + v * [.8, 1.25, 1.05, .7][i] * (.65 + Math.random() * .6)) : .2})`; });
// jendelanya lebih besar dari kapsul; area kosongnya tembus klik
let tutup; const setLebar = v => { clearTimeout(tutup); if (v === lebar) return; lebar = v; akar.classList.toggle('lebar', v); aplikasi.sentuh(v); if (v) jalan(); };
addEventListener('mousemove', e => { const r = $('kapsul').getBoundingClientRect(), dalam = e.clientX >= r.left && e.clientX <= r.right && e.clientY <= r.bottom; if (dalam) setLebar(true); else if (lebar && !geser) { clearTimeout(tutup); tutup = setTimeout(() => setLebar(false), 180); } });
document.addEventListener('mouseleave', () => { if (lebar && !geser) { clearTimeout(tutup); tutup = setTimeout(() => setLebar(false), 180); } });
$('main').onclick = () => aplikasi.kendali('main'); $('sebelum').onclick = () => aplikasi.kendali('sebelum'); $('berikut').onclick = () => aplikasi.kendali('berikut'); $('buka').onclick = () => { setLebar(false); aplikasi.kendali('buka'); }; $('standby').onclick = () => { setLebar(false); aplikasi.kendali('standby'); };
$('geser').oninput = e => { geser = true; const f = e.target.value / 1000; e.target.style.setProperty('--p', f * 100 + '%'); $('kini').textContent = menit(f * k.dur); }; $('geser').onchange = e => { geser = false; aplikasi.kendali('loncat', e.target.value / 1000 * k.dur); };
aplikasi.saatPerintah((n, isi) => { if (n === 'kabar') terima(isi); else if (n === 'keras') keras(isi); else if (n === 'bahasa') { Bahasa.pakai(isi); Bahasa.halaman(); terima(k); } else if (n === 'bentuk') { akar.classList.toggle('takik', isi.takik > 0); akar.style.setProperty('--t', isi.tinggi + 'px'); akar.style.setProperty('--w', (isi.takik ? isi.takik + 104 : 230) + 'px'); akar.style.setProperty('--n', (isi.takik ? isi.tinggi - 8 : 0) + 'px'); } });
setInterval(() => { if (lebar) jalan(); }, 250); aplikasi.kabarTerakhir().then(terima);
