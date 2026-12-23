// Pustaka lagu: menelusuri folder, membaca tag, dan menyimpan daftar ke disk.
const fs = require('node:fs'), fsp = require('node:fs/promises'), path = require('node:path'), crypto = require('node:crypto');
const JENIS = { '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.aac': 'audio/aac', '.flac': 'audio/flac', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.opus': 'audio/ogg' };

class Pustaka {
  constructor(folder) {
    this.berkas = path.join(folder, 'pustaka.json');
    this.lagu = new Map(); this.atur = {};
    try {
      const d = JSON.parse(fs.readFileSync(this.berkas, 'utf8'));
      (d.lagu || []).forEach(l => this.lagu.set(l.id, l)); this.atur = d.atur || {};
    } catch (e) {
      // berkas rusak disisihkan, bukan ditimpa
      if (e.code !== 'ENOENT') { try { fs.renameSync(this.berkas, this.berkas + '.rusak'); } catch (x) {} }
    }
  }
  simpan() {
    clearTimeout(this.tunda); this.tunda = null;
    const sementara = this.berkas + '.baru';
    fs.writeFileSync(sementara, JSON.stringify({ lagu: [...this.lagu.values()], atur: this.atur }));
    fs.renameSync(sementara, this.berkas);
  }
  simpanNanti() { if (!this.tunda) this.tunda = setTimeout(() => { try { this.simpan(); } catch (e) { console.error('Gagal menyimpan pustaka', e); } }, 800); }
  // jalur file tidak dikirim ke tampilan
  daftar() { return [...this.lagu.values()].map(({ jalur, ...l }) => l); }
  async telusuri(jalur, hasil = [], atas = true) {
    let s; try { s = await fsp.stat(jalur); } catch (e) { return hasil; }
    if (s.isDirectory()) {
      let isi; try { isi = await fsp.readdir(jalur, { withFileTypes: true }); } catch (e) { return hasil; }
      isi.sort((a, b) => a.name.localeCompare(b.name, 'id', { numeric: true }));
      for (const d of isi) if (!d.name.startsWith('.') && !d.isSymbolicLink()) await this.telusuri(path.join(jalur, d.name), hasil, false);
    } else if (JENIS[path.extname(jalur).toLowerCase()]) hasil.push(jalur);
    return hasil;
  }
  async tambah(jalurAwal, kemajuan = () => {}) {
    const semua = []; for (const j of jalurAwal) await this.telusuri(path.resolve(j), semua);
    const id = j => crypto.createHash('sha1').update(j.normalize('NFC')).digest('hex').slice(0, 16);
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
    jadi.forEach(l => this.lagu.set(l.id, l)); if (jadi.length) this.simpan();
    return { ditemukan: unik.map(([i]) => i), baru: jadi.map(l => l.id) };
  }
  hapus(ids) { ids.forEach(i => this.lagu.delete(i)); this.simpan(); }

  // Melayani file audio dengan dukungan Range supaya posisi lagu bisa digeser.
  async layani(id, permintaan) {
    const l = this.lagu.get(id); if (!l) return new Response('Tidak ada', { status: 404 });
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
module.exports = { Pustaka, JENIS };
