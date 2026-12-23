// Halaman kecil di asal terpisah yang memuat pemutar resmi YouTube dan meneruskan perintah dari aplikasi.
(() => {
  const APLIKASI = 'putaran://app', kabar = (n, isi) => parent.postMessage({ n, id: minta?.id, ...isi }, APLIKASI);
  let p, siap = false, minta = null, volume = 80;
  const lakukan = d => {
    if (d.a === 'muat') { minta = d; if (siap) { p.setVolume(volume); p[d.main ? 'loadVideoById' : 'cueVideoById']({ videoId: d.id, startSeconds: d.pos || 0 }); } return; }
    if (d.a === 'volume') volume = d.v; if (d.a === 'main' && minta) minta.main = d.v; if (d.a === 'loncat' && minta) minta.pos = d.v; if (!siap) return;
    if (d.a === 'main') d.v ? p.playVideo() : p.pauseVideo(); else if (d.a === 'loncat') p.seekTo(d.v, true); else if (d.a === 'volume') { p.setVolume(d.v); if (d.v) p.unMute(); } else if (d.a === 'henti') { minta = null; p.stopVideo(); }
  };
  addEventListener('message', e => { if (e.origin === APLIKASI && e.source === parent) lakukan(e.data); });
  window.onYouTubeIframeAPIReady = () => {
    p = new YT.Player('pemutar', { width: '100%', height: '100%', host: 'https://www.youtube-nocookie.com', playerVars: { playsinline: 1, rel: 0, origin: location.origin },
      events: { onReady: () => { siap = true; kabar('siap'); if (minta) lakukan(minta); }, onStateChange: e => kabar('keadaan', { v: e.data }), onError: e => kabar('galat', { v: e.data }) } });
  };
  setInterval(() => { if (siap && minta) kabar('waktu', { v: p.getCurrentTime() || 0, dur: p.getDuration() || 0 }); }, 200);
  const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => kabar('galat', { v: 'jaringan' }); document.head.append(s);
  kabar('halaman');
})();
