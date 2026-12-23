// Mengenali tautan yang ditempel pengguna: video YouTube, podcast (RSS), atau audio langsung.
const MAKS_TEKS = 20e6, MAKS_EPISODE = 100;
class Galat extends Error { constructor(kode) { super(kode); this.kode = kode; } }
const ENTITAS = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const urai = t => t.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, k) => { if (k[0] !== '#') return ENTITAS[k.toLowerCase()] ?? m; const n = k[1].toLowerCase() === 'x' ? parseInt(k.slice(2), 16) : +k.slice(1); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ''; });
const bersih = t => { const c = /^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/.exec(t || ''); return urai(c ? c[1] : t || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); };
const isi = (x, nama) => { const m = new RegExp(`<${nama}(?:\\s[^>]*)?>([\\s\\S]*?)</${nama}>`, 'i').exec(x); return m ? bersih(m[1]) : ''; };
const atribut = (x, nama, a) => { const m = new RegExp(`<${nama}\\s[^>]*?\\b${a}\\s*=\\s*("[^"]*"|'[^']*')`, 'i').exec(x); return m ? urai(m[1].slice(1, -1)).trim() : ''; };
const detik = t => { if (!t) return 0; const p = t.split(':').map(Number); return p.some(Number.isNaN) ? 0 : p.reduce((a, b) => a * 60 + b, 0); };
const web = (t, dasar) => { try { const u = new URL(t, dasar); return /^https?:$/.test(u.protocol) ? u : null; } catch (e) { return null; } };

function idYoutube(u) {
  const h = u.hostname.replace(/^(www|m|music)\./, ''), p = u.pathname.split('/').filter(Boolean); let v = null;
  if (h === 'youtu.be') v = p[0]; else if (h === 'youtube.com' || h === 'youtube-nocookie.com') v = p[0] === 'watch' ? u.searchParams.get('v') : ['embed', 'shorts', 'live', 'v'].includes(p[0]) ? p[1] : null; else return null;
  if (!/^[\w-]{11}$/.test(v || '')) throw new Galat('yt-bukan-video'); return v;
}
function bacaPodcast(xml, feed) {
  const batas = xml.search(/<item[\s>]/i), kepala = batas < 0 ? xml : xml.slice(0, batas), episode = [];
  for (const m of xml.matchAll(/<item[\s>][\s\S]*?<\/item>/gi)) {
    const u = web(atribut(m[0], 'enclosure', 'url'), feed), jenis = atribut(m[0], 'enclosure', 'type'); if (!u || /^(video|image|application\/pdf)/i.test(jenis)) continue;
    episode.push({ kunci: isi(m[0], 'guid') || u.href, url: u.href, judul: isi(m[0], 'title') || u.pathname.split('/').pop(), durasi: detik(isi(m[0], 'itunes:duration')) }); if (episode.length >= MAKS_EPISODE) break;
  }
  if (!episode.length) throw new Galat('podcast-kosong');
  return { jenis: 'podcast', feed, nama: isi(kepala, 'title') || new URL(feed).hostname, artis: isi(kepala, 'itunes:author'), gambar: atribut(kepala, 'itunes:image', 'href') || isi(/<image>[\s\S]*?<\/image>/i.exec(kepala)?.[0] || '', 'url'), episode };
}
async function teks(r) { // berhenti membaca kalau kebesaran
  const b = []; let n = 0; for await (const c of r.body) { n += c.length; if (n > MAKS_TEKS) throw new Galat('kebesaran'); b.push(c); } const d = Buffer.concat(b), k = /encoding=["']([\w-]+)["']/.exec(d.subarray(0, 200).toString('latin1'))?.[1];
  try { return new TextDecoder(k || 'utf-8').decode(d); } catch (e) { return d.toString('utf8'); }
}
async function buka(ambil, u, opsi = {}) { let r; try { r = await ambil(u, { signal: AbortSignal.timeout(20000), ...opsi }); } catch (e) { throw new Galat('jaringan'); } if (!r.ok) throw new Galat(r.status === 404 || r.status === 410 ? 'tidak-ada' : 'ditolak'); return r; }

async function infoYoutube(ambil, id) {
  let r; try { r = await ambil('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id), { signal: AbortSignal.timeout(15000) }); } catch (e) { throw new Galat('jaringan'); }
  if (!r.ok) throw new Galat(r.status === 401 || r.status === 403 ? 'yt-dilarang' : 'tidak-ada'); const d = await r.json(); return { jenis: 'youtube', yt: id, nama: String(d.title || '').slice(0, 200), artis: String(d.author_name || '').slice(0, 120), gambar: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` };
}
async function kenali(ambil, masukan, dalam = 0) {
  const t = String(masukan).trim(), u = web(/^[a-z][\w+.-]*:/i.test(t) ? t.replace(/^(feed|podcast):(\/\/)?(https?:)?(\/\/)?/i, (m, a, b, c) => (c || 'https:') + '//') : 'https://' + t); if (!u || !u.hostname.includes('.') && u.hostname !== 'localhost') throw new Galat('bukan-tautan');
  const yt = idYoutube(u); if (yt) return infoYoutube(ambil, yt);
  if (/(^|\.)spotify\.com$/.test(u.hostname)) throw new Galat('spotify');
  const apple = u.hostname === 'podcasts.apple.com' && /\/id(\d+)/.exec(u.pathname);
  if (apple) { const d = await (await buka(ambil, 'https://itunes.apple.com/lookup?entity=podcast&id=' + apple[1])).json(), f = d.results?.find(x => x.feedUrl)?.feedUrl; if (!f || dalam) throw new Galat('podcast-kosong'); return kenali(ambil, f, 1); }
  const r = await buka(ambil, u.href), jenis = (r.headers.get('content-type') || '').toLowerCase();
  if (/^audio\/(?!x-mpegurl|mpegurl|x-scpls)|^application\/ogg/.test(jenis) || /octet-stream/.test(jenis) && /\.(mp3|m4a|aac|flac|ogg|opus|wav)$/i.test(u.pathname)) {
    r.body?.cancel().catch(() => {}); const nama = r.headers.get('icy-name') || decodeURIComponent(u.pathname.split('/').filter(Boolean).pop() || u.hostname).replace(/\.\w{2,4}$/, ''); return { jenis: 'audio', url: u.href, nama, artis: u.hostname.replace(/^www\./, '') };
  }
  if (/^(video|image)\//.test(jenis)) { r.body?.cancel().catch(() => {}); throw new Galat('tidak-dikenal'); }
  const x = await teks(r); if (/<rss[\s>]|<rdf:RDF[\s>]/i.test(x.slice(0, 5000))) return bacaPodcast(x, u.href);
  // halaman podcast biasanya menunjuk ke alamat RSS-nya
  const l = [...x.matchAll(/<link\s[^>]*>/gi)].map(m => m[0]).find(m => /application\/rss\+xml/i.test(m)), f = l && web(atribut(l, 'link', 'href'), u.href); if (f && !dalam) return kenali(ambil, f.href, 1);
  throw new Galat('tidak-dikenal');
}
module.exports = { kenali, infoYoutube, bacaPodcast, buka, Galat };
