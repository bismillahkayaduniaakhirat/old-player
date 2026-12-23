// Antrean lagu: urutan, acak, dan ulangi. Tidak tahu apa pun soal tampilan.
class Antrean {
  constructor() { this.isi = []; this.i = -1; this.acak = false; this.ulang = 'tidak'; this.asli = []; this.nomor = 0; }
  bungkus(id) { return { k: ++this.nomor, id }; }
  get kini() { return this.isi[this.i] || null; }
  static kocok(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  ganti(ids, mulai = 0) {
    this.isi = ids.map(i => this.bungkus(i)); this.asli = this.isi.slice(); this.i = this.isi.length ? mulai : -1;
    if (this.acak && this.isi.length) { const [k] = this.isi.splice(mulai, 1); this.isi = [k, ...Antrean.kocok(this.isi)]; this.i = 0; }
  }
  sisip(ids, berikutnya) {
    const b = ids.map(i => this.bungkus(i)); this.isi.splice(berikutnya ? this.i + 1 : this.isi.length, 0, ...b); this.asli.push(...b); if (this.i < 0 && this.isi.length) this.i = 0;
  }
  setAcak(v) {
    this.acak = v; const k = this.kini; if (!k) return;
    if (v) { this.asli = this.isi.slice(); this.isi = [k, ...Antrean.kocok(this.isi.filter(x => x !== k))]; this.i = 0; }
    else { const ada = new Set(this.isi); this.isi = this.asli.filter(x => ada.has(x)); this.i = this.isi.indexOf(k); }
  }
  pindah(dari, ke) { if (dari === ke || !this.isi[dari]) return; const k = this.kini, [x] = this.isi.splice(dari, 1); this.isi.splice(ke, 0, x); this.i = this.isi.indexOf(k); if (!this.acak) this.asli = this.isi.slice(); }
  // mengembalikan true kalau lagu yang sedang diputar ikut terbuang
  buang(uji) {
    const k = this.kini, sesudah = this.isi.slice(this.i + 1).find(x => !uji(x)), kena = !!k && uji(k);
    this.isi = this.isi.filter(x => !uji(x)); this.asli = this.asli.filter(x => !uji(x));
    this.i = this.isi.indexOf(kena ? sesudah : k); if (this.i < 0 && this.isi.length) this.i = 0;
    return kena;
  }
  // otomatis: lagu habis sendiri, bukan karena tombol
  maju(otomatis) {
    if (!this.isi.length) return false;
    if (otomatis && this.ulang === 'satu') return true;
    if (this.i + 1 < this.isi.length) { this.i++; return true; }
    if (this.ulang === 'tidak' && otomatis) return false;
    this.i = 0; return true;
  }
  mundur() { if (!this.isi.length) return false; this.i = this.i > 0 ? this.i - 1 : this.ulang === 'semua' ? this.isi.length - 1 : 0; return true; }
}
if (typeof module !== 'undefined') module.exports = { Antrean };
