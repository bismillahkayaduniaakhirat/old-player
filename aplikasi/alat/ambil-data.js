// Mengambil bagian data dari media.js supaya kapsul tidak perlu memuat Three.js.
const fs = require('node:fs'), path = require('node:path'), ui = path.join(__dirname, '../ui'), s = fs.readFileSync(path.join(ui, 'media.js'), 'utf8'), i = s.indexOf('const MEDIA = [');
if (i < 0) throw new Error('Data MEDIA tidak ditemukan di media.js');
fs.writeFileSync(path.join(ui, 'media-data.js'), '// Dibuat otomatis oleh "npm run sinkron". Jangan diedit.\n' + s.slice(i));
