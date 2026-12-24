// Panggung 3D bersama: dipakai jendela utama dan standby.
class Panggung {
  constructor(kanvas, tenang, langsung = tenang) {
    this.tenang = tenang; this.langsung = langsung; this.rot = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, seret: false, bebas: false };
    Object.assign(this, { zoom: 1, tZoom: 1, bongkar: 0, tBongkar: 0, tahap: 1, waktu: 0, keras: 0, f: 0, W: 0, H: 0, kotak: null, arah: 1, berikut: null, minta: null, terpasang: null });
    const r = this.render = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true, alpha: true });
    r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.LinearToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.autoClear = false;
    // studio foto kecil untuk pantulan
    const studio = new THREE.Scene(); studio.background = new THREE.Color('#77736f');
    [[0, 9, 2, 12, .2, 6, 9], [-9, 2, 4, .2, 9, 4, 6], [9, 0, 3, .2, 7, 2, 4], [0, 1, 11, 7, 1.2, .2, 5], [0, -8, 0, 12, .2, 12, .5]].forEach(([x, y, z, w, h, d, k]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k * .97) })); m.position.set(x, y, z); studio.add(m); });
    this.adegan = new THREE.Scene(); this.adegan.environment = new THREE.PMREMGenerator(r).fromScene(studio, .03).texture;
    this.kamera = new THREE.PerspectiveCamera(26, 1, .5, 400);
    const l = new THREE.DirectionalLight('#fff4e4', 1.5); l.position.set(-9, 16, 20); l.castShadow = true; l.shadow.mapSize.set(2048, 2048);
    Object.assign(l.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 }); l.shadow.bias = -.0006; l.shadow.normalBias = .03; l.shadow.radius = 4; this.adegan.add(l);
    this.tumpu = new THREE.Group(); this.adegan.add(this.tumpu);
    this.latar = new THREE.Scene(); this.kamLatar = new THREE.Camera();
    this.U = { pusat: { value: new THREE.Vector2() }, R: { value: 200 }, bg: { value: new THREE.Color() }, g: { value: [0, 0, 0, 0].map(() => new THREE.Color()) }, keras: { value: 0 }, waktu: { value: 0 }, dpr: { value: 1 } };
    this.latar.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: this.U, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `uniform vec2 pusat;uniform float R,keras,waktu,dpr;uniform vec3 bg,g[4];
      float acak(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      void main(){vec2 p=gl_FragCoord.xy/dpr-pusat;float d=p.x>0.?abs(p.y):length(p);float w=R*.115;vec3 c=bg;
        for(int i=0;i<4;i++){float f=float(i);float r=R*.62+f*w+w*(.14+keras*.45)*sin(waktu*(2.4+keras*2.8)+f*1.3);float a=smoothstep(-.7,.7,d-r)*smoothstep(-.7,.7,r+w*1.02-d);if(i==0)c=mix(c,g[0],a);else if(i==1)c=mix(c,g[1],a);else if(i==2)c=mix(c,g[2],a);else c=mix(c,g[3],a);}
        vec2 q=(p-vec2(R*.1,-R*.16))/vec2(R*.95,R*.72);c*=1.-.3*exp(-dot(q,q)*2.6);c+=(acak(gl_FragCoord.xy)-.5)*.035;gl_FragColor=vec4(c,1.);}` })));
    this.tujuan = { bg: new THREE.Color(), g: this.U.g.value.map(() => new THREE.Color()) };
  }
  bangun(m) { m.obj = Buat[m.id](m); m.bagian = []; m.obj.isi.traverse(o => { if (o.userData.lepas) { o.userData.asal = o.position.clone(); m.bagian.push(o); } }); }
  potret(m, kanvas) {
    const { render: r, kamera: k, tumpu: t } = this, W = kanvas.width, H = kanvas.height; r.setPixelRatio(1); r.setSize(W, H, false); r.setClearColor(0, 0); r.clear(); k.clearViewOffset(); k.aspect = W / H;
    const [w, h] = m.obj.ukuran; k.position.z = Math.max(h, w / k.aspect) * 1.12 / (2 * Math.tan(13 * Math.PI / 180)) + 2; k.updateProjectionMatrix();
    t.clear(); t.add(m.obj.isi); t.rotation.set(m.putar[0], m.putar[1], 0); t.scale.setScalar(1); m.bagian.forEach(o => o.position.copy(o.userData.asal));
    for (let i = 0; i < 20; i++) m.obj.tiap({ dt: .1, putar: 0, f: .3, main: 1, keras: 0, waktu: 0, ry: 0, cepat: false });
    r.toneMappingExposure = m.cahaya || .68; r.render(this.adegan, k); const x = kanvas.getContext('2d'); x.clearRect(0, 0, W, H); x.drawImage(r.domElement, 0, 0, W, H);
  }
  ukur(W, H, kotak) {
    const dpr = Math.min(devicePixelRatio || 1, 2), k = this.kamera, U = this.U; Object.assign(this, { W, H, kotak }); this.render.setPixelRatio(dpr); this.render.setSize(W, H, false);
    U.dpr.value = dpr; U.pusat.value.set(kotak.x, H - kotak.y); U.R.value = Math.min(kotak.w, kotak.h * 1.15) * .5; k.aspect = W / H; k.setViewOffset(W, H, W / 2 - kotak.x, H / 2 - kotak.y, W, H);
  }
  warna(m, langsung) {
    const mentah = (c, hex) => { const n = parseInt(hex.slice(1), 16); c.r = (n >> 16) / 255; c.g = (n >> 8 & 255) / 255; c.b = (n & 255) / 255; }, t = this.tujuan;
    mentah(t.bg, m.bg); m.garis.forEach((c, i) => mentah(t.g[i], c)); if (langsung) { this.U.bg.value.copy(t.bg); this.U.g.value.forEach((c, i) => c.copy(t.g[i])); }
  }
  kulit(m, c) { m.kulit = c; m.obj.kulit.forEach(k => k.color.set(c)); }
  pasang(m) { this.tumpu.clear(); this.tumpu.add(m.obj.isi); this.terpasang = m; }
  hadap(m, p = 0) { const r = this.rot; r.tx = m.putar[0]; r.ty = m.putar[1]; r.bebas = false; r.vx = r.vy = 0; this.tZoom = 1; r.x = r.tx; r.y = r.ty + p; }
  ganti(m, arah) { this.arah = arah; this.berikut = m; this.tahap = this.langsung ? .5 : 0; }
  // ---------- media masuk ke celah TV ----------
  // sisip: {t, kanvas, slot(), usai()}. Medianya digambar di kanvas tersendiri di depan TV, dan bagian yang sudah lewat celah dipotong.
  gambarSisip(dt, m) {
    const s = this.sisip, { tumpu: t, render: r, W, H } = this, O = m.obj, benda = O.luar || O.isi, halus = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, px = 2 * this.kamera.position.z * Math.tan(13 * Math.PI / 180) / H;
    if (!s.ukuran) { const a = t.rotation.clone(); t.rotation.set(0, 0, 0); t.position.set(0, 0, 0); t.scale.setScalar(1); t.updateMatrixWorld(true); s.ukuran = new THREE.Box3().setFromObject(benda).getSize(new THREE.Vector3()); s.awal = a; }
    s.t += Math.min(dt, .04); const c = s.slot(), b = halus(.25, 1.05, s.t), g = halus(1.2, 2, s.t), miring = 1.28, u = s.ukuran, sk = c.w * px * .9 / u.x, tinggi = (u.y * Math.cos(miring) + u.z * Math.sin(miring)) * sk / px, y = c.y + (tinggi / 2 + 12) * (1 - g) - (tinggi / 2 + 14) * g;
    if (this.lemari) { const l = this.lemari; l.akar.visible = l.terbang.visible = l.lepasan.visible = false; } t.visible = true;
    if (O.wadah) { O.wadah.scale.setScalar(Math.max(.001, 1 - halus(0, .4, s.t))); O.isi.position.x = -O.luar.position.x * b; }
    t.rotation.set(s.awal.x + (-miring - s.awal.x) * b, s.awal.y * (1 - b), 0); t.scale.setScalar(1 + (sk - 1) * b); t.position.set(c.x * px * b, -y * px * b, 0);
    const k = s.kanvas, d = this.U.dpr.value, x = k.getContext('2d'); if (k.width !== r.domElement.width || k.height !== r.domElement.height) { k.width = r.domElement.width; k.height = r.domElement.height; }
    r.setClearColor(0, 0); r.clear(); r.toneMappingExposure = (m.cahaya || .68) * (O.luar ? 1 - .6 * Math.sin(b * Math.PI) : 1); r.render(this.adegan, this.kamera); // 'copy' mengganti seluruh isi kanvas; clearRect lalu drawImage meninggalkan jejak gambar sebelumnya di Chromium
    x.globalCompositeOperation = 'copy'; x.drawImage(r.domElement, 0, 0); x.globalCompositeOperation = 'source-over'; if (s.t > 1.15) x.clearRect(0, 0, k.width, (this.kotak.y + c.y) * d);
    if (s.t >= 2.05) { const u2 = s.usai; this.batalSisip(); u2(); }
  }
  batalSisip() { const s = this.sisip; if (!s) return; this.sisip = null; const m = this.terpasang; s.kanvas.getContext('2d').clearRect(0, 0, s.kanvas.width, s.kanvas.height); if (m.obj.wadah) m.obj.wadah.scale.setScalar(1); m.obj.isi.position.x = 0; this.tumpu.position.set(0, 0, 0); }
  // s: {laju, f, keras, cepat, aktif}
  gambar(dt, s) {
    const { rot, U, kamera: k, render: r, tenang, langsung } = this; this.waktu += dt; const waktu = this.waktu, luruh = v => 1 - Math.exp(-dt * v);
    this.f += (s.f - this.f) * luruh(5); this.keras += (s.keras - this.keras) * Math.min(1, dt * 14);
    if (this.tahap < 1) this.tahap = Math.min(1, this.tahap + dt * 2.4);
    if (this.berikut && this.tahap >= .5) { this.pasang(this.berikut); this.hadap(this.berikut, langsung ? 0 : -this.arah * 2.6); this.berikut = null; this.bongkar = 0; }
    const m = this.terpasang, a = this.tahap < .5 ? 1 - this.tahap * 2 : (this.tahap - .5) * 2, besar = a * a * (3 - 2 * a);
    if (rot.seret) { rot.vx *= .8; rot.vy *= .8; } else if (rot.bebas) { rot.y += rot.vy * dt; rot.x = Math.max(-1.4, Math.min(1.4, rot.x + rot.vx * dt)); const q = Math.exp(-dt * 2.4); rot.vx *= q; rot.vy *= q; } else { rot.x += (rot.tx - rot.x) * luruh(5); rot.y += (rot.ty - rot.y) * luruh(5); }
    this.zoom += (this.tZoom - this.zoom) * luruh(9); this.bongkar += (this.tBongkar - this.bongkar) * luruh(6); const ayun = tenang ? 0 : 1;
    this.tumpu.rotation.set(rot.x + Math.sin(waktu * .9) * .025 * ayun, rot.y + Math.sin(waktu * .6) * .06 * ayun, 0); this.tumpu.scale.setScalar(Math.max(.001, besar));
    const [w, h] = this.lemari?.ukuran(m) || m.obj.ukuran, K = this.kotak; k.position.z = Math.max(h / (K.h / this.H), w / (K.w / this.H)) * 1.14 * (1 + this.bongkar * .32) / (2 * Math.tan(13 * Math.PI / 180)) / this.zoom + 1.2 * Math.max(w, h) / 10; k.updateProjectionMatrix();
    m.bagian.forEach(o => o.position.copy(o.userData.asal).addScaledVector(o.userData.lepas, this.bongkar));
    this.lemari?.gambar(dt, m);
    m.obj.tiap({ dt, keluar: this.lemari ? this.lemari.keluar : 1, putar: s.laju, f: this.f, main: s.aktif === m && !this.lemari?.tahanLengan ? Math.min(1, Math.abs(s.laju)) : 0, cepat: s.cepat, keras: this.keras, waktu, ry: this.tumpu.rotation.y });
    const q = tenang ? 1 : luruh(6); U.bg.value.lerp(this.tujuan.bg, q); U.g.value.forEach((c, i) => c.lerp(this.tujuan.g[i], q)); U.keras.value = tenang ? 0 : this.keras; U.waktu.value = waktu;
    if (this.sisip) this.gambarSisip(dt, m); if (this.sisip || this.hanyaLatar) { r.clear(); r.render(this.latar, this.kamLatar); return; }
    r.clear(); r.render(this.latar, this.kamLatar); r.clearDepth(); r.toneMappingExposure = m.cahaya || .68; r.render(this.adegan, k);
  }
}
const pendek = (t, n = 30) => { if (t.length <= n) return t; const p = t.slice(0, n - 1), s = p.lastIndexOf(' '); return (s > n * .6 ? p.slice(0, s) : p).trimEnd() + '…'; };
function labelLagu(m, l) { m.judul = l ? pendek(l.judul) : 'Putaran Lama'; m.oleh = l ? pendek(l.artis || l.album || T('Artis tidak diketahui'), 38) : T('Belum ada lagu'); m.durasi = l?.durasi || 0; m.obj.tex.forEach(t => t.ulang(m)); }
