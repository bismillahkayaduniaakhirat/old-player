// Delapan media, dibuat dari geometri Three.js. Ukuran mendekati sentimeter asli.
THREE.ColorManagement.legacyMode = false;
const TAU = Math.PI * 2;

// ---------- alat bantu ----------
const bahan = (warna, kasar = .5, logam = 0, lain = {}) => new THREE.MeshStandardMaterial({ color: warna, roughness: kasar, metalness: logam, envMapIntensity: logam > .6 ? 2.1 : 1, ...lain });
const bening = (warna = '#ffffff', op = .16) => new THREE.MeshPhysicalMaterial({ color: warna, roughness: .08, transparent: true, opacity: op, depthWrite: false, clearcoat: 1 });
const HITAM = () => bahan('#151515', .55), KROM = () => bahan('#d9dadc', .22, 1), PUTIH = () => bahan('#f3f1ea', .45);

function kotakBulat(w, h, r, x = 0, y = 0, Kelas = THREE.Shape) {
  const s = new Kelas(), a = x - w / 2, b = y - h / 2;
  s.moveTo(a + r, b); s.lineTo(a + w - r, b); s.absarc(a + w - r, b + r, r, -Math.PI / 2, 0);
  s.lineTo(a + w, b + h - r); s.absarc(a + w - r, b + h - r, r, 0, Math.PI / 2);
  s.lineTo(a + r, b + h); s.absarc(a + r, b + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(a, b + r); s.absarc(a + r, b + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
const lubang = (w, h, r, x, y) => kotakBulat(w, h, r, x, y, THREE.Path);
const bulat = (r, x = 0, y = 0, K = THREE.Path) => { const p = new K(); p.absarc(x, y, r, 0, TAU); return p; };
const poli = (t, K = THREE.Shape) => { const s = new K(); t.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };
function tebal(bentuk, d, m, b = .05, seg = 20) {
  const g = new THREE.ExtrudeGeometry(bentuk, { depth: Math.max(.001, d - 2 * b), bevelEnabled: b > 0, bevelSize: b, bevelOffset: -b, bevelThickness: b, bevelSegments: 3, curveSegments: seg });
  g.translate(0, 0, -(d - 2 * b) / 2);
  return bayang(new THREE.Mesh(g, m));
}
const bayang = o => { o.castShadow = o.receiveShadow = true; return o; };
const tabung = (r, h, m, seg = 64, r2 = r) => { const g = new THREE.CylinderGeometry(r, r2, h, seg); g.rotateX(Math.PI / 2); return bayang(new THREE.Mesh(g, m)); };
const balok = (w, h, d, m) => bayang(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m));
const di = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); return o; };
const lepas = (o, x = 0, y = 0, z = 0) => { o.userData.lepas = new THREE.Vector3(x, y, z); o.userData.asal = o.position.clone(); return o; };
const ikat = (g, ...a) => { g.add(...a); return g; };
const Grup = () => new THREE.Group();
const halus = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

// Tekstur kanvas. Yang memakai data label digambar ulang saat judul diganti.
function gambar(w, h, fn, data) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8;
  t.ulang = d => { const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); fn(x, w, h, d); t.needsUpdate = true; };
  t.ulang(data || {}); return t;
}
function stiker(bentuk, w, h, tex, kasar = .7, lain = {}) {
  const g = new THREE.ShapeGeometry(bentuk, 20), p = g.attributes.position, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
  const m = new THREE.Mesh(g, bahan('#ffffff', kasar, 0, { map: tex, ...lain })); m.receiveShadow = true; return m;
}
const JUDUL = '"Bowlby One", Impact, sans-serif', ISI = '"Familjen Grotesk", "Helvetica Neue", sans-serif';
const lamanya = e => { const s = Math.floor(e.durasi || 0); return s > 0 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : ''; };
function tulis(x, teks, kiri, dasar, lebar, ukuran, huruf = JUDUL, tebalnya = '') {
  do { x.font = `${tebalnya} ${ukuran}px ${huruf}`; ukuran -= 2; } while (x.measureText(teks).width > lebar && ukuran > 12);
  x.fillText(teks, kiri, dasar);
}
const garis = (x, warna, x0, y0, w, t, arah = 1) => warna.forEach((c, i) => { x.fillStyle = c; x.fillRect(x0, y0 + i * t * arah, w, t + .5); });

// Cakram dengan alur halus
function alur(dasar, terang, trek = []) {
  return gambar(1024, 1024, (x, w) => {
    x.fillStyle = dasar; x.fillRect(0, 0, w, w); x.translate(w / 2, w / 2);
    for (let r = 150; r < 508; r += 1.6) {
      x.strokeStyle = terang; x.globalAlpha = .1 + .35 * Math.abs(Math.sin(r * 12.99) * Math.sin(r * .31)); x.lineWidth = .8;
      x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke();
    }
    x.globalAlpha = 1; x.strokeStyle = dasar; x.lineWidth = 7;
    trek.forEach(r => { x.beginPath(); x.arc(0, 0, r * 512, 0, TAU); x.stroke(); });
  });
}
// Kilau yang diam di tempat walau cakramnya berputar, seperti piringan sungguhan
let texKilau;
function kilau(rDalam, rLuar, kuat = .4) {
  texKilau = texKilau || gambar(512, 512, (x, w) => {
    const g = x.createConicGradient(.4, w / 2, w / 2);
    [[0, 0], [.07, .1], [.11, .9], [.15, .1], [.24, 0], [.42, 0], [.5, .1], [.58, .6], [.63, .08], [.72, 0], [1, 0]].forEach(([p, a]) => g.addColorStop(p, `rgba(255,255,255,${a})`));
    x.fillStyle = g; x.fillRect(0, 0, w, w);
  });
  return new THREE.Mesh(new THREE.RingGeometry(rDalam, rLuar, 96), new THREE.MeshBasicMaterial({ map: texKilau, transparent: true, opacity: kuat, blending: THREE.AdditiveBlending, depthWrite: false }));
}

// Gulungan pita yang jari-jarinya berubah
function gulungan(rHub, rMaks, d, warna = '#3a2118') {
  const g = Grup(), N = 72;
  const tex = gambar(512, 512, (x, w) => {
    x.fillStyle = warna; x.fillRect(0, 0, w, w); x.translate(w / 2, w / 2);
    for (let r = 20; r < 256; r += 1.5) { x.strokeStyle = r % 9 < 4 ? '#000' : '#fff'; x.globalAlpha = .05 + .07 * Math.abs(Math.sin(r * 7.7)); x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); }
    // goresan melingkar agar putarannya terbaca
    x.globalAlpha = .13; x.fillStyle = '#fff';
    [.2, 2.5, 4.4].forEach((a, i) => { x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 256, a, a + .16 + i * .07); x.fill(); });
  });
  const m = bahan('#ffffff', .32, .15, { map: tex }), sisi = bahan(warna, .35, .1);
  const muka = [1, -1].map(s => { const r = bayang(new THREE.Mesh(new THREE.RingGeometry(rHub, rMaks, N, 1), m)); r.position.z = s * d / 2; if (s < 0) r.rotation.y = Math.PI; g.add(r); return r; });
  const tepiG = new THREE.CylinderGeometry(1, 1, d, N, 1, true); tepiG.rotateX(Math.PI / 2);
  const tepi = new THREE.Mesh(tepiG, sisi); g.add(tepi);
  g.atur = r => {
    if (Math.abs((g.r || 0) - r) < .002) return; g.r = r; tepi.scale.set(r, r, 1);
    muka.forEach(k => { const p = k.geometry.attributes.position, u = k.geometry.attributes.uv; for (let i = 0; i <= N; i++) { const a = i / N * TAU, c = Math.cos(a) * r, s = Math.sin(a) * r, j = N + 1 + i; p.setXY(j, c, s); u.setXY(j, c / rMaks / 2 + .5, s / rMaks / 2 + .5); u.setXY(i, Math.cos(a) * rHub / rMaks / 2 + .5, Math.sin(a) * rHub / rMaks / 2 + .5); } p.needsUpdate = u.needsUpdate = true; });
  };
  g.atur(rMaks); return g;
}
const jari = (f, a, b) => Math.sqrt(a * a + Math.max(0, Math.min(1, f)) * (b * b - a * a));

// Poros bergigi enam
function poros(rLuar, rLubang, gigi, d, m, n = 6) {
  const t = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; for (let k = 0; k <= 5; k++) { const b = a + .2 + k / 5 * (TAU / n - .4); t.push([Math.cos(b) * rLubang, Math.sin(b) * rLubang]); } t.push([Math.cos(a + TAU / n - .15) * gigi, Math.sin(a + TAU / n - .15) * gigi], [Math.cos(a + TAU / n + .15) * gigi, Math.sin(a + TAU / n + .15) * gigi]); }
  const s = bulat(rLuar, 0, 0, THREE.Shape); s.holes.push(poli(t, THREE.Path));
  return tebal(s, d, m, .03, 32);
}

// Cangkang: pelat depan, bingkai, pelat belakang
function cangkang(garisLuar, d, t, depan, belakang, m, mDepan = m) {
  const f = garisLuar(0); f.holes.push(...depan);
  const b = garisLuar(0); b.holes.push(...belakang);
  const r = garisLuar(0); r.holes.push(new THREE.Path(garisLuar(.28).getPoints(12)));
  return { depan: di(tebal(f, t, mDepan, .045), 0, 0, d / 2 - t / 2), belakang: di(tebal(b, t, m, .045), 0, 0, -d / 2 + t / 2), bingkai: tebal(r, d - 2 * t + .02, m, 0) };
}
const sekrup = (r = .16) => { const g = Grup(), a = tabung(r, .06, KROM(), 20), b = balok(r * 1.4, r * .28, .02, HITAM()), c = balok(r * .28, r * 1.4, .02, HITAM()); b.position.z = c.position.z = .031; g.add(a, b, c); g.rotation.z = Math.random() * 3; return g; };

// Lengan pemutar: sudut agar jarum berada r dari pusat cakram
function sudutLengan(px, py, L, r) { const D = Math.hypot(px, py); return Math.atan2(-py, -px) + Math.acos(Math.max(-1, Math.min(1, (L * L + D * D - r * r) / (2 * L * D)))); }
function ruas(m, x1, y1, x2, y2) { m.position.x = (x1 + x2) / 2; m.position.y = (y1 + y2) / 2; m.scale.x = Math.hypot(x2 - x1, y2 - y1); m.rotation.z = Math.atan2(y2 - y1, x2 - x1); }

function texKayu(gelap, terang) {
  return gambar(1024, 512, (x, w, h) => {
    x.fillStyle = gelap; x.fillRect(0, 0, w, h); x.strokeStyle = terang;
    for (let i = 0; i < 170; i++) { x.globalAlpha = .06 + Math.random() * .2; x.lineWidth = .6 + Math.random() * 2.4; const y = Math.random() * h, a = Math.random() * 14; x.beginPath(); x.moveTo(0, y); for (let k = 0; k <= w; k += 32) x.lineTo(k, y + Math.sin(k / 170 + i * .4) * a); x.stroke(); }
  });
}

// Warna pelangi difraksi untuk CD dan MiniDisc
const bahanPelangi = (rD, rL, kuat = 1) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { kuat: { value: kuat } },
  vertexShader: `varying vec3 P,T,N;void main(){vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;T=normalize(mat3(modelMatrix)*vec3(-position.y,position.x,0.));N=normalize(mat3(modelMatrix)*vec3(0.,0.,1.));gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `varying vec3 P,T,N;uniform float kuat;
  vec3 b(vec3 x){return max(vec3(0.),1.-x*x);}
  vec3 spek(float w){return b(vec3(4.*(w-.75),4.*(w-.5),4.*(w-.25)));}
  vec3 sinar(vec3 L,vec3 V){vec3 R=normalize(cross(N,T));vec3 H=L+V;float u=abs(dot(H,R))*1.9;float t=dot(H,T);float e=exp(-t*t*26.);vec3 c=vec3(0.);for(int i=1;i<5;i++)c+=spek(u/float(i)*1.4-.2);return c*e;}
  void main(){vec3 V=normalize(cameraPosition-P);vec3 c=sinar(normalize(vec3(.5,.9,.7)),V)+sinar(normalize(vec3(-.9,.3,.8)),V)*.8+sinar(normalize(vec3(.2,-.8,.5)),V)*.6;gl_FragColor=vec4(c*.42*kuat,1.);}`
});

// Bingkai kaset: dinding bawah berlubang lima tempat pita terlihat, dinding atas bertakik pelindung rekam.
function bingkaiKaset(d, m) {
  const g = Grup(), sisi = new THREE.Shape(); sisi.moveTo(3.75, -3.25); sisi.lineTo(4.72, -3.25); sisi.absarc(4.72, -2.87, .38, -Math.PI / 2, 0); sisi.lineTo(5.1, 2.87); sisi.absarc(4.72, 2.87, .38, 0, Math.PI / 2);
  sisi.lineTo(4.1, 3.25); sisi.lineTo(4.1, 2.97); sisi.lineTo(4.82, 2.97); sisi.lineTo(4.82, -3.13); sisi.lineTo(3.75, -3.13); sisi.closePath();
  const t = sisi.getPoints(12).map(p => [p.x, p.y]), kotak = (a, b, y0, y1, mm = m, dd = d) => g.add(di(balok(b - a, y1 - y0, dd, mm), (a + b) / 2, (y0 + y1) / 2, 0));
  g.add(tebal(poli(t), d, m, 0), tebal(poli(t.map(([x, y]) => [-x, y]).reverse()), d, m, 0)); kotak(-3.5, 3.5, 2.97, 3.25);
  [-1, 1].forEach(s => { [[3.5, 4.1, 2.82, 2.97], [.85, 1.3, -3.25, -3.13], [2.45, 2.9, -3.25, -3.13]].forEach(([a, b, y0, y1]) => s > 0 ? kotak(a, b, y0, y1) : kotak(-b, -a, y0, y1)); });
  kotak(-4.7, 4.7, -2.38, -2.32, bahan('#1b1412', .8), d - .02);
  return g;
}

// ---------- pembuat tiap media: kembalikan {isi, ukuran, tiap(s)} ----------
// s: dt, putar (laju bertanda), f (0..1 posisi lagu), main (0..1), keras (0..1), waktu, ry
const Buat = {
  kaset(d) {
    const g = Grup(), sh = bahan(d.kulit, .42), R = [1.12, 2.42], X = 2.13, Y = .35;
    const luar = i => kotakBulat(10.2 - 2 * i, 6.5 - 2 * i, .38);
    const jendela = () => [lubang(6.5, 2.15, 1.07, 0, Y), bulat(.2, -2.6, -2.75), bulat(.2, 2.6, -2.75), lubang(.42, .42, .06, -1.3, -2.8), lubang(.42, .42, .06, 1.3, -2.8)];
    const c = cangkang(luar, 1.2, .26, jendela(), jendela(), sh);
    c.bingkai = bingkaiKaset(.7, sh);
    const label = sisi => gambar(1400, 800, (x, w, h, e) => {
      x.fillStyle = '#fbf6e6'; x.fillRect(0, 0, w, h);
      garis(x, d.garis, 0, h - 64, w, 46, -1);
      x.fillStyle = '#1a1512'; tulis(x, sisi, 46, 142, 110, 116); tulis(x, e.judul, 175, 108, w - 230, 76);
      x.fillRect(175, 132, w - 230, 4); tulis(x, e.oleh, 175, 184, w - 480, 40, ISI, '600');
      x.textAlign = 'right'; x.font = `600 34px ${ISI}`; x.fillText(lamanya(e), w - 55, 184); x.textAlign = 'left';
    }, d);
    const tex = [label('A'), label('B')];
    const muka = (k, i) => {
      const s = kotakBulat(9.1, 4.75, .22); s.holes.push(lubang(6.7, 2.35, 1.17, 0, Y - .75));
      const m = stiker(s, 9.1, 4.75, tex[i]); m.position.set(0, .75, .008 + .13);
      const kaca = kotakBulat(6.5, 2.15, 1.07, 0, Y); kaca.holes.push(bulat(.72, -X, Y), bulat(.72, X, Y));
      const p = new THREE.Mesh(new THREE.ShapeGeometry(kaca, 24), bening('#cfd8dc', .2));
      const t = di(tebal((() => { const q = poli([[-3.7, -3.2], [3.7, -3.2], [3.4, -1.95], [-3.4, -1.95]]); q.holes.push(bulat(.2, -2.6, -2.75), bulat(.2, 2.6, -2.75), lubang(.42, .42, .06, -1.3, -2.8), lubang(.42, .42, .06, 1.3, -2.8)); return q; })(), .2, sh, .05), 0, 0, .18);
      k.add(m, p, t);
      [[-4.72, 2.86], [4.72, 2.86], [-4.72, -2.86], [4.72, -2.86]].forEach(([a, b]) => k.add(di(sekrup(.15), a, b, .14)));
      k.add(di(sekrup(.15), 0, -2.3, .29));
    };
    muka(c.depan, 0); const bk = Grup(); bk.rotation.y = Math.PI; c.belakang.add(bk); muka(bk, 1);
    const gul = [-1, 1].map(s => { const q = Grup(), p = gulungan(R[0], R[1], .42), h = poros(R[0] + .02, .6, .4, .62, PUTIH()); q.add(p, h); q.position.set(s * X, Y, 0); q.p = p; return q; });
    const dalam = ikat(Grup(), ...gul);
    const pita = bahan('#4b2d20', .26, .25), jalur = [0, 1, 2, 3].map(() => { const m = balok(1, .03, .5, pita); dalam.add(m); return m; });
    [-4.35, 4.35].forEach(x => dalam.add(di(tabung(.24, .5, PUTIH(), 24), x, -2.82, 0)));
    ruas(jalur[1], -4.6, -3.09, 0, -3.09); ruas(jalur[2], 0, -3.09, 4.6, -3.09);
    // bantalan penekan: kain felt di atas pegas tembaga, dengan pelat pelindung di belakangnya
    dalam.add(di(balok(.62, .1, .34, bahan('#b98a5a', .95)), 0, -3.02, 0), di(balok(1.6, .04, .4, bahan('#c98d3f', .3, 1)), 0, -2.945, 0), di(balok(1.66, .05, .62, KROM()), 0, -2.75, 0));
    g.add(lepas(c.depan, 0, 0, 3.2), c.bingkai, lepas(c.belakang, 0, 0, -2.4), lepas(dalam, 0, 0, .6));
    return { isi: g, ukuran: [10.4, 6.7], kulit: [sh], tex, tiap(s) {
      const a = jari(1 - s.f, ...R), b = jari(s.f, ...R); gul[0].p.atur(a); gul[1].p.atur(b);
      gul[0].rotation.z += 4.76 / a * s.putar * s.dt; gul[1].rotation.z += 4.76 / b * s.putar * s.dt;
      ruas(jalur[0], -X - a * .98, Y - a * .2, -4.6, -2.82); ruas(jalur[3], 4.6, -2.82, X + b * .98, Y - b * .2);
    } };
  },

  piringan(d) {
    const g = Grup(), sh = bahan(d.kulit, .35), C = [-1.7, 0];
    const dek = tebal(kotakBulat(17, 13, .7), 1.7, sh, .18); dek.position.z = -.95;
    [[-7, -5], [7, -5], [-7, 5], [7, 5]].forEach(([x, y]) => dek.add(di(tabung(.9, .6, HITAM(), 32), x, y, -1.1)));
    dek.add(di(balok(5, 2.6, .06, bahan('#b9bbbe', .35, 1)), 0, 0, -.87), ...[0, 1, 2, 3, 4, 5, 6].map(i => di(balok(3.4, .14, .05, HITAM()), 0, -3 - i * .34, -.86)), ...[['#c8321f', 4], ['#eeeeee', 5]].flatMap(([w, x]) => [di(balok(.6, .12, .6, bahan(w, .5)), x, 6.53, -.1), di(balok(.26, .5, .26, KROM()), x, 6.65, -.1)]));
    const meja = Grup(); meja.position.set(...C, 0);
    meja.add(di(tabung(6.05, .5, bahan('#b9bbbe', .3, 1), 120), 0, 0, .15));
    const titik = new THREE.InstancedMesh(new THREE.BoxGeometry(.1, .16, .16), bahan('#222', .5), 90), M = new THREE.Matrix4();
    for (let i = 0; i < 90; i++) { M.makeRotationZ(i / 90 * TAU); M.setPosition(Math.cos(i / 90 * TAU) * 6.03, Math.sin(i / 90 * TAU) * 6.03, .15); titik.setMatrixAt(i, M); } meja.add(titik);
    const vinil = Grup(); vinil.position.z = .5;
    vinil.add(tabung(5.85, .14, bahan('#0b0b0c', .3), 120));
    const muka = new THREE.Mesh(new THREE.RingGeometry(.1, 5.83, 120), bahan('#fff', .5, 0, { envMapIntensity: .45, map: alur('#0c0c0d', '#8a8a92', [.43, .56, .68, .81]) })); muka.position.z = .075; muka.receiveShadow = true;
    const tex = gambar(800, 800, (x, w, h, e) => {
      x.fillStyle = '#e4401f'; x.fillRect(0, 0, w, h); garis(x, ['#f8c62f', '#fbf1d6', '#f28a1c'], 0, 90, w, 44);
      x.fillStyle = '#fbf1d6'; x.textAlign = 'center'; tulis(x, e.judul, 400, 330, 620, 76);
      x.font = `600 38px ${ISI}`; x.fillText(T('Sisi A'), 150, 440); x.fillText('33⅓', 650, 440); tulis(x, e.oleh, 400, 600, 470, 46, ISI, '600'); x.textAlign = 'left';
    }, d);
    const label = new THREE.Mesh(new THREE.CircleGeometry(1.95, 64), bahan('#fff', .75, 0, { map: tex })); label.position.z = .085; label.receiveShadow = true;
    vinil.add(muka, label); meja.add(vinil);
    const kl = kilau(2.05, 5.75, .2); kl.position.set(...C, .6);
    const as = di(tabung(.11, .5, KROM(), 20), ...C, .75);
    // lengan
    const P = [6.4, 4.2], L = 8.4, lengan = Grup(); lengan.position.set(P[0], P[1], 1.15);
    const kr = KROM(), batang = tabung(.13, L - .6, kr, 20); batang.geometry.rotateY(Math.PI / 2); batang.position.x = L / 2 - .3;
    const kepala = tebal(kotakBulat(1.3, .62, .12), .22, HITAM(), .04); kepala.position.set(L - .15, 0, -.05);
    const beban = tabung(.55, 1, bahan('#3a3b3e', .35, .9), 40); beban.geometry.rotateY(Math.PI / 2); beban.position.x = -1.4;
    const ekor = tabung(.13, 1.6, kr, 16); ekor.geometry.rotateY(Math.PI / 2); ekor.position.x = -.8;
    lengan.add(batang, kepala, beban, ekor, di(balok(.1, .1, .4, bahan('#e4401f')), L, 0, -.28), di(tabung(.42, .5, kr, 32), 0, 0, 0));
    const dudukan = ikat(Grup(), di(tabung(1.15, .3, bahan('#2a2b2e', .4, .7), 48), P[0], P[1], .05), di(tabung(.5, 1, KROM(), 32), P[0], P[1], .5));
    const geser = ikat(Grup(), di(balok(.5, 3.6, .06, HITAM()), 7.4, -3.5, -.08), di(balok(.95, .5, .3, KROM()), 7.4, -3.5, .06));
    const tombol = ikat(Grup(), di(tabung(.75, .3, KROM(), 40), -7.35, -5.3, 0), di(tabung(.16, .12, new THREE.MeshBasicMaterial({ color: '#ff4a2a' }), 16), -5.9, -5.6, -.06));
    const atas = ikat(Grup(), as, kl, lepas(meja, 0, 0, 2.4), lengan, dudukan, geser, tombol);
    lepas(vinil, 0, 0, 2.2); lepas(kl, 0, 0, 4.6); lepas(as, 0, 0, .6); lepas(lengan, 0, 0, 5.4);
    g.add(lepas(dek, 0, 0, -1.6), atas);
    let sud = null;
    return { cakram: vinil, serta: [kl], isi: g, ukuran: [17, 14], kulit: [sh], tex: [tex], tiap(s) {
      meja.rotation.z -= 33.333 / 60 * TAU * s.putar * s.dt; kl.rotation.z = s.ry * 1.5;
      const target = s.main > .35 || s.cepat ? sudutLengan(P[0] - C[0], P[1] - C[1], L, 5.5 - s.f * 3.1) : -Math.PI / 2 - .02;
      sud = sud === null ? target : sud + (target - sud) * Math.min(1, s.dt * 3.5);
      lengan.rotation.z = sud; lengan.rotation.order = 'ZYX'; const angkat = Math.min(1, Math.abs(target - sud) * 6 + (s.main < .5 ? 1 : 0)); lengan.rotation.y += ((.045 - angkat * .07) - lengan.rotation.y) * Math.min(1, s.dt * 8);
    } };
  },

  cd(d) {
    const g = Grup(), sh = bahan(d.kulit, .5);
    const tex = gambar(900, 900, (x, w, h, e) => {
      if (e.sampul) return x.drawImage(e.sampul, 0, 0, w, h); // cover album
      x.fillStyle = '#f4f1f7'; x.fillRect(0, 0, w, h); d.garis.forEach((c, i) => { x.strokeStyle = c; x.lineWidth = 62; x.beginPath(); x.arc(w * .1, h, 760 - i * 66, 0, TAU); x.stroke(); });
      x.fillStyle = '#1d0c30'; tulis(x, e.judul, 56, 120, 470, 96); tulis(x, e.oleh, 58, 180, 460, 44, ISI, '600');
    }, d);
    const wadah = Grup();
    wadah.add(di(tebal(kotakBulat(13.2, 12.4, .15), .5, sh, .04), 0, 0, -.35));
    const buku = stiker(kotakBulat(12, 12, .08), 12, 12, tex, .5); buku.position.set(.45, 0, .3);
    const E = 6.6, engsel = ikat(di(Grup(), -E, 0, .2), di(buku, .45 + E, 0, .1), di(tebal(kotakBulat(13.2, 12.4, .15), .16, bening('#ffffff', .14), .04), E, 0, .22), di(balok(.7, 12.2, .1, bahan('#1a1a1c', .4)), E - 6.15, 0, .1)), tutup = ikat(Grup(), engsel);
    const balikBuku = di(stiker(kotakBulat(12, 12, .08), 12, 12, null, .7), .45 + E, 0, .09); balikBuku.material.color.set('#efe6d2'); balikBuku.rotation.y = Math.PI; engsel.add(balikBuku); wadah.add(tutup);
    const texB = gambar(900, 850, (x, w, h, e) => { x.fillStyle = '#f4f1f7'; x.fillRect(0, 0, w, h); d.garis.forEach((c, i) => { x.strokeStyle = c; x.lineWidth = 62; x.beginPath(); x.arc(w * .95, h * 1.05, 520 - i * 66, 0, TAU); x.stroke(); });
      x.fillStyle = '#1d0c30'; tulis(x, e.judul, 56, 130, w - 112, 72); tulis(x, e.oleh, 58, 184, w - 112, 42, ISI, '600'); x.fillRect(56, 216, w - 112, 4); x.font = `600 30px ${ISI}`; [T('Cakram audio digital'), e.durasi && T('Durasi {t}', { t: lamanya(e) }), T('Simpan di tempat sejuk dan kering')].filter(Boolean).forEach((t, i) => x.fillText(t, 58, 274 + i * 46)); }, d);
    const blk = stiker(kotakBulat(12.7, 12, .05), 12.7, 12, texB, .35); blk.rotation.y = Math.PI; blk.position.z = -.606; wadah.add(blk);
    const texS = gambar(1200, 44, (x, w, h, e) => { x.fillStyle = '#f4f1f7'; x.fillRect(0, 0, w, h); x.fillStyle = d.garis[0]; x.fillRect(0, 0, 40, h); x.fillStyle = '#1d0c30'; tulis(x, e.judul, 64, 33, 600, 30); x.textAlign = 'right'; tulis(x, e.oleh, w - 24, 32, 440, 28, ISI, '700'); x.textAlign = 'left'; }, d);
    [-1, 1].forEach(q => { const l = stiker(kotakBulat(12, .44, .02), 12, .44, texS, .35), k = Grup(); l.rotation.z = -Math.PI / 2; k.add(l); k.rotation.y = q * Math.PI / 2; k.position.set(q * 6.606, 0, -.35); wadah.add(k); });
    const cakram = Grup(), putar = Grup();
    const s = bulat(6, 0, 0, THREE.Shape); s.holes.push(bulat(.75));
    putar.add(tebal(s, .12, bahan('#dfe3ea', .16, 1), .02, 96));
    const cetak = d2 => gambar(1024, 1024, (x, w, h, e) => {
      x.clearRect(0, 0, w, h); x.fillStyle = d2; x.textAlign = 'center'; tulis(x, e.judul, 512, 236, 560, 76); tulis(x, e.oleh, 512, 298, 460, 40, ISI, '600');
      x.font = `700 34px ${ISI}`; x.fillText(T('Cakram audio digital'), 512, 800); x.fillText(lamanya(e), 512, 846); x.textAlign = 'left';
      x.fillRect(80, 494, 190, 36); x.fillRect(754, 494, 190, 36);
    }, d);
    const texC = cetak('#1d0c30');
    const label = new THREE.Mesh(new THREE.RingGeometry(1.9, 5.85, 96), bahan('#fff', .4, .2, { map: texC, transparent: true })); label.position.z = .066; putar.add(label);
    [1, -1].forEach(z => { const p = new THREE.Mesh(new THREE.RingGeometry(2.2, 5.85, 128), bahanPelangi(2.2, 5.85, z > 0 ? .85 : 1.2)); p.position.z = z * .07; if (z < 0) p.rotation.y = Math.PI; cakram.add(p); });
    const tengah = new THREE.Mesh(new THREE.RingGeometry(.75, 1.9, 64), bening('#ffffff', .45)); tengah.position.z = .075; putar.add(tengah);
    cakram.add(putar); const luar = ikat(Grup(), cakram);
    g.add(lepas(wadah, -1, 0, -2.2), luar); lepas(tutup, -.4, 0, -.1); lepas(cakram, .8, 0, 1.8);
    let k = 0, k0 = .35;
    // q.keluar: 0 cakram di dalam wadah tertutup, 1 cakram sudah di luar
    return { wadah, luar, isi: g, ukuran: [19.5, 13], kulit: [sh], tex: [tex, texC, texB, texS], tiap(q) {
      const t = q.main > .3 || q.cepat ? 1 : .35, e = q.keluar ?? 1, naik = halus(.26, .5, e); if (e < 1) k = halus(.45, .85, e) * k0; else k0 = k += (t - k) * Math.min(1, q.dt * 4);
      engsel.rotation.y = -1.9 * halus(0, .3, e) * (1 - halus(.72, 1, e));
      wadah.position.x = -3.1 * k; wadah.userData.asal.x = -3.1 * k; luar.position.set(3.6 * k, 0, -.02 * (1 - naik) + naik * (3.4 - 2.65 * halus(.62, 1, e)));
      putar.rotation.z -= (500 - 300 * q.f) / 60 * TAU / 5 * q.putar * q.dt;
    } };
  },

  disket(d) {
    const g = Grup(), sh = bahan(d.kulit, .45), W = 9, H = 9.4;
    const luar = i => poli([[-W / 2 + i, -H / 2 + i], [W / 2 - i, -H / 2 + i], [W / 2 - i, H / 2 - .55 - i * .4], [W / 2 - .55 - i * .4, H / 2 - i], [-W / 2 + i, H / 2 - i]]);
    const kepala = () => lubang(1.15, 2.5, .1, .1, 3.05);
    const c = cangkang(luar, .62, .17, [kepala(), lubang(.45, .45, .05, 4, -4.2)], [kepala(), bulat(1.35, 0, -.2), lubang(.45, .45, .05, -4, -4.2), lubang(.45, .45, .05, 4, -4.2)], sh);
    const tex = gambar(1000, 760, (x, w, h, e) => {
      x.fillStyle = '#fffdf8'; x.fillRect(0, 0, w, h); garis(x, d.garis, 0, 0, w, 44); x.fillStyle = '#1b1620';
      tulis(x, e.judul, 50, 300, w - 100, 104); tulis(x, e.oleh, 52, 372, w - 100, 50, ISI, '600');
      x.fillStyle = '#c9c3cc'; [470, 550].forEach(y => x.fillRect(52, y, w - 104, 3)); x.fillStyle = '#1b1620'; x.font = `600 40px ${ISI}`; x.fillText(lamanya(e), 52, 690); x.textAlign = 'right'; x.fillText(T('Kerapatan tinggi'), w - 52, 690); x.textAlign = 'left';
    }, d);
    c.belakang.add(di(balok(.42, .24, .1, HITAM()), -4, -4.09, 0));
    const lb = stiker(kotakBulat(6.9, 5.1, .18), 6.9, 5.1, tex); lb.position.set(0, -1.75, .095); c.depan.add(lb);
    c.depan.add(di(tebal(poli([[-.22, .3], [.22, .3], [0, -.25]]), .06, HITAM(), 0), -3.95, 3.9, .08));
    const piring = Grup(), putar = Grup(); putar.position.y = -.2;
    const s = bulat(4.2, 0, 0, THREE.Shape); s.holes.push(bulat(.9)); putar.add(tebal(s, .06, bahan('#2a1c18', .28, .35), 0, 96));
    const mk = alur('#2b1d18', '#7a5e52', []);
    [1, -1].forEach(z => { const r = new THREE.Mesh(new THREE.RingGeometry(1, 4.18, 96), bahan('#fff', .3, .3, { map: mk })); r.position.z = z * .034; if (z < 0) r.rotation.y = Math.PI; putar.add(r);
      for (let i = 0; i < 2; i++) { const w = new THREE.Mesh(new THREE.RingGeometry(1.35, 4.15, 24, 1, i * 2.4 + .3, .34 - i * .14), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .13, depthWrite: false })); w.position.z = z * .04; if (z < 0) w.rotation.y = Math.PI; putar.add(w); } });
    const hs = bulat(1.22, 0, 0, THREE.Shape); hs.holes.push(lubang(.42, .42, .03, 0, 0), lubang(.36, .72, .05, .72, .1)); putar.add(di(tebal(hs, .3, bahan('#c6c8cb', .28, 1), .04, 48), 0, 0, -.1));
    piring.add(putar);
    const kl = kilau(1.3, 4.1, .22); kl.position.set(0, -.2, .05); piring.add(kl);
    const pintu = Grup(), logam = bahan('#c3c6ca', .3, 1);
    [1, -1].forEach(z => { const p = kotakBulat(4.9, 3.05, .1); p.holes.push(lubang(1.15, 2.4, .08, 1.35, 0)); pintu.add(di(tebal(p, .06, logam, .015), 0, 3.12, z * .345)); });
    pintu.add(di(balok(4.8, .06, .7, logam), 0, 4.68, 0));
    const pintuL = ikat(Grup(), pintu);
    g.add(lepas(c.depan, 0, 0, 3), c.bingkai, lepas(c.belakang, 0, 0, -2.4), lepas(piring, 0, 0, .8), pintuL); lepas(pintu, 0, 2.6, 0);
    let k = 0;
    return { isi: g, ukuran: [9.2, 9.6], kulit: [sh], tex: [tex], tiap(q) {
      k += ((q.main > .3 || q.cepat ? 1 : 0) - k) * Math.min(1, q.dt * 9); pintuL.position.x = .3 - 1.55 * k;
      putar.rotation.z -= 300 / 60 * TAU / 4 * q.putar * q.dt; kl.rotation.z = q.ry * 1.5;
    } };
  },

  reel(d) {
    const g = Grup(), sh = bahan(d.kulit, .4), X = 4.35, Y = 2.7, R = [1.35, 3.75];
    const dek = tebal(kotakBulat(18.4, 15, .5), 1.8, bahan('#fff', .55, 0, { map: texKayu('#6b3d20', '#2c1508') }), .12); dek.position.z = -1.2;
    dek.geometry.attributes.uv.array.forEach((v, i, a) => a[i] = v / (i % 2 ? 15 : 18.4) + .5);
    const pb = ikat(Grup(), tebal(kotakBulat(13, 6, .3), .16, bahan('#26272a', .6, .3), .04)); pb.position.z = -.94; dek.add(pb);
    for (let i = 0; i < 9; i++) pb.add(di(balok(6.4, .16, .05, bahan('#0a0a0b', .9)), -2.5, 1.9 - i * .46, -.08));
    [[2.6, 1.4, '#c8321f'], [4.4, 1.4, '#eeeeee'], [2.6, -.4, '#c8321f'], [4.4, -.4, '#eeeeee']].forEach(([x, y, w]) => pb.add(di(tabung(.42, .3, bahan(w, .5), 32), x, y, -.14), di(tabung(.2, .5, KROM(), 24), x, y, -.18))); pb.add(di(balok(2.6, .9, .1, bahan('#0a0a0b', .8)), 3.5, -2, -.08), ...[-7.6, 7.6].flatMap(x => [-6, 6].map(y => di(tabung(.6, .4, HITAM(), 32), x, y, 0))));
    const pelat = tebal(kotakBulat(17.4, 14, .3), .3, sh, .06); pelat.position.z = -.25;
    const gul = [-1, 1].map(s => {
      const q = Grup(); q.position.set(s * X, Y, .75); const p = gulungan(R[0], R[1], .5, '#43261a');
      const flens = () => { const f = bulat(4.1, 0, 0, THREE.Shape); f.holes.push(bulat(.35)); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU, t = []; for (let k = 0; k <= 10; k++) { const b = a + .24 + k / 10 * (TAU / 3 - .48); t.push([Math.cos(b) * 3.55, Math.sin(b) * 3.55]); } for (let k = 10; k >= 0; k--) { const b = a + .42 + k / 10 * (TAU / 3 - .84); t.push([Math.cos(b) * 1.55, Math.sin(b) * 1.55]); } f.holes.push(poli(t, THREE.Path)); } return tebal(f, .1, bahan('#d6d8db', .26, 1), .02, 72); };
      const depan = di(flens(), 0, 0, .33); q.add(p, depan, di(flens(), 0, 0, -.33), di(poros(1.36, .6, .42, .6, PUTIH(), 3), 0, 0, 0), di(tabung(.38, 1.1, HITAM(), 6), 0, 0, .15), di(tabung(.16, .1, bahan('#e8542a'), 16), .95, 0, .4));
      lepas(depan, 0, 0, 1.6); q.p = p; return q;
    });
    const pandu = [[-6.9, -2.75], [-3.1, -3.3], [3.1, -3.3], [6.9, -2.75]];
    const rol = pandu.map(([x, y], i) => { const q = di(ikat(Grup(), tabung(i % 3 ? .34 : .55, .9, KROM(), 40), di(balok(.12, .4, .02, HITAM()), 0, .1, .46)), x, y, .5); return q; });
    const kepala = ikat(Grup(), di(tebal(kotakBulat(4.6, 1.7, .25), 1.1, bahan('#2a2b2d', .4, .5), .08), 0, -2.75, .4));
    const pita = bahan('#43261a', .3, .2), jalur = Array.from({ length: 5 }, () => { const m = balok(1, .04, .5, pita); m.position.z = .75; return m; });
    ruas(jalur[1], pandu[0][0] - .3, pandu[0][1] - .5, pandu[1][0], pandu[1][1] - .34); ruas(jalur[2], pandu[1][0], -3.66, pandu[2][0], -3.66); ruas(jalur[3], pandu[2][0], pandu[2][1] - .34, pandu[3][0] + .3, pandu[3][1] - .5);
    const tex = gambar(900, 170, (x, w, h, e) => { x.fillStyle = '#17120e'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd98a'; tulis(x, e.judul, 30, 88, w - 60, 62); tulis(x, e.oleh, 32, 140, w - 60, 36, ISI, '600'); }, d);
    const nama = stiker(kotakBulat(6, 1.13, .1), 6, 1.13, tex, .4); nama.position.set(0, -5.4, -.08);
    const vuTex = gambar(400, 260, (x, w, h) => { x.fillStyle = '#ffe9b0'; x.fillRect(0, 0, w, h); x.lineWidth = 7; x.strokeStyle = '#221'; x.beginPath(); x.arc(200, 250, 165, Math.PI * 1.2, Math.PI * 1.62); x.stroke(); x.strokeStyle = '#d62a1c'; x.lineWidth = 14; x.beginPath(); x.arc(200, 250, 165, Math.PI * 1.62, Math.PI * 1.8); x.stroke(); x.fillStyle = '#221'; x.font = `700 40px ${ISI}`; x.textAlign = 'center'; x.fillText('VU', 200, 205); });
    const jarum = [-6.1, 6.1].map(x => { const k = di(Grup(), x, -5.35, -.05), n = di(balok(.05, 1.25, .03, bahan('#c21')), 0, .55, 0), p = di(Grup(), 0, -.8, .1); p.add(n); const mk = stiker(kotakBulat(3, 1.95, .12), 3, 1.95, vuTex, .5, { emissive: '#ffcf70', emissiveIntensity: .25 }); mk.position.z = .02; k.add(di(tebal(kotakBulat(3.3, 2.25, .2), .2, HITAM(), .05), 0, 0, -.1), mk, p); return k.add(di(new THREE.Mesh(new THREE.PlaneGeometry(3, 1.95), bening('#fff', .12)), 0, 0, .16)), p; });
    const semua = ikat(Grup(), ...gul, ...rol, kepala, ...jalur);
    g.add(lepas(dek, 0, 0, -2.4), pelat, lepas(semua, 0, 0, 2), nama, ...jarum.map(p => p.parent));
    return { cakram: gul[0], serta: jalur, isi: g, ukuran: [18.6, 15.2], kulit: [sh], tex: [tex], tiap(s) {
      const a = jari(1 - s.f, ...R), b = jari(s.f, ...R); gul[0].p.atur(a); gul[1].p.atur(b);
      const v = 9.5 * s.putar * s.dt; gul[0].rotation.z += v / a; gul[1].rotation.z += v / b; rol.forEach((r, i) => r.rotation.z += v / (i % 3 ? 1.2 : 1.6));
      ruas(jalur[0], -X - a, Y, pandu[0][0] - .55, pandu[0][1]); ruas(jalur[4], pandu[3][0] + .55, pandu[3][1], X + b, Y);
      jarum.forEach((j, i) => { const t = .72 - 1.35 * Math.min(1, s.keras * (i ? 1 : .92) * s.main); j.rotation.z += (t - j.rotation.z) * Math.min(1, s.dt * 9); });
    } };
  },

  vhs(d) {
    const g = Grup(), sh = bahan(d.kulit, .5), X = 4.75, Y = -.2, R = [1.35, 4];
    const luar = i => kotakBulat(18.8 - 2 * i, 10.4 - 2 * i, .22);
    const c = cangkang(luar, 2.5, .3, [lubang(4.6, 5.2, .3, -5.75, Y), lubang(4.6, 5.2, .3, 5.75, Y)], [bulat(1.35, -X, Y), bulat(1.35, X, Y)], sh);
    const tex = gambar(900, 860, (x, w, h, e) => {
      x.fillStyle = '#fdfbf4'; x.fillRect(0, 0, w, h); garis(x, d.garis, 0, h - 200, w, 50); x.fillStyle = '#10142e';
      x.font = `120px ${JUDUL}`; x.fillText('VHS', 48, 160); x.font = `700 44px ${ISI}`; x.textAlign = 'right'; x.fillText(lamanya(e), w - 48, 150); x.textAlign = 'left'; x.fillRect(48, 196, w - 96, 6);
      tulis(x, e.judul, 48, 320, w - 96, 90); tulis(x, e.oleh, 50, 396, w - 100, 48, ISI, '600'); x.fillStyle = '#c5c5cf'; [480, 560].forEach(y => x.fillRect(48, y, w - 96, 3));
    }, d);
    const lb = stiker(kotakBulat(6.1, 5.83, .15), 6.1, 5.83, tex); lb.position.set(0, Y, .158); c.depan.add(lb);
    [-5.75, 5.75].forEach(x => { const p = new THREE.Mesh(new THREE.ShapeGeometry(kotakBulat(4.6, 5.2, .3, x, Y)), bening('#d5dcf5', .14)); c.depan.add(p); });
    for (let i = 0; i < 6; i++) c.depan.add(di(balok(17.6, .07, .06, sh), 0, -4.1 - i * .15, .16));
    [[-8.9, 4.7], [8.9, 4.7], [-8.9, -4.7], [8.9, -4.7], [0, 2]].forEach(([x, y]) => c.belakang.add(di((() => { const q = sekrup(.22); q.rotation.y = Math.PI; return q; })(), x, y, -.16)));
    const flap = di(tebal(kotakBulat(18.5, 2.4, .15), .24, sh, .05), 0, 1.15, 0); flap.rotation.x = -Math.PI / 2; flap.position.set(0, 5.28, 0);
    const texP = gambar(1500, 190, (x, w, h, e) => { x.fillStyle = '#fdfbf4'; x.fillRect(0, 0, w, h); garis(x, d.garis, w - 210, 0, 210, h / 4); x.fillStyle = '#10142e'; x.font = `70px ${JUDUL}`; x.fillText('VHS', 40, 120); x.fillRect(220, 30, 5, h - 60); tulis(x, e.judul, 260, 98, w - 520, 72); tulis(x, e.oleh, 262, 154, w - 520, 42, ISI, '600'); }, d);
    const punggung = stiker(kotakBulat(14.6, 1.85, .1), 14.6, 1.85, texP); punggung.rotation.x = Math.PI / 2; punggung.position.y = -5.212; c.bingkai.add(punggung);
    [-9.3, 9.3].forEach(x => flap.add(di(balok(.12, 2.1, .3, HITAM()), x * .985, 0, .02))); c.bingkai.add(di(balok(.05, .7, .5, bahan('#4a4a52', .5)), 9.41, 4.3, 0));
    c.belakang.add(di(tabung(.42, .34, HITAM(), 32), 0, 3.4, 0)); // lubang sensor cahaya
    const gul = [-1, 1].map(s => { const q = Grup(), p = gulungan(R[0], R[1], 1.3, '#1d1a1c'); q.add(p, poros(1.37, .85, .6, 1.5, PUTIH()));
      const fl = bulat(4.15, 0, 0, THREE.Shape); fl.holes.push(bulat(.9)); q.add(di(tebal(fl, .06, bening('#fff', .16), 0, 64), 0, 0, .74));
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, k = balok(1, .16, .05, PUTIH()); k.position.set(Math.cos(a) * 1.8, Math.sin(a) * 1.8, .79); k.rotation.z = a; q.add(k); }
      q.position.set(s * X, Y, 0); q.p = p; return q; });
    const dalam = ikat(Grup(), ...gul), pita = bahan('#1d1a1c', .25, .3), jalur = [0, 1, 2].map(() => { const m = balok(1, .03, 1.27, pita); dalam.add(m); return m; });
    [-8.7, 8.7].forEach(x => dalam.add(di(tabung(.25, 1.6, KROM(), 24), x, 4.55, 0))); ruas(jalur[1], -8.7, 4.82, 8.7, 4.82);
    g.add(lepas(c.depan, 0, 0, 4.4), c.bingkai, lepas(c.belakang, 0, 0, -3), lepas(dalam, 0, 0, .9), lepas(flap, 0, 2.2, 0));
    return { isi: g, ukuran: [19, 10.8], kulit: [sh], tex: [tex, texP], tiap(s) {
      const a = jari(1 - s.f, ...R), b = jari(s.f, ...R); gul[0].p.atur(a); gul[1].p.atur(b);
      gul[0].rotation.z -= 3.34 / a * s.putar * s.dt; gul[1].rotation.z -= 3.34 / b * s.putar * s.dt;
      ruas(jalur[0], -X - a * .9, Y + a * .4, -8.95, 4.55); ruas(jalur[2], 8.95, 4.55, X + b * .9, Y + b * .4);
    } };
  },

  minidisc(d) {
    const g = Grup(), sh = new THREE.MeshPhysicalMaterial({ color: d.kulit, roughness: .18, transparent: true, opacity: .2, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false }), pinggir = bahan(d.kulit, .3), W = 7.2, H = 6.8;
    const luar = i => kotakBulat(W - 2 * i, H - 2 * i, .3);
    const c = cangkang(luar, .62, .15, [lubang(1.1, 2.1, .08, 2.6, .2)], [lubang(1.1, 2.1, .08, 2.6, .2), bulat(.75)], sh); c.bingkai.material = pinggir;
    const tex = gambar(640, 260, (x, w, h, e) => { x.fillStyle = '#fbfdff'; x.fillRect(0, 0, w, h); garis(x, d.garis, 0, 0, w, 16); x.fillStyle = '#07202c'; tulis(x, e.judul, 26, 142, w - 52, 66); tulis(x, e.oleh, 28, 206, w - 240, 38, ISI, '600'); x.font = `700 34px ${ISI}`; x.textAlign = 'right'; x.fillText(lamanya(e), w - 26, 206); x.textAlign = 'left'; }, d);
    const lb = stiker(kotakBulat(4.3, 1.75, .12), 4.3, 1.75, tex, .5); lb.position.set(-1.1, -2.2, .085); c.depan.add(lb);
    [[-3.25, 3], [3.25, 3], [-3.25, -3.05], [3.25, -3.05]].forEach(([x, y]) => c.depan.add(di(sekrup(.11), x, y, .07)));
    c.bingkai.add(di(balok(.7, .04, .26, HITAM()), -2.4, -3.4, 0), di(balok(.3, .1, .2, bahan('#ff6a4d', .5)), -2.25, -3.42, 0));
    const piring = Grup(), putar = Grup();
    const s = bulat(3.15, 0, 0, THREE.Shape); s.holes.push(bulat(.5)); putar.add(tebal(s, .1, bahan('#c9d2dc', .15, 1), .015, 96));
    putar.add(di(tabung(.8, .16, KROM(), 48), 0, 0, .02));
    [0, 1, 2].forEach(i => { const w = new THREE.Mesh(new THREE.RingGeometry(1, 1.35, 20, 1, i * TAU / 3, 1.1), bahan('#1b3f55', .5)); w.position.z = .056; putar.add(w); });
    piring.add(putar); [1, -1].forEach(z => { const p = new THREE.Mesh(new THREE.RingGeometry(1.4, 3.1, 96), bahanPelangi(1.4, 3.1, 1)); p.position.z = z * .06; if (z < 0) p.rotation.y = Math.PI; piring.add(p); });
    const pintu = Grup(), logam = bahan('#cfd3d6', .25, 1);
    [1, -1].forEach(z => pintu.add(di(tebal(kotakBulat(1.7, 2.5, .08), .05, logam, .012), 2.76, .2, z * .335))); pintu.add(di(balok(.05, 2.5, .7, logam), 3.63, .2, 0));
    const pl = ikat(Grup(), pintu);
    g.add(lepas(c.depan, 0, 0, 2.4), c.bingkai, lepas(c.belakang, 0, 0, -1.8), lepas(piring, 0, 0, .6), pl); lepas(pintu, 2, 0, 0);
    let k = 0;
    return { isi: g, ukuran: [7.6, 7], kulit: [sh, pinggir], tex: [tex], tiap(q) {
      k += ((q.main > .3 || q.cepat ? 1 : 0) - k) * Math.min(1, q.dt * 9); pl.position.y = -2.1 * k;
      putar.rotation.z -= (900 - 500 * q.f) / 60 * TAU / 8 * q.putar * q.dt;
    } };
  },

  gramofon(d) {
    const g = Grup(), kayu = texKayu('#5a2c14', '#1f0c04'), km = bahan('#fff', .38, 0, { map: kayu }), emas = bahan('#d9a441', .24, 1), sh = bahan(d.kulit, .3, .35, { side: THREE.DoubleSide });
    const kotak = (w, h, y, r = .25) => { const m = tebal(kotakBulat(w, w * .92, r), h, km, Math.min(.14, h / 3)); m.geometry.attributes.uv.array.forEach((v, i, a) => a[i] = v / 12 + .5); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; };
    const badan = ikat(Grup(), kotak(11.6, .7, -2.7), kotak(10.4, 2.2, -1.3), kotak(11.4, .55, 0), ...[-4.9, 4.9].flatMap(x => [-4.4, 4.4].map(z => di(bayang(new THREE.Mesh(new THREE.CylinderGeometry(.6, .45, .5, 32), emas)), x, -3.25, z))));
    const plat = stiker(kotakBulat(4.6, 1.3, .2), 4.6, 1.3, null); const tex = gambar(920, 260, (x, w, h, e) => { x.fillStyle = '#d9a441'; x.fillRect(0, 0, w, h); x.strokeStyle = '#4a2408'; x.lineWidth = 8; x.strokeRect(16, 16, w - 32, h - 32); x.fillStyle = '#3a1a06'; x.textAlign = 'center'; tulis(x, e.judul, w / 2, 128, w - 90, 70); tulis(x, e.oleh, w / 2, 198, w - 120, 44, ISI, '700'); x.textAlign = 'left'; }, d);
    plat.material.map = tex; plat.material.metalness = .35; plat.material.roughness = .4; plat.position.set(0, -1.3, 4.8); badan.add(plat);
    const atas = Grup(); atas.rotation.x = -Math.PI / 2; atas.position.y = .3; // bidang piringan
    const meja = Grup(); meja.add(di(tabung(4.5, .3, bahan('#2e5e4a', .95), 80), 0, 0, .25));
    const shellak = ikat(Grup(), tabung(4.35, .16, bahan('#0d0b0b', .3), 96)); shellak.position.z = .5;
    const mk = new THREE.Mesh(new THREE.RingGeometry(.1, 4.33, 96), bahan('#fff', .5, 0, { envMapIntensity: .5, map: alur('#100d0d', '#8a807c') })); mk.position.z = .085; mk.receiveShadow = true;
    const tl = gambar(512, 512, (x, w, h, e) => { x.fillStyle = '#e8b23a'; x.fillRect(0, 0, w, h); x.fillStyle = '#5d1212'; x.beginPath(); x.arc(256, 256, 256, Math.PI, TAU); x.fill(); x.fillStyle = '#f7e3b0'; x.textAlign = 'center'; tulis(x, e.judul, 256, 170, 390, 56); x.fillStyle = '#5d1212'; x.font = `700 34px ${ISI}`; x.fillText(T('78 putaran'), 256, 370); x.textAlign = 'left'; }, d);
    const lb = new THREE.Mesh(new THREE.CircleGeometry(1.5, 48), bahan('#fff', .7, 0, { map: tl })); lb.position.z = .095; shellak.add(mk, lb); meja.add(shellak);
    const kl = kilau(1.6, 4.25, .28); kl.position.z = .6;
    // corong: lingkaran yang melebar di sepanjang lengkung
    const P = [3.7, 4.1], jalur = new THREE.CatmullRomCurve3([[3.7, 1.6, -4.1], [3.7, 3.4, -5.2], [3.2, 6, -5.6], [1.6, 8.6, -4], [-.9, 10.2, -.6], [-2.4, 10.9, 1.8]].map(v => new THREE.Vector3(...v)));
    const NU = 60, NV = 96, fr = jalur.computeFrenetFrames(NU, false), pos = [], idx = [];
    for (let i = 0; i <= NU; i++) { const t = i / NU, c = jalur.getPointAt(t), r = .32 + .9 * t * t + 4.4 * t ** 7; for (let j = 0; j <= NV; j++) { const a = j / NV * TAU, l = r * (1 + .075 * t ** 5 * Math.abs(Math.cos(a * 4.5))), v = c.clone().addScaledVector(fr.normals[i], Math.cos(a) * l).addScaledVector(fr.binormals[i], Math.sin(a) * l); pos.push(v.x, v.y, v.z); if (i < NU && j < NV) { const q = i * (NV + 1) + j; idx.push(q, q + NV + 1, q + 1, q + 1, q + NV + 1, q + NV + 2); } } }
    const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); cg.setIndex(idx); cg.computeVertexNormals();
    const corong = ikat(Grup(), bayang(new THREE.Mesh(cg, sh)));
    const bibir = []; for (let j = 0; j < NV; j++) { const q = (NU * (NV + 1) + j) * 3; bibir.push(new THREE.Vector3(pos[q], pos[q + 1], pos[q + 2])); }
    corong.add(bayang(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bibir, true), 200, .1, 8, true), emas)));
    const siku = di(new THREE.Mesh(new THREE.CylinderGeometry(.55, .7, 1.5, 32), emas), P[0], 1, -P[1]); bayang(siku);
    // lengan suara
    const L = 5.2, lengan = Grup(); lengan.position.set(P[0], P[1], 1.35);
    const bt = tabung(.2, L - .3, emas, 24, .3); bt.geometry.rotateY(-Math.PI / 2); bt.position.x = L / 2 - .2;
    const kotakS = tabung(.72, .3, emas, 48); kotakS.geometry.rotateX(Math.PI / 2); kotakS.position.set(L - .1, 0, 0); const jr = di(balok(.05, .05, .7, KROM()), L, 0, -.6);
    lengan.add(bt, kotakS, jr);
    const engkol = Grup(); engkol.position.set(5.2, -1.3, 0); const e1 = tabung(.16, 1.7, KROM(), 16); e1.geometry.rotateY(Math.PI / 2); e1.position.x = .8;
    engkol.add(e1, di(balok(.22, 2.2, .3, KROM()), 1.6, -1, 0)); const e2 = tabung(.3, 1.2, km, 24); e2.geometry.rotateY(Math.PI / 2); e2.position.set(2.2, -2, 0); engkol.add(e2);
    atas.add(lepas(meja, 0, 0, 1.6), lepas(kl, 0, 0, 1.6), di(tabung(.12, .5, KROM(), 16), 0, 0, .75), lepas(lengan, 0, 0, 2.6));
    const isi = ikat(Grup(), badan, atas, lepas(corong, 0, 3.4, 0), siku, lepas(engkol, 2, 0, 0)); isi.position.y = -5; isi.position.x = -.4; g.add(isi);
    let sud = null, pegas = 0, tadi = 0;
    return { cakram: shellak, serta: [kl], isi: g, ukuran: [16.6, 20], kulit: [sh], tex: [tex, tl], tiap(s) {
      meja.rotation.z -= 78 / 60 * TAU * s.putar * s.dt; kl.rotation.z = s.ry * 1.4;
      if (s.main > .1 && tadi <= .1) pegas = 1; tadi = s.main; pegas *= Math.exp(-s.dt * 1.4); engkol.rotation.x += pegas * 9 * s.dt;
      const t = s.main > .35 || s.cepat ? sudutLengan(...P, L, 4 - s.f * 2.1) : -Math.PI / 2 + .1; sud = sud === null ? t : sud + (t - sud) * Math.min(1, s.dt * 3.5); lengan.rotation.z = sud;
      corong.scale.setScalar(1 + s.keras * .006 * s.main);
    } };
  }
};

// ---------- data ----------
const MEDIA = [
  { id: 'gramofon', nama: 'Gramofon', tahun: 1887, teks: 'Tanpa listrik sama sekali. Engkol mengisi pegas, pegas memutar piringan, dan getaran jarum dibesarkan oleh corong.',
    bg: '#6d1420', ink: '#ffe9c4', garis: ['#e8b23a', '#d9601f', '#a5282c', '#f4d9a0'], kulit: '#b3202c', pilihan: ['#b3202c', '#d9a441', '#1f6b5c', '#24344f'],
    judul: 'Waltz Pasar Malam', putar: [.3, -.42], laju: [['78', 1], ['60', .77]], inersia: 2.2,
    fx: { hp: 480, lp: 2900, gerus: 2.4, desis: .035, kretek: 26, goyang: .006 }, lagu: { bpm: 156, ketuk: 3, gaya: 'waltz', bas: 'tri', akord: 'piano', lead: 'piano', nada: 72, benih: 11, akor: [[60, 'M'], [60, 'M'], [67, 'd'], [67, 'd'], [65, 'M'], [60, 'M'], [67, 'd'], [60, 'M']] } },
  { id: 'reel', nama: 'Pita reel', tahun: 1935, teks: 'Pita terbuka di dua gulungan besar, andalan studio rekaman dan radio. Jarum VU bergerak mengikuti kerasnya lagu.',
    bg: '#0c5a5e', ink: '#fff2d2', garis: ['#f2a01e', '#e8542a', '#f7dfa6', '#083e42'], kulit: '#d8d2c2', pilihan: ['#d8d2c2', '#2b2c2f', '#e8a13a', '#b7462c'],
    judul: 'Siaran Sore', putar: [.16, -.34], laju: [['9,5', 1], ['19', 2], ['4,75', .5]], inersia: 5,
    fx: { hp: 60, lp: 9000, gerus: 1.5, desis: .006, kretek: 0, goyang: .0012 }, lagu: { bpm: 96, ketuk: 4, gaya: 'santai', bas: 'sin', akord: 'ep', lead: 'sin', nada: 72, benih: 29, drum: .5, akor: [[60, 'M7'], [57, 'm7'], [62, 'm7'], [67, 'd']] } },
  { id: 'piringan', nama: 'Piringan hitam', tahun: 1948, teks: 'Musiknya berupa alur sungguhan di permukaan vinil. Perhatikan lengannya: ia bergeser ke tengah seiring lagu berjalan.',
    bg: '#f3b01c', ink: '#2a1006', garis: ['#e4401f', '#f28a1c', '#7c2413', '#fbf1d6'], kulit: '#d3c8b0', pilihan: ['#d3c8b0', '#26262a', '#c93a22', '#2f6f86'],
    judul: 'Jalan Dhoho', putar: [-.62, -.3], laju: [['33', 1], ['45', 1.35], ['78', 2.34]], inersia: 2.6, cahaya: .46,
    fx: { hp: 45, lp: 11000, gerus: 1.3, desis: .003, kretek: 6, goyang: .0015 }, lagu: { bpm: 104, ketuk: 4, gaya: 'funk', bas: 'gergaji', akord: 'ep', lead: 'ep', minor: 1, nada: 69, benih: 43, drum: .8, akor: [[57, 'm7'], [62, 'd'], [57, 'm7'], [64, 'm7']] } },
  { id: 'kaset', nama: 'Kaset pita', tahun: 1963, teks: 'Gulungan kiri menipis, gulungan kanan menebal. Yang tipis berputar lebih cepat, persis seperti di radio tape.',
    bg: '#ff6533', ink: '#230b04', garis: ['#ff3d6e', '#ffc42e', '#0d8f94', '#fff3dc'], kulit: '#0d8f94', pilihan: ['#0d8f94', '#29262b', '#f4ead2', '#ff3d6e'],
    judul: 'Rindu Radio', putar: [.14, -.42], laju: [['1×', 1], ['1,5×', 1.5], ['½×', .5]], inersia: 7, balik: 1,
    fx: { hp: 90, lp: 6200, gerus: 1.9, desis: .014, kretek: 0, goyang: .004 }, lagu: { bpm: 118, ketuk: 4, gaya: 'disko', bas: 'gergaji', akord: 'gergaji', lead: 'kotak', nada: 72, benih: 7, drum: .9, akor: [[65, 'M'], [67, 'M'], [64, 'm'], [69, 'm']] } },
  { id: 'vhs', nama: 'Kaset VHS', tahun: 1976, teks: 'Kaset video yang dulu disewa di rental. Pitanya selebar setengah inci dan lewat di balik penutup atas.',
    bg: '#1d35c9', ink: '#ffffff', garis: ['#ff3b30', '#ffcc1f', '#23c4d8', '#ffffff'], kulit: '#232328', pilihan: ['#232328', '#e7e3d8', '#ff3b30', '#5e646e'],
    judul: 'Malam Minggu', putar: [.16, .38], laju: [['SP', 1], ['Lambat', .5]], inersia: 5, balik: 1,
    fx: { hp: 80, lp: 5200, gerus: 1.6, desis: .01, kretek: 0, goyang: .005 }, lagu: { bpm: 88, ketuk: 4, gaya: 'santai', bas: 'gergaji', akord: 'gergaji', lead: 'tri', minor: 1, nada: 69, benih: 61, drum: .8, akor: [[57, 'm'], [65, 'M'], [60, 'M'], [67, 'M']] } },
  { id: 'disket', nama: 'Disket 3,5"', tahun: 1981, teks: 'Pintu logamnya bergeser saat diputar dan memperlihatkan cakram magnetik di dalamnya. Tekan Bongkar untuk melihat seluruhnya.',
    bg: '#ff9dbd', ink: '#2a0716', garis: ['#e3203f', '#ffffff', '#2447e0', '#ffd23c'], kulit: '#2447e0', pilihan: ['#2447e0', '#2a2a2e', '#ffd23c', '#e3203f'],
    judul: 'Simpan Sebagai', putar: [.14, .4], laju: [['1×', 1], ['2×', 2]], inersia: 8, balik: 1,
    fx: { hp: 120, lp: 8000, gerus: 1.1, desis: .001, kretek: 0, goyang: 0 }, lagu: { bpm: 140, ketuk: 4, gaya: 'chip', bas: 'tri', akord: 'pulsa', lead: 'kotak', nada: 72, benih: 88, drum: .55, akor: [[60, 'M'], [57, 'm'], [65, 'M'], [67, 'M']] } },
  { id: 'cd', nama: 'CD', tahun: 1982, teks: 'Dibaca laser, bukan jarum. Pelanginya muncul dari jalur data yang sangat rapat. Putar cakramnya dan warnanya ikut berubah.',
    bg: '#34104f', ink: '#fbeaff', garis: ['#ff3fa4', '#ffb02e', '#2fd0e0', '#7a3df0'], kulit: '#232025', pilihan: ['#232025', '#ff3fa4', '#e6e2ea', '#2fd0e0'],
    judul: 'Lagu Nomor Tiga', putar: [.1, -.36], laju: [['1×', 1], ['1,25×', 1.25]], inersia: 6, balik: 1,
    fx: { hp: 25, lp: 11900, gerus: .8, desis: 0, kretek: 0, goyang: 0 }, lagu: { bpm: 124, ketuk: 4, gaya: 'disko', bas: 'gergaji', akord: 'ep', lead: 'gergaji', minor: 1, nada: 74, benih: 102, drum: 1, akor: [[62, 'm7'], [58, 'M7'], [65, 'M'], [60, 'M']] } },
  { id: 'minidisc', nama: 'MiniDisc', tahun: 1992, teks: 'Cakram kecil di dalam rumah plastik tembus pandang. Bisa direkam ulang berkali-kali, dan sempat jadi idaman sebelum MP3.',
    bg: '#00a6cf', ink: '#04202b', garis: ['#ffffff', '#ffe23d', '#0b3c8c', '#ff6a4d'], kulit: '#1564d6', pilihan: ['#1564d6', '#ff6a4d', '#e8f4f8', '#ffd21f'],
    judul: 'Kota Kedua', putar: [.14, .42], laju: [['1×', 1], ['1,25×', 1.25]], inersia: 8, balik: 1,
    fx: { hp: 40, lp: 10000, gerus: 1, desis: 0, kretek: 0, goyang: 0 }, lagu: { bpm: 112, ketuk: 4, gaya: 'funk', bas: 'gergaji', akord: 'ep', lead: 'tri', nada: 74, benih: 131, drum: .85, akor: [[65, 'M7'], [64, 'm7'], [62, 'm7'], [67, 'd']] } }
];
