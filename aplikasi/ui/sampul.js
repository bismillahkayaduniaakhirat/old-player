// Cover album: gambar asli kalau ada, atau cover bergaya lama yang dilukis dari judulnya.
const PALET = [['#f3b01c', '#e4401f', '#7c2413', '#fbf1d6'], ['#0d8f94', '#ffc42e', '#ff3d6e', '#fff3dc'], ['#34104f', '#ff3fa4', '#ffb02e', '#fbeaff'], ['#1d35c9', '#ffcc1f', '#ff3b30', '#ffffff'], ['#e8542a', '#083e42', '#f2a01e', '#f7dfa6'], ['#2d5a3a', '#f2c14e', '#d9572b', '#f6ead0'], ['#ff9dbd', '#2447e0', '#e3203f', '#ffffff']];
const angka = t => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };
const terang = c => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11) / 255; };
// menulis beberapa baris, mengembalikan letak dasar setelah baris terakhir
function paragraf(x, teks, kiri, atas, lebar, ukuran, baris, huruf = JUDUL, tebalnya = '') {
  let b; const susun = () => { x.font = `${tebalnya} ${ukuran}px ${huruf}`; b = []; teks.split(/\s+/).forEach(k => { const a = b.length ? b[b.length - 1] + ' ' + k : k; if (b.length && x.measureText(a).width <= lebar) b[b.length - 1] = a; else b.push(k); }); return b.length <= baris && b.every(t => x.measureText(t).width <= lebar); };
  while (!susun() && ukuran > 12) ukuran *= .93;
  b.slice(0, baris).forEach((t, i) => x.fillText(t, kiri, atas + ukuran * (.86 + i * 1.08))); return atas + ukuran * 1.08 * Math.min(baris, b.length);
}
const Sampul = {
  simpanan: new Map(),
  // {kanvas, foto, warna, tinta}: kanvas selalu persegi
  kotak(a) {
    const k = `${a.id}/${a.versi}/${a.nama}/${a.artis}`; let p = this.simpanan.get(k); if (p) { this.simpanan.delete(k); this.simpanan.set(k, p); return p; }
    p = this.buat(a); this.simpanan.set(k, p); if (this.simpanan.size > 80) this.simpanan.delete(this.simpanan.keys().next().value); return p;
  },
  async buat(a) {
    const c = document.createElement('canvas'); c.width = c.height = 720; const x = c.getContext('2d', { willReadFrequently: true }); let foto = false;
    try { const d = await aplikasi.sampul(a.id); if (d) { const g = await createImageBitmap(new Blob([d])), s = Math.min(g.width, a.jenis === 'youtube' && Math.abs(g.width / g.height - 4 / 3) < .01 ? g.height * .75 - 2 : g.height); x.imageSmoothingQuality = 'high'; x.drawImage(g, (g.width - s) / 2, (g.height - s) / 2, s, s, 0, 0, 720, 720); g.close(); foto = true; } } catch (e) {} // gambar rusak: pakai lukisan
    if (!foto) { this.lukis(x, 720, 720, a); const w = this.palet(a)[0]; return { kanvas: c, foto, warna: w, tinta: this.tinta(w) }; }
    // warna punggung diambil dari bagian gambar yang paling berwarna
    const k = document.createElement('canvas'); k.width = k.height = 12; const y = k.getContext('2d', { willReadFrequently: true }); y.drawImage(c, 0, 0, 12, 12); const d = y.getImageData(0, 0, 12, 12).data; let pilih = [60, 50, 45], nilai = -1;
    for (let i = 0; i < d.length; i += 4) { const r = [d[i], d[i + 1], d[i + 2]], n = (Math.max(...r) - Math.min(...r)) + 40 * (1 - Math.abs(Math.max(...r) - 150) / 150); if (n > nilai) { nilai = n; pilih = r; } }
    const w = '#' + pilih.map(v => v.toString(16).padStart(2, '0')).join(''); return { kanvas: c, foto, warna: w, tinta: this.tinta(w) };
  },
  palet: a => PALET[angka(a.id) % PALET.length], tinta: w => terang(w) > .5 ? '#1a0f0a' : '#fff6e4',
  lukis(x, w, h, a) {
    const p = this.palet(a), n = angka(a.id + 'pola') % 5, u = Math.min(w, h); x.save(); x.beginPath(); x.rect(0, 0, w, h); x.clip(); x.fillStyle = p[0]; x.fillRect(0, 0, w, h);
    const cy = h * .68, lingkar = (cx, y, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(cx, y, r, 0, TAU); x.fill(); };
    if (n === 0) [.44, .34, .24, .14].forEach((r, i) => lingkar(w / 2, cy, u * r, p[[1, 3, 2, 0][i]]));
    else if (n === 1) for (let i = 0; i < 4; i++) { x.strokeStyle = p[[1, 2, 3, 1][i]]; x.lineWidth = u * .075; x.beginPath(); x.arc(0, h, u * (.78 - i * .11), 0, TAU); x.stroke(); }
    else if (n === 2) { x.translate(w / 2, h); for (let i = 0; i < 12; i++) { x.fillStyle = p[1 + i % 2]; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, h * .62, Math.PI * (1 + i / 12), Math.PI * (1 + (i + 1) / 12)); x.fill(); } lingkar(0, 0, u * .2, p[3]); x.setTransform(1, 0, 0, 1, 0, 0); }
    else if (n === 3) for (let i = 0; i < 5; i++) { x.fillStyle = p[[1, 3, 2, 0, 1][i]]; x.beginPath(); x.moveTo(0, h); for (let k = 0; k <= 40; k++) x.lineTo(k / 40 * w, h * (.5 + i * .1) + Math.sin(k / 40 * TAU * 1.2 + i * .5) * u * .05); x.lineTo(w, h); x.fill(); }
    else { const s = u / 6; for (let i = 0; i * s < w; i++) for (let j = 0; j < 3; j++) { x.fillStyle = p[(i + j) % 3 + 1]; x.beginPath(); x.arc((i + (j % 2 ? 0 : 1)) * s, h - j * s, s, Math.PI, Math.PI * 1.5 + (j % 2 ? Math.PI / 2 : 0)); x.lineTo((i + (j % 2 ? 0 : 1)) * s, h - j * s); x.fill(); } }
    x.fillStyle = this.tinta(p[0]); const y = paragraf(x, a.nama, u * .07, u * .07, w - u * .14, u * .14, 2); if (a.artis) paragraf(x, a.artis, u * .075, y + u * .02, w - u * .15, u * .062, 1, ISI, '700');
    x.restore();
  },
  // bagian depan wadah dengan bentuk apa pun
  depan(x, w, h, a, c) {
    if (!c.foto) return this.lukis(x, w, h, a); if (h / w < 1.15) { const s = Math.max(w, h); return x.drawImage(c.kanvas, (w - s) / 2, (h - s) / 2, s, s); }
    x.fillStyle = c.warna; x.fillRect(0, 0, w, h); x.drawImage(c.kanvas, 0, 0, w, w); const b = h - w; x.fillStyle = c.tinta; x.fillRect(0, w, w, 5);
    const y = paragraf(x, a.nama, w * .07, w + b * .14, w * .86, Math.min(b * .3, w * .13), 2); if (a.artis) paragraf(x, a.artis, w * .07, y + b * .05, w * .86, Math.min(b * .15, w * .07), 1, ISI, '700');
  },
  // tulisan punggung memanjang dari atas ke bawah
  punggung(x, w, h, a, c) {
    x.fillStyle = c.warna; x.fillRect(0, 0, w, h); x.fillStyle = c.tinta; x.fillRect(0, h * .035, w, 4); x.fillRect(0, h * .965, w, 4); x.save(); x.translate(w / 2, 0); x.rotate(Math.PI / 2); x.textBaseline = 'middle';
    tulis(x, a.nama, h * .06, 2, a.artis ? h * .54 : h * .88, w * .58); if (a.artis && a.artis !== a.nama) { x.textAlign = 'right'; tulis(x, a.artis, h * .94, 2, h * .3, w * .36, ISI, '700'); } x.restore();
  },
  daftarLagu(x, w, h, a, lagu, c) {
    x.fillStyle = '#fbf6e6'; x.fillRect(0, 0, w, h); x.fillStyle = c.warna; x.fillRect(0, 0, w, h * .025); x.fillStyle = '#1a1512'; let y = paragraf(x, a.nama, w * .07, h * .05, w * .86, w * .1, 2) + h * .025;
    const t = Math.min(h * .062, (h - y - 20) / Math.max(1, lagu.length)); lagu.slice(0, 24).forEach((l, i) => { x.font = `600 ${Math.max(12, t * .62)}px ${ISI}`; x.fillText(pendek(`${i + 1}. ${l.judul}`, 34), w * .07, y + t * (i + .7)); });
  }
};
