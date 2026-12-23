// Mesin suara: mengalirkan file lagu lewat <audio>, lalu memberi karakter tiap media.
const Mesin = (() => {
  // lp: batas nada tinggi, gerus: saturasi, desis dan kretek: derau latar, goyang: naik turunnya putaran
  const KARAKTER = {
    gramofon: { hp: 420, lp: 3300, gerus: 2, desis: .016, kretek: 22, goyang: .005 },
    reel: { hp: 30, lp: 15000, gerus: 1.35, desis: .0022, kretek: 0, goyang: .0008 },
    piringan: { hp: 28, lp: 16000, gerus: 1.2, desis: .0012, kretek: 5, goyang: .0012 },
    kaset: { hp: 50, lp: 10500, gerus: 1.55, desis: .005, kretek: 0, goyang: .0028 },
    vhs: { hp: 60, lp: 8000, gerus: 1.4, desis: .005, kretek: 0, goyang: .0035 },
    disket: { hp: 110, lp: 6500, gerus: 1.3, desis: .0005, kretek: 0, goyang: 0 },
    cd: { hp: 10, lp: 22000, gerus: 1, desis: 0, kretek: 0, goyang: 0 },
    minidisc: { hp: 18, lp: 16500, gerus: 1, desis: 0, kretek: 0, goyang: 0 }
  };
  const el = new Audio(); el.preservesPitch = false; el.preload = 'auto';
  let ctx, musik, tunda, lfo, ayun, saring1, saring2, distorsi, analis, induk, desis, desisGain, cicitGain, putih, data;
  let volume = .8, bisu = false, efek = true, id = 'kaset', lajuTerakhir = 0;

  function siapkan() {
    if (ctx) return;
    ctx = new AudioContext(); const g = v => { const x = ctx.createGain(); x.gain.value = v; return x; };
    musik = g(0); tunda = ctx.createDelay(.1); tunda.delayTime.value = .02; lfo = ctx.createOscillator(); lfo.frequency.value = .7; ayun = g(0); lfo.connect(ayun).connect(tunda.delayTime); lfo.start();
    saring1 = ctx.createBiquadFilter(); saring2 = ctx.createBiquadFilter(); saring1.type = 'highpass'; saring2.type = 'lowpass'; saring1.Q.value = saring2.Q.value = .5;
    distorsi = ctx.createWaveShaper(); analis = ctx.createAnalyser(); analis.fftSize = 1024; data = new Float32Array(1024); induk = g(0);
    ctx.createMediaElementSource(el).connect(musik).connect(tunda).connect(saring1).connect(saring2).connect(distorsi).connect(analis).connect(induk).connect(ctx.destination);
    putih = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const p = putih.getChannelData(0); for (let i = 0; i < p.length; i++) p[i] = Math.random() * 2 - 1;
    const c = ctx.createBufferSource(), bp = ctx.createBiquadFilter(); c.buffer = putih; c.loop = true; bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 5; cicitGain = g(0); c.connect(bp).connect(cicitGain).connect(induk); c.start();
    desisGain = g(0); desisGain.connect(induk);
    terapkan(); aturVolume();
  }
  function terapkan() {
    if (!ctx) return;
    const f = efek ? KARAKTER[id] : KARAKTER.cd, t = ctx.currentTime, sr = ctx.sampleRate;
    saring1.frequency.setTargetAtTime(f.hp, t, .05); saring2.frequency.setTargetAtTime(Math.min(f.lp, sr / 2 - 100), t, .05);
    ayun.gain.setTargetAtTime(f.goyang / (6.28318 * .7), t, .2);
    if (f.gerus > 1) { const k = new Float32Array(1025), m = Math.sqrt(f.gerus) / f.gerus; for (let i = 0; i < 1025; i++) k[i] = Math.tanh((i / 512 - 1) * f.gerus) * m; distorsi.curve = k; } else distorsi.curve = null;
    if (desis) { desis.stop(); desis.disconnect(); desis = null; }
    if (f.desis || f.kretek) {
      const b = ctx.createBuffer(1, sr * 5, sr), d = b.getChannelData(0); let lalu = 0;
      for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; d[i] = (w - lalu * .5) * f.desis; lalu = w; }
      for (let c = 0; c < f.kretek * 5; c++) { const a = Math.floor(Math.random() * (d.length - 500)), v = .04 + Math.random() ** 5 * .22; for (let i = 0; i < 240; i++) d[a + i] += (Math.random() * 2 - 1) * v * Math.exp(-i / 26); }
      desis = ctx.createBufferSource(); desis.buffer = b; desis.loop = true; desis.connect(desisGain); desis.start();
    }
  }
  // telinga mendengar secara logaritmik, jadi geseran volume dikuadratkan
  function aturVolume() { if (ctx) induk.gain.setTargetAtTime(bisu ? 0 : volume * volume, ctx.currentTime, .02); }

  return {
    el,
    get nyata() { return el.duration; },
    muat(idLagu, pos = 0) { el.src = 'putaran://app/lagu/' + idLagu; el.preservesPitch = false; if (pos) el.currentTime = pos; },
    kosong() { el.removeAttribute('src'); el.load(); },
    karakter(i) { id = i; terapkan(); },
    set efek(v) { efek = v; terapkan(); },
    set volume(v) { volume = v; aturVolume(); },
    set bisu(v) { bisu = v; aturVolume(); },
    // laju: kecepatan putar sekarang (1 = normal). cepat: sedang ditahan maju atau mundur.
    sinkron(laju, cepat) {
      const jalan = laju > .07 && !cepat && !!el.src;
      if (jalan) { siapkan(); if (ctx.state !== 'running') ctx.resume(); }
      if (jalan) { if (Math.abs(laju - lajuTerakhir) > .003 || el.playbackRate !== lajuTerakhir) { lajuTerakhir = Math.min(4, laju); el.playbackRate = lajuTerakhir; lajuTerakhir = el.playbackRate; } if (el.paused && !el.ended) el.play().catch(() => {}); }
      else if (!el.paused) el.pause();
      if (!ctx) return;
      const t = ctx.currentTime;
      musik.gain.setTargetAtTime(jalan ? Math.min(1, laju / .3) : 0, t, .02);
      desisGain.gain.setTargetAtTime(jalan ? 1 : 0, t, .05); cicitGain.gain.setTargetAtTime(cepat ? .1 : 0, t, .05);
    },
    klik(keras = .25) {
      if (!ctx || ctx.state !== 'running') return;
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
      s.buffer = putih; f.type = 'lowpass'; f.frequency.value = 1400; g.gain.setValueAtTime(keras, t); g.gain.exponentialRampToValueAtTime(.001, t + .07);
      s.connect(f).connect(g).connect(induk); s.start(t, Math.random()); s.stop(t + .08);
    },
    kekuatan() { if (!ctx || el.paused) return 0; analis.getFloatTimeDomainData(data); let s = 0; for (const v of data) s += v * v; return Math.min(1, Math.sqrt(s / data.length) * 2.8); }
  };
})();
