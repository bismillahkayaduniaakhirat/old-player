// Daftar bergulir yang hanya menggambar baris yang terlihat, jadi ribuan lagu tetap ringan.
const T_BARIS = 52;
class Daftar {
  // aksi: {putar(i), tombol: [{label, ikon, jalan(i)}], pindah(dari, ke) | null}
  constructor(wadah, ruang) { this.wadah = wadah; this.ruang = ruang; this.data = []; this.baris = new Map(); wadah.addEventListener('scroll', () => this.gambar()); this.ro = new ResizeObserver(() => this.gambar()); this.ro.observe(wadah); }
  isi(data, aksi) { this.data = data; this.aksi = aksi; this.ruang.style.height = data.length * T_BARIS + 'px'; this.baris.forEach(b => b.remove()); this.baris.clear(); this.gambar(); }
  buat(i) {
    const d = this.data[i], b = document.createElement('div'); b.className = 'baris' + (d.kini ? ' kini' : '') + (d.lewat ? ' lewat' : ''); b.style.top = i * T_BARIS + 'px'; b.setAttribute('role', 'listitem');
    const p = document.createElement('button'), j = document.createElement('b'), a = document.createElement('span'), t = document.createElement('time');
    p.className = 'putar'; p.type = 'button'; j.textContent = d.lagu.judul; a.textContent = d.lagu.artis || d.lagu.album || T('Artis tidak diketahui'); p.append(j, a); p.title = d.lagu.judul; if (d.kini) p.setAttribute('aria-current', 'true');
    p.onclick = () => this.aksi.putar(i); t.textContent = d.lagu.durasi ? menit(d.lagu.durasi) : ''; b.append(p, t);
    if (this.aksi.pindah) {
      p.onkeydown = e => { const n = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0; if (n && e.altKey && this.data[i + n]) { e.preventDefault(); e.stopPropagation(); this.aksi.pindah(i, i + n); this.fokus(i + n); } };
      const g = this.alat(T('Geser untuk mengurutkan'), '<path d="M4 7h16v2.500H4zM4 14.500h16V17H4z"/>'); g.classList.add('pegangan'); g.tabIndex = -1; g.onpointerdown = e => this.seret(e, i, b); b.append(g);
    }
    this.aksi.tombol.forEach(x => { const k = this.alat(x.label, x.ikon); k.onclick = () => x.jalan(i); b.append(k); });
    return b;
  }
  alat(label, ikon) { const k = document.createElement('button'); k.type = 'button'; k.className = 'alat'; k.title = label; k.setAttribute('aria-label', label); k.innerHTML = `<svg viewBox="0 0 24 24">${ikon}</svg>`; return k; }
  gambar() {
    const a = Math.max(0, Math.floor(this.wadah.scrollTop / T_BARIS) - 4), z = Math.min(this.data.length, Math.ceil((this.wadah.scrollTop + this.wadah.clientHeight) / T_BARIS) + 4);
    this.baris.forEach((b, i) => { if ((i < a || i >= z) && b !== this.angkat) { b.remove(); this.baris.delete(i); } });
    for (let i = a; i < z; i++) if (!this.baris.has(i)) { const b = this.buat(i); this.baris.set(i, b); this.ruang.append(b); }
  }
  fokus(i) { this.gulung(i); this.gambar(); this.baris.get(i)?.querySelector('.putar').focus({ preventScroll: true }); }
  gulung(i) { const y = i * T_BARIS, w = this.wadah; if (y < w.scrollTop) w.scrollTop = y; else if (y + T_BARIS > w.scrollTop + w.clientHeight) w.scrollTop = y + T_BARIS - w.clientHeight; }
  seret(e, i, b) {
    e.preventDefault(); const g = e.currentTarget, w = this.wadah, awal = e.clientY + w.scrollTop - i * T_BARIS; let ke = i, y = e.clientY, jalan = true;
    g.setPointerCapture(e.pointerId); this.angkat = b; b.classList.add('angkat');
    const langkah = () => {
      if (!jalan) return; const k = w.getBoundingClientRect(); if (y < k.top + 30) w.scrollTop -= 8; else if (y > k.bottom - 30) w.scrollTop += 8;
      const atas = Math.max(0, Math.min((this.data.length - 1) * T_BARIS, y + w.scrollTop - awal)); ke = Math.round(atas / T_BARIS); b.style.top = atas + 'px';
      this.baris.forEach((x, n) => { if (x !== b) x.style.top = (n + (n > i && n <= ke ? -1 : n < i && n >= ke ? 1 : 0)) * T_BARIS + 'px'; }); requestAnimationFrame(langkah);
    };
    const usai = batal => { if (!jalan) return; jalan = false; this.angkat = null; g.onpointermove = g.onpointerup = g.onpointercancel = null; this.aksi.pindah(i, batal ? i : ke); };
    g.onpointermove = v => { y = v.clientY; }; g.onpointerup = () => { langkah(); usai(false); }; g.onpointercancel = () => usai(true); langkah();
  }
}
const menit = s => { s = Math.max(0, Math.floor(s || 0)); const j = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, d = String(s % 60).padStart(2, '0'); return j ? `${j}:${String(m).padStart(2, '0')}:${d}` : `${m}:${d}`; };
