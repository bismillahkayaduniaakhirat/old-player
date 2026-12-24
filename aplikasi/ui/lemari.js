// Lemari album: rak kayu berisi wadah, dan gerakan media keluar dari wadahnya.
// Ukuran wadah w x h x d; "lebar" adalah tebal punggung.
const WADAH = { kaset: [7, 10.9, 1.7], cd: [13.2, 12.4, 1.2], vhs: [10.8, 19.2, 2.9], piringan: [12.3, 12.3, .9], gramofon: [9.4, 9.4, .9], reel: [9.2, 9.2, 1.9], disket: [9.7, 10.1, .95], minidisc: [7.7, 7.3, 1.25] };
// Cara wadah melepas isinya. buka: seperti buku, sarung: isi ditarik keluar ke arah yang disebut.
// ukuran: bidang pandang, diam: tempat wadah berdiri sesudah kosong [x, y, z, rx, ry, rz, skala], tegak: isi tersimpan berdiri.
const CARA = {
  kaset: { buka: 1, tegak: 1, ukuran: [13.6, 9.6], diam: [4.6, .7, -4.6, .05, -.24, -.07, 1] }, minidisc: { buka: 1, ukuran: [10.8, 8.8], diam: [3.5, 1.1, -3.4, .05, -.24, -.07, 1] },
  vhs: { sarung: 'atas', tegak: 1, ukuran: [21.5, 14], diam: [7.4, .6, -6, .04, -.24, -.06, .8] }, disket: { sarung: 'atas', ukuran: [13.8, 11.6], diam: [4.4, 1.2, -3.8, .05, -.24, -.07, 1] },
  piringan: { sarung: 'kanan', ukuran: [19.5, 15.5], diam: [7.6, 3.4, -8, -.05, -.24, -.06, 1] }, gramofon: { sarung: 'kanan', ukuran: [22, 20], diam: [9, -4.2, -4, -.08, -.3, -.04, 1] }, reel: { buka: 1, ukuran: [21, 17], diam: [9.8, 4.6, -7, .02, -.24, -.06, 1] }
};
const AKHIR = 2.4, PLASTIK = { kaset: 1, cd: 1, minidisc: 1 };
const texPunggung = (d, h, a, c) => gambar(Math.round(1024 * d / h), 1024, (x, W, H) => Sampul.punggung(x, W, H, a, c));

// Wadah sederhana untuk di rak: kartu bercover, dengan selubung bening untuk yang berbahan plastik.
function buatKotak(id) {
  const [w, h, d] = WADAH[id], p = PLASTIK[id], g = Grup(), i = p ? .12 : 0, kertas = () => bahan('#efe6d2', .7), M = Array.from({ length: 6 }, kertas);
  g.add(bayang(new THREE.Mesh(new THREE.BoxGeometry(w - i * 2, h - i * 2, d - i * 2), M))); if (p) { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bening('#ffffff', .13)); k.renderOrder = 1; g.add(k); }
  g.pasang = async (a, depan) => {
    const c = await Sampul.kotak(a); if (g.mati) return; const isi = (n, t) => { M[n].map?.dispose(); M[n].map = t; M[n].color.set('#ffffff'); M[n].needsUpdate = true; };
    isi(1, texPunggung(d, h, a, c)); [0, 2, 3, 5].forEach(n => M[n].color.set(c.warna)); if (depan) isi(4, gambar(512, Math.round(512 * h / w), (x, W, H) => Sampul.depan(x, W, H, a, c))); g.berdepan = !!depan;
  };
  g.buang = () => { g.mati = true; g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); [].concat(o.material).forEach(m => { m.map?.dispose(); m.dispose(); }); } }); };
  return g;
}

const pasangPeta = (m, t) => { m.map?.dispose(); m.map = t; m.color.set('#ffffff'); m.needsUpdate = true; };
const petaDepan = (w, h, a, c) => gambar(800, Math.round(800 * h / w), (x, W, H) => Sampul.depan(x, W, H, a, c));

// Wadah yang dibuka seperti buku: plastik bening untuk kaset dan MiniDisc, dus karton untuk pita reel.
// Kartunya memuat cover, punggung, dan daftar lagu di dalam.
function buatWadahBuka(id) {
  const [w, h, d] = WADAH[id], karton = !PLASTIK[id], g = Grup(), t = .12, pl = bening('#e9eef0', .2), badan = bahan('#2b2a2d', karton ? .75 : .3), putih = () => bahan('#efe6d2', .7);
  const bak = ikat(Grup(), di(balok(w, h, t, badan), 0, 0, -d / 2 + t / 2), di(balok(t, h, d - .3, badan), w / 2 - t / 2, 0, -.12), ...[-1, 1].map(s => di(balok(w, t, d - .3, badan), 0, s * (h / 2 - t / 2), -.12)));
  if (id === 'kaset') bak.add(...[-1, 1].map(s => di(balok(.9, .9, .5, badan), 0, s * 2.13, -d / 2 + .3)));
  const tutup = di(Grup(), -w / 2, 0, -d / 2 + t), kartu = [putih(), putih(), putih()], i = karton ? 0 : .3;
  const bidang = (a, b, m) => { const k = new THREE.Mesh(new THREE.PlaneGeometry(a, b), m); k.receiveShadow = true; return k; };
  const muka = di(bidang(w - i, h - i, kartu[0]), w / 2, 0, d - (karton ? .11 : .28)), dalam = di(bidang(w - i, h - i, kartu[2]), w / 2, 0, d - .285), pg = di(bidang(d - .3, h - i, kartu[1]), karton ? -.01 : .14, 0, d / 2 - .1); pg.rotation.y = -Math.PI / 2; dalam.rotation.y = Math.PI;
  tutup.add(muka, dalam, pg); const kaca = [di(balok(w, h, t, karton ? badan : pl), w / 2, 0, d - t * 1.5), di(balok(t, h, d - .2, karton ? badan : pl), t / 2, 0, d / 2 - .1)]; if (!karton) kaca.forEach(k => { k.castShadow = false; k.renderOrder = 1; }); tutup.add(...kaca);
  g.add(bak, tutup); g.tutup = tutup;
  g.pasang = async (a, lagu) => { const c = await Sampul.kotak(a); if (karton) badan.color.set(c.warna); pasangPeta(kartu[0], petaDepan(w, h, a, c)); pasangPeta(kartu[1], texPunggung(d, h, a, c)); pasangPeta(kartu[2], gambar(700, Math.round(700 * h / w), (x, W, H) => Sampul.daftarLagu(x, W, H, a, lagu, c))); };
  return g;
}

// Sarung karton yang terbuka di satu sisi, untuk piringan, VHS, dan disket.
function buatSarung(id) {
  const [w, h, d] = WADAH[id], atas = CARA[id].sarung === 'atas', t = .07, g = Grup(), luar = bahan('#efe6d2', .7), kraf = bahan('#b99a6e', .9), depan = bahan('#efe6d2', .55), sisi = bahan('#efe6d2', .6);
  const papan = (W, H, D, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), m); bayang(o); g.add(di(o, x, y, z)); };
  papan(w, h, t, 0, 0, d / 2 - t / 2, [luar, luar, luar, luar, depan, kraf]); papan(w, h, t, 0, 0, -d / 2 + t / 2, [luar, luar, luar, luar, kraf, luar]); papan(t, h, d - 2 * t, -w / 2 + t / 2, 0, 0, [kraf, sisi, luar, luar, luar, luar]); papan(w, t, d - 2 * t, 0, -h / 2 + t / 2, 0, luar);
  if (atas) papan(t, h, d - 2 * t, w / 2 - t / 2, 0, 0, luar); else papan(w, t, d - 2 * t, 0, h / 2 - t / 2, 0, luar);
  g.pasang = async a => { const c = await Sampul.kotak(a); luar.color.set(c.warna); pasangPeta(depan, petaDepan(w, h, a, c)); pasangPeta(sisi, texPunggung(d, h, a, c)); };
  return g;
}

class Lemari {
  constructor(pg) {
    this.pg = pg; pg.lemari = this; this.akar = Grup(); this.badan = Grup(); this.akar.add(this.badan); this.akar.visible = false; this.terbang = Grup(); this.lepasan = Grup(); pg.adegan.add(this.akar, this.terbang, this.lepasan);
    Object.assign(this, { P: AKHIR, arah: 0, asal: 'bawah', daftar: [], m: null, a: null, sorot: -1, gulir: 0, tGulir: 0, isi: new Map(), kotak: null, keluar: 1, usai: null, muka: true, lagu: [], wadah: {}, tahanLengan: false }); this.sementara = [new THREE.Vector3(), new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Euler()];
  }
  get buka() { return this.asal === 'rak' && this.P < 1; }
  get sibuk() { return this.arah !== 0; }
  get jeda() { return this.pg.langsung ? 0 : this.m.obj.cakram ? 2350 : 1900; } // lagu mulai saat medianya sudah di tempat
  ukuran(m) { return this.a && CARA[m.id]?.ukuran || null; }
  media(m) {
    if (this.m === m) return; this.m = m; const id = m.id, w = this.wadah[id] = this.wadah[id] || (id === 'cd' ? buatKotak(id) : CARA[id].buka ? buatWadahBuka(id) : buatSarung(id));
    this.terbang.clear(); this.terbang.add(w); this.lepasan.clear(); if (this.a) this.kenakan(); this.susun();
  }
  kenakan() { const w = this.wadah[this.m.id], k = JSON.stringify(this.a) + Bahasa.kini; if (w.kunci === k) return; w.kunci = k; return w.pasang(this.a, this.m.id === 'cd' || this.lagu); }
  // album yang medianya sedang di luar
  async pasang(a, lagu = []) { this.a = a; this.lagu = lagu; if (a) await this.kenakan(); }
  isiRak(daftar) { this.daftar = daftar; this.sorot = -1; this.susun(); }

  // ---------- rak kayu ----------
  susun() {
    if (!this.m) return; this.isi.forEach(k => k.buang()); this.isi.clear(); this.badan.traverse(o => { if (o.isMesh && !o.userData.wadah) { o.geometry.dispose(); [].concat(o.material).forEach(m => m.dispose()); } }); this.badan.clear();
    const [w, h, d] = WADAH[this.m.id], n = this.daftar.length, TR = h + 2.3, kol = Math.max(2, Math.round(1.6 * 2 * TR / (w + 1.4))), L = kol * (w + 1.4), muka = n <= kol * 2, lebar = muka ? L / kol : d + .16, per = muka ? kol : Math.floor((L - .6) / lebar), baris = Math.max(2, Math.ceil(n / per)), dalam = muka ? 5 : w + 1;
    const A = 2.6, B = 4.2, t = 1; Object.assign(this, { muka, lebar, per, baris, TR, L, dalam, A, w, h, d, tinggi: A + 2 * TR + B, maksGulir: (baris - 2) * TR }); this.tGulir = Math.min(this.tGulir, this.maksGulir);
    this.kayu = this.kayu || [texKayu('#7a4120', '#d08a4c'), texKayu('#6b3a1e', '#a9683a')]; const k = bahan('#ffffff', .5, 0, { map: this.kayu[0] }), gelap = bahan('#ffffff', .75, 0, { map: this.kayu[1] }), emas = bahan('#c99a45', .3, 1);
    const atas = this.tinggi / 2, H = A + baris * TR + B, y0 = atas - A, b = this.badan, papan = (W, T, D, x, y, z, m = k) => { const o = di(balok(W, T, D, m), x, y, z); b.add(o); return o; };
    papan(L + 2 * t, H - 1, .4, 0, atas - H / 2, -dalam - .2, gelap); [-1, 1].forEach(s => papan(t, H - 1, dalam + .6, s * (L + t) / 2, atas - H / 2, -dalam / 2 + .1));
    papan(L + 2 * t + 1.6, .7, dalam + 2, 0, atas - .35, -dalam / 2 + .6); papan(L + 2 * t + .7, .6, dalam + 1.3, 0, atas - 1, -dalam / 2 + .35); papan(L, A - 1.3, dalam, 0, atas - 1.3 - (A - 1.3) / 2, -dalam / 2);
    for (let r = 1; r <= baris; r++) papan(L, .7, dalam + .2, 0, y0 - r * TR - .35, -dalam / 2 + .1);
    const yl = y0 - baris * TR - .7 - (B - 1.5) / 2; papan(L, B - 1.5, dalam - .4, 0, yl, -dalam / 2 - .2); [-1, 1].forEach(s => { papan(L / 2 - .9, B - 2.3, .5, s * L / 4, yl, .05); b.add(di(new THREE.Mesh(new THREE.SphereGeometry(.42, 24, 16), emas), s * L / 4, yl, .6)); });
    papan(L + 2 * t + 1, .8, dalam + 1.4, 0, atas - H + .4, -dalam / 2 + .4);
    const plat = stiker(kotakBulat(9, 1.05, .2), 9, 1.05, gambar(720, 84, (x, W, H2) => { x.fillStyle = '#d6a84f'; x.fillRect(0, 0, W, H2); x.fillStyle = '#2a1408'; x.textAlign = 'center'; tulis(x, T(this.m.nama), W / 2, 62, W - 60, 56); x.textAlign = 'left'; }), .35, { metalness: .4 }); b.add(di(plat, 0, atas - 1.95, .06));
  }
  letak(i, p) { // posisi wadah ke-i di rak; p: seberapa jauh ditarik maju
    const r = Math.floor(i / this.per), c = i % this.per, y = this.tinggi / 2 - this.A - (r + 1) * this.TR + this.h / 2, x = -this.L / 2 + (this.muka ? 0 : .3) + (c + .5) * this.lebar;
    return this.muka ? [x, y + .05 + p * .5, -2.2 + p * 3, -.09 * (1 - p), 0] : [x, y + p * .4, -this.w / 2 - .2 + p * (this.w / 2 + 3), 0, Math.PI / 2 - p * 1.15];
  }
  rakSelaras(dt) {
    const a = Math.max(0, Math.floor(this.gulir / this.TR) - 1) * this.per, z = Math.min(this.daftar.length, (Math.ceil(this.gulir / this.TR) + 3) * this.per);
    this.isi.forEach((k, i) => { if (i < a || i >= z) { this.badan.remove(k); k.buang(); this.isi.delete(i); } });
    for (let i = a; i < z; i++) {
      let k = this.isi.get(i); if (!k) { k = buatKotak(this.m.id); k.traverse(o => { o.userData.wadah = true; }); k.p = 0; k.pasang(this.daftar[i], this.muka); this.isi.set(i, k); this.badan.add(k); }
      const s = i === this.sorot; if (s && !k.berdepan && !k.minta) { k.minta = true; k.pasang(this.daftar[i], true); }
      k.p += ((s ? 1 : 0) - k.p) * (this.pg.langsung ? 1 : 1 - Math.exp(-dt * 11)); const [x, y, zz, rx, ry] = this.letak(i, k.p); k.position.set(x, y, zz); k.rotation.set(rx, ry, 0); k.visible = !(this.P > 0 && this.a && this.daftar[i].id === this.a.id);
    }
  }
  geserGulir(v) { this.tGulir = Math.max(0, Math.min(this.maksGulir || 0, this.tGulir + v)); }
  tampakkan(i) { if (i < 0) return; const y = Math.floor(i / this.per) * this.TR; if (y < this.tGulir) this.tGulir = y; else if (y > this.tGulir + this.TR) this.tGulir = y - this.TR; }
  // titik layar ke nomor album; kolom di bawah kursor selalu yang disorot, jadi yang diklik selalu yang terlihat maju
  cari(x, y) {
    const p = this.pg, r = this.sinar = this.sinar || new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(x / p.W * 2 - 1, 1 - y / p.H * 2), p.kamera); const o = r.ray.origin, d = r.ray.direction, s = this.akar.scale.x, t = (this.akar.position.z - o.z) / d.z;
    const lx = (o.x + d.x * t - this.akar.position.x) / s, ly = (o.y + d.y * t - this.akar.position.y) / s, b = Math.floor((this.tinggi / 2 - this.A - ly + this.gulir) / this.TR), k = Math.floor((lx + this.L / 2 - (this.muka ? 0 : .3)) / this.lebar), i = b * this.per + k;
    return b >= 0 && k >= 0 && k < this.per && i < this.daftar.length ? i : -1;
  }

  // ---------- keluar dan masuk ----------
  jalan(arah, asal) {
    if (asal) this.asal = asal; this.usai?.(); const p = this.pg; p.rot.bebas = false; p.rot.tx = p.terpasang.putar[0]; p.rot.ty = p.terpasang.putar[1]; p.rot.y = ((p.rot.y + Math.PI) % TAU + TAU) % TAU - Math.PI; p.tZoom = 1;
    if (this.asal === 'rak' && this.a) this.tampakkan(this.daftar.findIndex(x => x.id === this.a.id));
    this.lepasan.clear(); if (p.langsung) { this.P = arah > 0 ? AKHIR : 0; this.arah = 0; return Promise.resolve(); } this.arah = arah; return new Promise(r => { this.usai = r; });
  }
  ambil() { this.sorot = -1; return this.jalan(1); }
  simpan(asal) { return this.jalan(-1, asal); }
  gambar(dt, m) {
    const p = this.pg, [v3, q1, q2, eu] = this.sementara;
    if (this.arah) { this.P += dt * (this.arah > 0 ? 1 : -2.4); if (this.arah > 0 ? this.P >= AKHIR : this.P <= 0) { this.P = Math.max(0, Math.min(AKHIR, this.P)); this.arah = 0; const u = this.usai; this.usai = null; u?.(); } }
    const P = this.P, rak = this.asal === 'rak', v = rak ? 1 - halus(.4, 1.05, P) : 0, px = 2 * p.kamera.position.z * Math.tan(13 * Math.PI / 180) / p.H, t = this.terbang, id = this.m?.id;
    this.akar.visible = v > .001 && !!this.kotak; let s = 1;
    if (rak && this.kotak) {
      const K = this.kotak; s = Math.min(K.w * px / (this.L + 3.8), K.h * px / this.tinggi); this.akar.scale.setScalar(s); this.akar.position.set(K.dx * px, -K.dy * px - (1 - v) * p.H * px * 1.1, 0);
      this.gulir += (this.tGulir - this.gulir) * (p.langsung ? 1 : 1 - Math.exp(-dt * 12)); this.badan.position.y = this.gulir; if (this.akar.visible) this.rakSelaras(dt);
    }
    const C = CARA[id], ada = !!this.a, cakram = m === this.m && ada && m.obj.cakram, luar = P >= AKHIR;
    // pemutar naik dari bawah sesudah piringannya keluar dari sarung; media lain memang tersimpan di dalam wadah
    p.tumpu.visible = luar || (cakram ? P > 1.4 : ada ? P > 1 : P > 1); p.tumpu.position.y = !luar && cakram ? -(1 - halus(1.45, 2, P)) * p.H * px : 0; if (!luar && !ada) p.tumpu.scale.multiplyScalar(Math.max(.001, halus(1, 1.6, P)));
    this.keluar = id === 'cd' && ada ? Math.max(0, Math.min(1, (P - 1) / (AKHIR - 1))) : 1; this.tahanLengan = !!cakram && !luar;
    const I = m.obj.isi, D = CARA[m.id], utuh = ada && D && !m.obj.cakram, H = WADAH[m.id][1], tarik = halus(1, 1.45, P);
    I.position.set(0, utuh && D.sarung ? H * .42 * tarik * (1 - halus(1.5, 2.15, P)) : 0, utuh ? D.buka ? (halus(1.25, 1.65, P) - halus(1.95, 2.38, P)) * 5 : (halus(1.4, 1.7, P) - halus(1.8, 2.35, P)) * 3 : 0); I.rotation.z = utuh && D.tegak ? Math.PI / 2 * (1 - halus(1.5, 2.1, P)) : 0;
    if (m.obj.cakram) { m.obj.cakram.visible = luar || !cakram; m.obj.serta.forEach(o => { o.visible = m.obj.cakram.visible; }); }
    this.lepasan.visible = false; t.visible = ada && !!this.kotak && P > 0 && (id === 'cd' ? P < 1 : m === this.m || rak && P < 1); if (!t.visible) return;
    // asal: tempatnya di rak, atau dari bawah layar kalau lemari tertutup
    const i = rak ? this.daftar.findIndex(x => x.id === this.a.id) : -1, a = halus(0, .4, P), b = halus(.25, 1, P), hadap = this.hadap = this.hadap || new THREE.Quaternion(); if (this.m.obj.cakram) hadap.setFromEuler(eu.set(.1, -.28, 0)); else hadap.copy(p.tumpu.quaternion);
    if (i >= 0) { const [x, y, z, rx, ry] = this.letak(i, a); t.position.set(this.kotak.dx * px + x * s, -this.kotak.dy * px + (y + this.gulir) * s, z * s); q1.setFromEuler(eu.set(rx, ry, 0)); } else { t.position.set(0, -p.H * px * .9, 2); q1.copy(hadap); s = .7; }
    t.position.lerp(v3.set(0, 0, 0), b); t.quaternion.slerpQuaternions(q1, hadap, b); let u = s + (1 - s) * b;
    if (C) {
      const W = WADAH[id], w = this.wadah[id], [x, y, z, rx, ry, rz, sk] = C.diam, c = cakram ? halus(1.4, 2, P) : C.buka ? halus(1.5, 2.1, P) : halus(1.4, 2.2, P);
      if (C.buka) w.tutup.rotation.y = -2.1 * halus(.95, 1.35, P) * (1 - halus(1.65, 2, P)); else t.position.add(v3.set(C.sarung === 'kanan' ? -W[0] * .38 * tarik : 0, C.sarung === 'atas' ? -W[1] * .62 * tarik : 0, 0).applyQuaternion(hadap));
      if (cakram && P > 1 && !luar) this.terbangkanCakram(m, P, tarik, C, W, hadap);
      t.position.lerp(v3.set(x + p.bongkar * 3, y, z - p.bongkar * 5), c); t.quaternion.slerp(q2.setFromEuler(eu.set(rx, ry, rz)), c); u *= 1 + (sk - 1) * c; if (luar) u *= p.tumpu.scale.x; // lalu wadahnya berdiri di belakang
    }
    t.scale.setScalar(Math.max(.001, u));
  }
  // piringan atau gulungan melayang dari wadahnya ke pemutar, lalu turun ke porosnya
  terbangkanCakram(m, P, tarik, C, W, hadap) {
    const L = this.lepasan, asli = m.obj.cakram; if (!L.children.length || L.asli !== asli) { L.clear(); L.asli = asli; const k = asli.clone(true); k.visible = true; k.position.set(0, 0, 0); k.rotation.set(0, 0, 0); L.add(k); }
    const v = this.v4 = this.v4 || new THREE.Vector3(), n = this.v5 = this.v5 || new THREE.Vector3(), q = this.q4 = this.q4 || new THREE.Quaternion(), g = halus(1.65, 2.2, P); L.visible = true;
    L.position.set(C.sarung ? W[0] * .5 * tarik : 0, 0, C.sarung ? 0 : 5 * halus(1.25, 1.6, P)).applyQuaternion(hadap); L.position.z += 4 * halus(1.4, 1.7, P); asli.getWorldPosition(v); asli.getWorldQuaternion(q); n.set(0, 0, 1).applyQuaternion(q);
    v.addScaledVector(n, 3 * (1 - halus(2.1, 2.4, P))); L.position.lerp(v, g); L.quaternion.slerpQuaternions(hadap, q, g);
  }
}
