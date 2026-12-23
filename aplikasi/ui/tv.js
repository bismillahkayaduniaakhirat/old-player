// TV tabung: tempat pemutar resmi YouTube. Videonya selalu terlihat dan tidak ditutupi apa pun, sesuai aturan YouTube.
const Tv = {
  id: null, waktu: 0, durasi: 0, volume: 80, siap: false, sudah: false, saat: {},
  kirim(d) { if (this.siap) this.bingkai.contentWindow.postMessage(d, 'putaran://yt'); },
  // pemutar baru dimuat saat pertama kali dibutuhkan, jadi tidak ada sambungan ke YouTube sebelum itu
  muat(id, pos, main) {
    this.id = id; this.waktu = pos; this.durasi = 0; this.sudah = false; this.mau = null; this.pesanan = { a: 'muat', id, pos, main };
    if (this.bingkai) return this.kirim(this.pesanan);
    const f = this.bingkai = document.createElement('iframe'); f.allow = 'autoplay; fullscreen; encrypted-media'; f.title = 'YouTube'; f.src = 'putaran://yt/yt.html'; document.getElementById('layar').append(f);
  },
  // laporan YouTube bisa telat; selama sedetik setelah perintah dari aplikasi, perintah itu yang berlaku
  ingat(v) { this.mau = { v, t: performance.now(), sisa: 4 }; },
  main(v) { this.ingat(v); if (this.pesanan) this.pesanan.main = v; this.kirim({ a: 'main', v }); },
  loncat(v) { this.waktu = v; if (this.pesanan) this.pesanan.pos = v; this.kirim({ a: 'loncat', v }); },
  suara(v) { this.volume = v; this.kirim({ a: 'volume', v }); },
  // dibuang seluruhnya saat bukan giliran video, supaya tidak ada yang jalan diam-diam
  tutup() { this.id = this.pesanan = null; this.siap = false; this.bingkai?.remove(); this.bingkai = null; },
  terima(d) {
    if (d.n === 'halaman') { this.siap = true; this.kirim({ a: 'volume', v: this.volume }); if (this.pesanan) this.kirim(this.pesanan); return; }
    if (d.id !== this.id && d.v !== 'jaringan') return;
    if (d.n === 'waktu') { if (this.sudah) this.waktu = d.v; if (d.dur && d.dur !== this.durasi) { this.durasi = d.dur; this.saat.durasi?.(d.dur); } }
    else if (d.n === 'keadaan') {
      if (d.v === 1 && !this.sudah && this.mau?.v !== false) this.ingat(true);
      if ((d.v === 1 || d.v === 2) && this.mau && this.mau.v !== (d.v === 1) && this.mau.sisa-- > 0 && performance.now() - this.mau.t < 1000) return this.kirim({ a: 'main', v: this.mau.v });
      if (d.v === 1) { this.sudah = true; this.saat.main?.(true); } else if (d.v === 2 && this.sudah) this.saat.main?.(false); else if (d.v === 0 && this.sudah) { this.sudah = false; this.saat.selesai?.(); } }
    else if (d.n === 'galat') this.saat.galat?.(d.v);
  }
};
addEventListener('message', e => { if (e.origin === 'putaran://yt' && e.source === Tv.bingkai?.contentWindow) Tv.terima(e.data); });
