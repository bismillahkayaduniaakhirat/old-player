// Bahasa untuk web dan aplikasi. Teks Indonesia di kode menjadi kuncinya; bahasa lain cukup ditambah di "kamus".
// Nilai berupa [satu, banyak] dipilih menurut isi.n.
const Bahasa = {
  kini: 'id', nama: { id: 'Indonesia', en: 'English' }, lokal: { id: 'id-ID', en: 'en-GB' }, asal: typeof WeakMap === 'undefined' ? null : new WeakMap(),
  tebak: k => /^(id|in|ms|jv|su)\b/i.test(k || '') ? 'id' : 'en',
  pakai(k) { this.kini = this.nama[k] ? k : 'en'; return this.kini; },
  // menerjemahkan teks tetap di halaman; aslinya diingat supaya bisa berganti bolak-balik
  halaman(akar = document.body) {
    document.documentElement.lang = this.kini;
    const w = document.createTreeWalker(akar, 5); let o;
    const isi = (kunci, teks, tulis) => { const s = teks.trim(); let a = this.asal.get(kunci.o) || {}; if (!(kunci.n in a)) { if (!s || !this.dikenal(s)) return; a[kunci.n] = teks; this.asal.set(kunci.o, a); } const b = a[kunci.n], t = b.trim(); tulis(b.replace(t, () => T(t))); };
    while ((o = w.nextNode())) {
      if (o.nodeType === 3) { if (!/SCRIPT|STYLE/.test(o.parentNode.tagName)) isi({ o, n: 'teks' }, o.data, v => { o.data = v; }); }
      else ['aria-label', 'title', 'placeholder'].forEach(n => { if (o.hasAttribute(n)) isi({ o, n }, o.getAttribute(n), v => o.setAttribute(n, v)); });
    }
  },
  dikenal(s) { return s in this.kamus.en; },
  kamus: { en: {
    // media
    'Gramofon': 'Gramophone', 'Pita reel': 'Reel-to-reel', 'Piringan hitam': 'Vinyl record', 'Kaset pita': 'Cassette tape', 'Kaset VHS': 'VHS tape', 'Disket 3,5"': '3.5" floppy', 'Lambat': 'Slow', '1,5×': '1.5×', '1,25×': '1.25×', '9,5': '9.5', '4,75': '4.75',
    'Sisi A': 'Side A', '78 putaran': '78 rpm', 'Cakram audio digital': 'Compact disc audio', 'Simpan di tempat sejuk dan kering': 'Store in a cool, dry place', 'Kerapatan tinggi': 'High density', 'Durasi {t}': 'Length {t}',
    'Belum ada lagu': 'No song yet', 'Artis tidak diketahui': 'Unknown artist', 'Lagu contoh': 'Sample song',
    // pemutar
    'Pemutar': 'Player', 'Putar': 'Play', 'Jeda': 'Pause', 'Lagu sebelumnya': 'Previous song', 'Lagu berikutnya': 'Next song', 'Posisi lagu': 'Song position', 'Volume': 'Volume', 'Warna': 'Colour', 'Warna {n}': 'Colour {n}', 'Pilih media': 'Choose a medium',
    'Bongkar': 'Open up', 'Rakit': 'Close up', 'Balik': 'Flip', 'Laju {l}': 'Speed {l}', 'Laju putaran': 'Playback speed', 'Laju putaran {l}': 'Playback speed {l}',
    'Media 3D. Geser untuk memutar, ketuk untuk memainkan.': '3D medium. Drag to turn it, tap to play.',
    // aplikasi
    'Atur': 'Settings', 'Standby': 'Standby', 'Daftar lagu': 'Song list', 'Kapsul di atas layar': 'Capsule at the top of the screen', 'Pemutar kecil yang selalu terlihat. Sentuh untuk melebarkan.': 'A small player that stays in view. Point at it to expand.',
    'Standby otomatis': 'Automatic standby', 'Muncul saat lagu main dan laptop didiamkan.': 'Appears when music is playing and the laptop is idle.', 'Mati': 'Off', '2 menit': '2 minutes', '5 menit': '5 minutes', '10 menit': '10 minutes', '20 menit': '20 minutes', 'Bahasa': 'Language', 'Ikuti sistem': 'Same as system',
    'Antrean': 'Queue', 'Semua lagu': 'All songs', 'Cari judul, artis, atau album': 'Search title, artist or album', 'Cari lagu': 'Find a song', 'Kosongkan': 'Clear', 'Tambah lagu': 'Add songs', 'Tambah folder': 'Add folder', 'Acak': 'Shuffle',
    'Lagu sebelumnya, tahan untuk mundur cepat': 'Previous song, hold to rewind', 'Sebelumnya (tahan: mundur cepat)': 'Previous (hold: rewind)', 'Lagu berikutnya, tahan untuk maju cepat': 'Next song, hold to fast-forward', 'Berikutnya (tahan: maju cepat)': 'Next (hold: fast-forward)',
    'Karakter suara media: desis, kresek, dan goyangan pita': 'The sound of the medium: hiss, crackle and tape wobble', 'Efek': 'Effects', 'Lepaskan untuk menambahkan lagu': 'Drop to add songs', 'Tambahkan lagu untuk mulai memutar': 'Add songs to start playing',
    'Hapus dari antrean': 'Remove from queue', 'Putar setelah lagu ini': 'Play after this song', 'Diputar setelah lagu ini': 'Playing after this song', 'Masuk antrean': 'Added to the queue', 'Hapus dari daftar': 'Remove from list', 'Dihapus dari daftar. File aslinya tetap ada.': 'Removed from the list. The original file is untouched.', 'Geser untuk mengurutkan': 'Drag to reorder',
    '{n} lagu': ['{n} song', '{n} songs'], '{n} menit': ['{n} minute', '{n} minutes'], '{j} jam {m} menit': '{j} h {m} min',
    'Rak masih kosong': 'The shelf is empty', 'Pilih file atau folder musik di bawah, atau seret langsung ke jendela ini.': 'Choose music files or a folder below, or drag them into this window.', 'Antrean kosong': 'The queue is empty', 'Buka Semua lagu, lalu klik lagu yang ingin diputar.': 'Open All songs, then click the one you want to play.', 'Tidak ketemu': 'Nothing found', 'Coba kata lain dari judul, artis, atau album.': 'Try another word from the title, artist or album.',
    'Tidak ada file musik di sana.': 'There are no music files there.', '{n} lagu ditambahkan': ['{n} song added', '{n} songs added'], 'Lagu itu sudah ada di daftar': 'Those songs are already in the list', 'Lagu gagal ditambahkan. Coba lagi.': 'The songs could not be added. Try again.', '"{judul}" tidak bisa diputar. File mungkin dipindah atau rusak.': '"{judul}" can’t be played. The file may have been moved or damaged.', 'Membaca lagu {a} dari {b}': 'Reading song {a} of {b}',
    'Bunyikan': 'Unmute', 'Bisukan': 'Mute', 'Ulangi: mati': 'Repeat: off', 'Ulangi semua': 'Repeat all', 'Ulangi satu lagu': 'Repeat one song', 'Karakter suara media menyala': 'Medium sound is on', 'Suara asli tanpa efek': 'Original sound, no effects',
    'Pemutar mini': 'Mini player', 'Buka Putaran Lama': 'Open Putaran Lama', 'Berikutnya: {judul}': 'Next: {judul}', 'Klik di mana saja atau tekan Esc untuk kembali': 'Click anywhere or press Esc to go back',
    'Lemari': 'Cabinet', 'Lemari masih kosong': 'The cabinet is empty', 'Tambahkan folder musik, satu folder jadi satu album.': 'Add a music folder: one folder becomes one album.', 'Album': 'Albums', 'Semua album': 'All albums', 'Nama album': 'Album name', 'Artis': 'Artist', 'Ganti cover': 'Change cover', 'Hapus album': 'Delete album', 'Yakin hapus?': 'Really delete?', 'Buka isi album': 'Open album contents', 'Keluarkan dari album': 'Remove from album', '{n} album': ['{n} album', '{n} albums'],
    '{n} album. Klik satu untuk memutarnya.': ['{n} album. Click it to play.', '{n} albums. Click one to play it.'], 'Lemari masih kosong. Tambahkan folder musik, satu folder jadi satu album.': 'The cabinet is empty. Add a music folder: one folder becomes one album.', 'Album ini belum ada isinya.': 'This album has no songs yet.', 'Album ini kosong': 'This album is empty', 'Klik Tambah lagu untuk mengisinya.': 'Click Add songs to fill it.',
    'Dikeluarkan dari album. Lagunya tetap ada di Semua lagu.': 'Removed from the album. The song is still in All songs.', 'Album dihapus dari lemari. File aslinya tetap ada.': 'Album removed from the cabinet. The original files are still there.', 'Pilih gambar cover': 'Choose a cover image', 'Pasang': 'Use', 'Gambar': 'Images', 'Buka atau tutup lemari': 'Open or close the cabinet',
    // menu aplikasi
    'Tentang Putaran Lama': 'About Putaran Lama', 'Sembunyikan': 'Hide', 'Sembunyikan yang lain': 'Hide others', 'Keluar': 'Quit', 'Berkas': 'File', 'Tambah lagu…': 'Add songs…', 'Tambah folder…': 'Add folder…', 'Tutup jendela': 'Close window', 'Edit': 'Edit', 'Urungkan': 'Undo', 'Ulangi': 'Redo', 'Potong': 'Cut', 'Salin': 'Copy', 'Tempel': 'Paste', 'Pilih semua': 'Select all',
    'Putar atau jeda': 'Play or pause', 'Tampilkan atau tutup daftar': 'Show or hide the list', 'Jendela': 'Window', 'Pengembang': 'Developer', 'Pilih folder musik': 'Choose a music folder', 'Tambahkan': 'Add', 'Pilih lagu': 'Choose songs', 'Musik': 'Music'
  } }
};
function T(s, isi) {
  let t = Bahasa.kini === 'id' ? s : Bahasa.kamus[Bahasa.kini]?.[s] ?? s; if (Array.isArray(t)) t = t[isi?.n === 1 ? 0 : 1];
  return isi ? t.replace(/\{(\w+)\}/g, (_, k) => typeof isi[k] === 'number' ? isi[k].toLocaleString(Bahasa.lokal[Bahasa.kini]) : isi[k] ?? '') : t;
}
if (typeof module !== 'undefined') module.exports = { Bahasa, T };
