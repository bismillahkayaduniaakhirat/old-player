// Mesin suara: lagu contoh disintesis sendiri, lalu diberi karakter tiap media.
const Suara = (() => {
  const SR = 24000;
  let ctx, src, musik, saring1, saring2, distorsi, analis, induk, desis, desisGain, cicit, cicitGain, data;
  let aktif = null, nyala = false;
  const cache = {};

  const acak = s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296;
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  const osc = {
    sin: p => Math.sin(p * 6.28318),
    tri: p => 4 * Math.abs((p % 1) - .5) - 1,
    kotak: p => (p % 1) < .5 ? .6 : -.6,
    pulsa: p => (p % 1) < .25 ? .6 : -.6,
    gergaji: p => { let s = 0; for (let k = 1; k < 7; k++) s += Math.sin(p * 6.28318 * k) / k; return s * .5; },
    piano: p => .7 * Math.sin(p * 6.28318) + .25 * Math.sin(p * 12.56637) + .12 * Math.sin(p * 18.85),
    ep: p => Math.sin(p * 6.28318 + .9 * Math.sin(p * 6.28318))
  };

  // t: {bpm, ketuk, akor, gaya, bas, akord, lead, drum, benih}
  function buat(t) {
    const r = acak(t.benih), beat = 60 / t.bpm, birama = 16, n = Math.floor(birama * t.ketuk * beat * SR);
    const b = new Float32Array(n);
    const nada = (jenis, m, mulai, lama, vol, serang = .006) => {
      const f = hz(m), a = Math.floor(mulai * SR), L = Math.floor((lama + .12) * SR), o = osc[jenis];
      for (let i = 0; i < L; i++) {
        const s = i / SR;
        const e = Math.min(1, s / serang) * Math.exp(-s * 1.6 / lama) * Math.min(1, (L - i) / (SR * .06));
        b[(a + i) % n] += o(f * s) * e * vol;
      }
    };
    const tabuh = (jenis, mulai, vol) => {
      const a = Math.floor(mulai * SR), L = Math.floor((jenis === 'k' ? .22 : jenis === 's' ? .16 : .045) * SR);
      let lalu = 0;
      for (let i = 0; i < L; i++) {
        const s = i / SR, w = r() * 2 - 1; let v;
        if (jenis === 'k') v = Math.sin(6.28318 * (48 * s + 5.5 * (1 - Math.exp(-s * 28)))) * Math.exp(-s * 16);
        else if (jenis === 's') v = (w * .7 + Math.sin(6.28318 * 190 * s) * .4) * Math.exp(-s * 24);
        else { v = (w - lalu) * .5 * Math.exp(-s * 75); lalu = w; }
        b[(a + i) % n] += v * vol;
      }
    };
    const skala = t.minor ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9];
    const motif = [0, 1].map(() => Array.from({ length: t.ketuk * 2 }, (_, i) => r() < (i % 2 ? .45 : .75) ? Math.floor(r() * 7) : null));
    for (let br = 0; br < birama; br++) {
      const [akar, tipe] = t.akor[br % t.akor.length], t0 = br * t.ketuk * beat;
      const tri = { M: [0, 4, 7], m: [0, 3, 7], M7: [0, 4, 7, 11], m7: [0, 3, 7, 10], d: [0, 4, 7, 10] }[tipe];
      for (let q = 0; q < t.ketuk; q++) {
        const s = t0 + q * beat;
        if (t.gaya === 'waltz') {
          if (q === 0) nada(t.bas, akar - 24, s, beat * .9, .34);
          else tri.forEach(x => nada(t.akord, akar + x - 12, s, beat * .45, .12));
        } else {
          const oktaf = t.gaya === 'disko' || t.gaya === 'chip';
          nada(t.bas, akar - 24, s, beat * .45, .3);
          nada(t.bas, akar - 24 + (oktaf ? 12 : q % 2 ? 7 : 0), s + beat / 2, beat * .4, .22);
          if (t.gaya === 'chip') for (let k = 0; k < 4; k++) nada(t.akord, akar + tri[k % 3], s + k * beat / 4, beat * .2, .09);
          else if (q % 2 === 0) tri.forEach(x => nada(t.akord, akar + x - (akar > 64 ? 12 : 0), s + (q ? beat / 2 : 0), beat * (t.gaya === 'santai' ? 1.7 : .7), .085, t.gaya === 'santai' ? .05 : .006));
          if (t.drum) {
            if (t.gaya === 'disko' || q % 2 === 0) tabuh('k', s, .75 * t.drum);
            if (q % 2) tabuh('s', s, .42 * t.drum);
            tabuh('h', s, .2 * t.drum); tabuh('h', s + beat / 2, .28 * t.drum);
          }
        }
      }
      if (br % 8 < 7) motif[br % 2].forEach((d, i) => {
        if (d === null) return;
        const o = Math.floor(d / 5);
        nada(t.lead, t.nada + skala[d % 5] + 12 * o, t0 + i * beat / 2, beat * .75, .17, .012);
      }); else nada(t.lead, t.nada + 12, t0, beat * 2, .17, .012);
    }
    let puncak = 0; for (const v of b) puncak = Math.max(puncak, Math.abs(v));
    for (let i = 0; i < n; i++) b[i] *= .8 / puncak;
    return b;
  }

  function buffer(m) {
    if (m.laguSendiri) return m.laguSendiri;
    if (!cache[m.lagu.benih]) {
      const d = buat(m.lagu);
      cache[m.lagu.benih] = ctx.createBuffer(1, d.length, SR);
      cache[m.lagu.benih].copyToChannel(d, 0);
    }
    return cache[m.lagu.benih];
  }
  const durasi = m => m.laguSendiri ? m.laguSendiri.duration : 16 * m.lagu.ketuk * 60 / m.lagu.bpm;

  function siapkan() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const g = v => { const x = ctx.createGain(); x.gain.value = v; return x; };
    musik = g(0); saring1 = ctx.createBiquadFilter(); saring2 = ctx.createBiquadFilter();
    saring1.type = 'highpass'; saring2.type = 'lowpass';
    distorsi = ctx.createWaveShaper(); analis = ctx.createAnalyser(); analis.fftSize = 512; data = new Float32Array(512);
    induk = g(.8);
    musik.connect(saring1).connect(saring2).connect(distorsi).connect(analis).connect(induk).connect(ctx.destination);
    // cicit pita saat maju atau mundur cepat
    const putih = ctx.createBuffer(1, SR * 2, SR), p = putih.getChannelData(0);
    for (let i = 0; i < p.length; i++) p[i] = Math.random() * 2 - 1;
    cicit = ctx.createBufferSource(); cicit.buffer = putih; cicit.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 5;
    cicitGain = g(0); cicit.connect(bp).connect(cicitGain).connect(induk); cicit.start();
    desisGain = g(0); desisGain.connect(induk);
    Suara.putih = putih;
  }

  function karakter(m) {
    const f = m.fx;
    saring1.frequency.value = f.hp; saring2.frequency.value = f.lp;
    const k = new Float32Array(257);
    for (let i = 0; i < 257; i++) { const x = i / 128 - 1; k[i] = Math.tanh(x * f.gerus) / Math.tanh(f.gerus); }
    distorsi.curve = k;
    if (desis) desis.stop();
    const b = ctx.createBuffer(1, SR * 4, SR), d = b.getChannelData(0);
    let lalu = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; d[i] = (w - lalu * .5) * f.desis; lalu = w; }
    for (let c = 0; c < f.kretek * 4; c++) {
      const a = Math.floor(Math.random() * (d.length - 300)), v = (.15 + Math.random() ** 4) * .5;
      for (let i = 0; i < 120; i++) d[a + i] += (Math.random() * 2 - 1) * v * Math.exp(-i / 14);
    }
    desis = ctx.createBufferSource(); desis.buffer = b; desis.loop = true; desis.connect(desisGain); desis.start();
  }

  function henti() { if (src) { try { src.stop(); } catch (e) {} src.disconnect(); src = null; } }
  function mulai(m, pos) {
    henti();
    src = ctx.createBufferSource(); src.buffer = buffer(m);
    src.playbackRate.value = .001; src.connect(musik); src.start(0, Math.max(0, Math.min(pos, src.buffer.duration - .01)));
  }

  return {
    durasi,
    get nyala() { return nyala; },
    setNyala(v) { nyala = v; if (v) { siapkan(); ctx.resume(); } else if (ctx) { henti(); aktif = null; musik.gain.value = desisGain.gain.value = cicitGain.gain.value = 0; } },
    lompat() { aktif = null; },
    // dipanggil tiap frame: laju = kecepatan putar (1 = normal), cepat = sedang maju/mundur cepat
    sinkron(m, pos, laju, cepat, waktu) {
      if (!nyala) return;
      const jalan = laju > .02 && !cepat;
      if (jalan && aktif !== m) { karakter(m); mulai(m, pos); aktif = m; }
      if (cepat || !jalan) { if (src && (cepat || laju <= .02)) { henti(); aktif = null; } }
      const goyang = 1 + m.fx.goyang * (Math.sin(waktu * 3.7) + .5 * Math.sin(waktu * 9.1));
      if (src) src.playbackRate.value = Math.max(.001, laju * goyang);
      const now = ctx.currentTime;
      musik.gain.setTargetAtTime(jalan ? 1 : 0, now, .03);
      desisGain.gain.setTargetAtTime(jalan ? 1 : 0, now, .05);
      cicitGain.gain.setTargetAtTime(cepat ? .12 : 0, now, .05);
    },
    klik(keras = .3) {
      if (!nyala) return;
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
      s.buffer = Suara.putih; f.type = 'lowpass'; f.frequency.value = 1400;
      g.gain.setValueAtTime(keras, t); g.gain.exponentialRampToValueAtTime(.001, t + .07);
      s.connect(f).connect(g).connect(induk); s.start(t, Math.random()); s.stop(t + .08);
    },
    kekuatan() {
      if (!nyala || !aktif) return null;
      analis.getFloatTimeDomainData(data);
      let s = 0; for (const v of data) s += v * v;
      return Math.min(1, Math.sqrt(s / data.length) * 2.6);
    },
    async bacaFile(file) { siapkan(); return ctx.decodeAudioData(await file.arrayBuffer()); }
  };
})();
