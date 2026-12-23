// Pustaka lagu: menelusuri folder, membaca tag, dan menyimpan daftar ke disk.
const fs = require('node:fs'), fsp = require('node:fs/promises'), path = require('node:path'), crypto = require('node:crypto');
const { kenali, infoYoutube, buka } = require('./tautan');
const HARI = 864e5;
const JENIS = { '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.aac': 'audio/aac', '.flac': 'audio/flac', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.opus': 'audio/ogg' };

const GAMBAR = ['.jpg', '.jpeg', '.png', '.webp'];
const kode = j => crypto.createHash('sha1').update(j.normalize('NFC')).digest('hex').slice(0, 16);
// satu folder jadi satu album; "CD 1", "Disc 2", atau "Side A" ikut folder di atasnya
const folderAlbum = jalur => { const f = path.dirname(jalur); return /^(cd|dis[ck]|side|sisi)[\s_-]*(\d+|[ab])$/i.test(path.basename(f)) ? path.dirname(f) : f; };
const sama = (a, k) => { const v = new Set(a.map(l => l[k]).filter(Boolean)); return v.size === 1 ? [...v][0] : ''; };

class Pustaka {
  constructor(folder, ambil = fetch) {
    this.ambil = ambil;
    this.folderSampul = path.join(folder, 'sampul'); this.album = new Map();
    this.berkas = path.join(folder, 'pustaka.json');
    this.lagu = new Map(); this.atur = {};
    try {
      const d = JSON.parse(fs.readFileSync(this.berkas, 'utf8'));
      (d.lagu || []).forEach(l => this.lagu.set(l.id, l)); this.atur = d.atur || {};
      if (d.album) d.album.forEach(a => this.album.set(a.id, a)); else this.lagu.forEach(l => this.keAlbum(folderAlbum(l.jalur), [l.id])); // pustaka versi 1.0 belum mengenal album
      if (!d.album) this.namai([...this.album.keys()]);
    } catch (e) {
      // berkas rusak disisihkan, bukan ditimpa
      if (e.code !== 'ENOENT') { try { fs.renameSync(this.berkas, this.berkas + '.rusak'); } catch (x) {} }
    }
  }
  simpan() {
    clearTimeout(this.tunda); this.tunda = null;
    const sementara = this.berkas + '.baru';
    fs.writeFileSync(sementara, JSON.stringify({ lagu: [...this.lagu.values()], album: [...this.album.values()], atur: this.atur }));
    fs.renameSync(sementara, this.berkas);
  }
  simpanNanti() { if (!this.tunda) this.tunda = setTimeout(() => { try { this.simpan(); } catch (e) { console.error('Gagal menyimpan pustaka', e); } }, 800); }
  // jalur file tidak dikirim ke tampilan
  daftar() { return [...this.lagu.values()].map(({ jalur, url, ...l }) => l); }
  daftarAlbum() { return [...this.album.values()].map(({ folder, feed, ...a }) => a); }
  keAlbum(folder, ids, id = kode(folder)) {
    let a = this.album.get(id); if (!a) this.album.set(id, a = { id, folder, nama: '', artis: '', tahun: '', lagu: [], versi: 1 });
    ids.forEach(i => { if (!a.lagu.includes(i)) a.lagu.push(i); }); return id;
  }
  // nama dari folder berpola "Artis - Album (1992)", lalu tag album, lalu nama folder apa adanya
  namai(ids) {
    ids.forEach(i => {
      const a = this.album.get(i); if (!a || a.nama) return; const l = a.lagu.map(x => this.lagu.get(x)).filter(Boolean), f = path.basename(a.folder), p = /^(.+?)\s+-\s+(.+?)(?:\s*[([](\d{4})[)\]])?$/.exec(f);
      a.nama = p ? p[2] : sama(l, 'album') || f; a.artis = p ? p[1] : sama(l, 'artis'); a.tahun = p?.[3] || '';
    });
  }
  ubahAlbum(id, u) {
    const a = this.album.get(id); if (!a) return;
    ['nama', 'artis'].forEach(k => { if (typeof u[k] === 'string' && (u[k].trim() || k === 'artis')) a[k] = u[k].trim().slice(0, 120); });
    if (Array.isArray(u.lagu)) a.lagu = [...new Set(u.lagu)].filter(i => this.lagu.has(i));
    this.simpan();
  }
  // lagu yang tidak ada di album lain ikut keluar dari daftar; file aslinya tidak disentuh
  hapusAlbum(id) {
    const a = this.album.get(id); if (!a) return; this.album.delete(id); const dipakai = new Set([...this.album.values()].flatMap(x => x.lagu));
    a.lagu.forEach(i => { if (!dipakai.has(i)) this.lagu.delete(i); }); if (a.sampul) fs.rmSync(path.join(this.folderSampul, path.basename(a.sampul)), { force: true }); this.simpan();
  }
  async pasangSampul(id, jalur) {
    const a = this.album.get(id), x = path.extname(jalur).toLowerCase(); if (!a || !GAMBAR.includes(x)) return;
    await this.simpanSampul(a, await fsp.readFile(jalur), x); this.simpan();
  }
  async simpanSampul(a, data, x) {
    const lama = a.sampul; a.versi++; const nama = `${a.id}-${a.versi}${x}`; await fsp.mkdir(this.folderSampul, { recursive: true }); await fsp.writeFile(path.join(this.folderSampul, nama), data); a.sampul = nama;
    if (lama) await fsp.rm(path.join(this.folderSampul, path.basename(lama)), { force: true });
  }
  async unduhSampul(a, alamat) { // tanpa gambar pun tetap jalan: cover akan dilukis
    if (!/^https?:/.test(alamat || '')) return; try { const r = await buka(this.ambil, alamat), x = { 'image/jpeg': '.jpg', 'image/jpg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }[(r.headers.get('content-type') || '').split(';')[0]], d = Buffer.from(await r.arrayBuffer()); if (x && d.length < 25e6) await this.simpanSampul(a, d, x); } catch (e) {}
  }

  // ---------- tautan: YouTube, podcast, dan audio dari internet ----------
  async tambahTautan(teks) { return this.catat(await kenali(this.ambil, teks)); }
  async catat(t) {
    const baru = [], ids = [], lama = new Set(this.album.keys()), masuk = (id, l) => { ids.push(id); if (!this.lagu.has(id)) baru.push(id); this.lagu.set(id, { ...this.lagu.get(id), id, ...l }); }; let a;
    if (t.jenis === 'audio') { const id = kode(t.url); masuk(id, { url: t.url, jenis: 'siaran', judul: t.nama, artis: t.artis, album: '', durasi: 0 }); this.keAlbum('', ids, 'tautan'); a = this.album.get('tautan'); a.nama = a.nama || 'Internet'; }
    else if (t.jenis === 'podcast') {
      t.episode.forEach(e => masuk(kode(t.feed + e.kunci), { url: e.url, jenis: 'podcast', judul: e.judul, artis: t.nama, album: t.nama, durasi: e.durasi })); const id = kode(t.feed); this.keAlbum('', [], id); a = this.album.get(id);
      const n = new Set(ids); a.lagu = [...ids, ...a.lagu.filter(i => !n.has(i))]; Object.assign(a, { jenis: 'podcast', feed: t.feed, nama: a.nama || t.nama, artis: a.artis || t.artis }); if (!a.sampul) await this.unduhSampul(a, t.gambar);
    } else { const id = kode('youtube:' + t.yt); masuk(id, { yt: t.yt, jenis: 'youtube', judul: t.nama, artis: t.artis, album: 'YouTube', durasi: this.lagu.get(id)?.durasi || 0 }); this.keAlbum('', ids, id); a = this.album.get(id); Object.assign(a, { jenis: 'youtube', nama: t.nama, artis: t.artis, segar: Date.now() }); await this.unduhSampul(a, t.gambar); }
    this.simpan(); return { ditemukan: ids, baru, kena: [a.id], albumBaru: lama.has(a.id) ? [] : [a.id] };
  }
  async perbarui(id) { const a = this.album.get(id); return a?.feed ? this.tambahTautan(a.feed) : null; }
  // aturan YouTube: judul dan gambar yang disimpan harus diperbarui atau dihapus paling lama 30 hari
  async segarkanYoutube() {
    let ubah = false; for (const a of this.album.values()) {
      const umur = Date.now() - (a.segar || 0); if (a.jenis !== 'youtube' || umur < 25 * HARI) continue; const l = this.lagu.get(a.lagu[0]); if (!l) continue;
      try { await this.catat(await infoYoutube(this.ambil, l.yt)); ubah = true; } catch (e) { if (umur < 30 * HARI) continue; a.nama = l.judul = 'YouTube'; a.artis = l.artis = ''; if (a.sampul) await fsp.rm(path.join(this.folderSampul, path.basename(a.sampul)), { force: true }); delete a.sampul; a.versi++; this.simpan(); ubah = true; }
    } return ubah;
  }
  // Alamat episode sering melewati beberapa server penghitung pendengar. Kalau salah satunya macet, langsung ke server audio yang tertulis di ujung alamatnya.
  async sambung(url, headers, batal) {
    const coba = async (u, ms) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms), henti = () => c.abort(); batal?.addEventListener('abort', henti); try { const r = await this.ambil(u, { headers, signal: c.signal }); if (r.status >= 500) throw new Error(r.status); return r; } finally { clearTimeout(t); } };
    const m = /^https?:\/\/.*\/((?:[a-z\d-]+\.)+[a-z]{2,}\/.+)$/i.exec(url), langsung = m && 'https://' + m[1], jalur = !langsung ? [url] : this.macet?.has(new URL(url).host) ? [langsung, url] : [url, langsung];
    try { return await coba(jalur[0], langsung ? 7000 : 20000); } catch (e) { if (batal?.aborted || !jalur[1]) throw e; const r = await coba(jalur[1], 20000); if (jalur[1] === langsung) (this.macet ??= new Set()).add(new URL(url).host); return r; }
  }
  async alirkan(l, permintaan) {
    const h = {}, m = permintaan.headers.get('range'); if (m) h.Range = m; let r; try { r = await this.sambung(l.url, h, permintaan.signal); } catch (e) { return new Response('Tidak tersambung', { status: 502 }); }
    const k = {}; ['content-type', 'content-length', 'content-range', 'accept-ranges'].forEach(n => { const v = r.headers.get(n); if (v) k[n] = v; }); if (!/^audio\//.test(k['content-type'] || '')) k['content-type'] = 'audio/mpeg'; return new Response(r.body, { status: r.status, headers: k });
  }

  // gambar pilihan pengguna, lalu gambar di folder album, lalu gambar di dalam file lagu
  async sampul(id) {
    const a = this.album.get(id); if (!a) return null; const baca = async f => { const s = await fsp.stat(f); return s.size < 25e6 ? await fsp.readFile(f) : null; };
    if (a.sampul) try { return await baca(path.join(this.folderSampul, path.basename(a.sampul))); } catch (e) {}
    if (a.folder) try {
      const isi = (await fsp.readdir(a.folder)).filter(f => !f.startsWith('.') && GAMBAR.includes(path.extname(f).toLowerCase())), f = isi.find(f => /^(cover|folder|front|sampul|album)/i.test(f)) || (isi.length === 1 && isi[0]); if (f) return await baca(path.join(a.folder, f));
    } catch (e) {}
    const { parseFile } = await import('music-metadata');
    for (const i of a.lagu.slice(0, 3)) try { const p = (await parseFile(this.lagu.get(i).jalur, { duration: false })).common.picture?.[0]; if (p) return p.data; } catch (e) {}
    return null;
  }
  async telusuri(jalur, hasil = [], atas = true) {
    let s; try { s = await fsp.stat(jalur); } catch (e) { return hasil; }
    if (s.isDirectory()) {
      let isi; try { isi = await fsp.readdir(jalur, { withFileTypes: true }); } catch (e) { return hasil; }
      isi.sort((a, b) => a.name.localeCompare(b.name, 'id', { numeric: true }));
      for (const d of isi) if (!d.name.startsWith('.') && !d.isSymbolicLink()) await this.telusuri(path.join(jalur, d.name), hasil, false);
    } else if (JENIS[path.extname(jalur).toLowerCase()]) hasil.push(jalur);
    return hasil;
  }
  // ke: id album tujuan. Tanpa itu, folder jadi album sendiri dan file lepas masuk Mixtape.
  async tambah(jalurAwal, kemajuan = () => {}, ke = null) {
    const semua = [], lepas = new Set(), id = kode;
    for (const j of jalurAwal) { const p = path.resolve(j), awal = semua.length; await this.telusuri(p, semua); if (semua.length === awal + 1 && semua[awal] === p) lepas.add(id(p)); }
    const unik = [...new Map(semua.map(j => [id(j), j]))], baru = unik.filter(([i]) => !this.lagu.has(i));
    const { parseFile } = await import('music-metadata');
    const jadi = new Array(baru.length); let n = 0, k = 0;
    const kerja = async () => {
      while (n < baru.length) {
        const i = n++, [kode, jalur] = baru[i]; let t = {}, f = {};
        try { const m = await parseFile(jalur, { skipCovers: true }); t = m.common; f = m.format; } catch (e) {}
        const nama = path.basename(jalur, path.extname(jalur));
        jadi[i] = { id: kode, jalur, judul: (t.title || nama).trim(), artis: (t.artist || '').trim(), album: (t.album || '').trim(), durasi: f.duration || 0 };
        if (++k % 10 === 0 || k === baru.length) kemajuan(k, baru.length);
      }
    };
    await Promise.all(Array.from({ length: 6 }, kerja));
    jadi.forEach(l => this.lagu.set(l.id, l)); const kena = new Set(), lama = new Set(this.album.keys());
    unik.forEach(([i, j]) => {
      const f = folderAlbum(j);
      if (ke && this.album.has(ke)) kena.add(this.keAlbum('', [i], ke)); else if (!lepas.has(i) || this.album.has(id(f))) kena.add(this.keAlbum(f, [i]));
      else { kena.add(this.keAlbum('', [i], 'mixtape')); const m = this.album.get('mixtape'); if (!m.nama) m.nama = 'Mixtape'; }
    });
    this.namai([...kena]); if (unik.length) this.simpan();
    return { ditemukan: unik.map(([i]) => i), baru: jadi.map(l => l.id), kena: [...kena], albumBaru: [...kena].filter(i => !lama.has(i)) };
  }
  hapus(ids) { const x = new Set(ids); ids.forEach(i => this.lagu.delete(i)); this.album.forEach(a => { const n = a.lagu.length; a.lagu = a.lagu.filter(i => !x.has(i)); if (n && !a.lagu.length) this.album.delete(a.id); }); this.simpan(); }

  // Melayani file audio dengan dukungan Range supaya posisi lagu bisa digeser.
  async layani(id, permintaan) {
    const l = this.lagu.get(id); if (!l) return new Response('Tidak ada', { status: 404 }); if (l.url) return this.alirkan(l, permintaan); if (!l.jalur) return new Response(null, { status: 404 });
    let s; try { s = await fsp.stat(l.jalur); } catch (e) { return new Response('File hilang', { status: 404 }); }
    const kepala = { 'Content-Type': JENIS[path.extname(l.jalur).toLowerCase()] || 'application/octet-stream', 'Accept-Ranges': 'bytes' };
    let a = 0, b = s.size - 1, status = 200;
    const r = /^bytes=(\d*)-(\d*)$/.exec(permintaan.headers.get('range') || '');
    if (r && (r[1] || r[2])) {
      if (r[1]) { a = +r[1]; if (r[2]) b = Math.min(b, +r[2]); } else a = Math.max(0, s.size - +r[2]);
      if (a > b) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${s.size}` } });
      status = 206; kepala['Content-Range'] = `bytes ${a}-${b}/${s.size}`;
    }
    kepala['Content-Length'] = String(b - a + 1);
    if (!s.size) return new Response(null, { status, headers: kepala });
    const alir = fs.createReadStream(l.jalur, { start: a, end: b });
    const badan = new ReadableStream({
      start(c) { alir.on('data', d => { try { c.enqueue(new Uint8Array(d)); if (c.desiredSize <= 0) alir.pause(); } catch (e) { alir.destroy(); } }); alir.on('end', () => { try { c.close(); } catch (e) {} }); alir.on('error', e => { try { c.error(e); } catch (x) {} }); },
      pull() { alir.resume(); }, cancel() { alir.destroy(); }
    }, { highWaterMark: 8 });
    return new Response(badan, { status, headers: kepala });
  }
}
module.exports = { Pustaka, JENIS, GAMBAR };
