const { app, BrowserWindow, ipcMain, dialog, shell, protocol, net, Menu, session } = require('electron');
const path = require('node:path'), { pathToFileURL } = require('node:url');
const { Pustaka, JENIS, GAMBAR } = require('./pustaka'), { Layar } = require('./layar'), { Bahasa, T } = require('./ui/bahasa');

if (!app.isPackaged && process.env.PUTARAN_DATA) { // untuk pengujian: data terpisah dan tanda yang jelas supaya tidak tertukar dengan aplikasi sungguhan
  app.setPath('userData', process.env.PUTARAN_DATA);
  app.on('web-contents-created', (e, w) => w.on('dom-ready', () => w.insertCSS('body::after{content:"Jendela uji otomatis, bukan aplikasimu";position:fixed;left:50%;bottom:4px;transform:translateX(-50%);z-index:99;background:#000;color:#fff;font:600 13px sans-serif;padding:4px 10px;border-radius:6px;pointer-events:none}')));
}
// kebijakan autoplay global: webPreferences.autoplayPolicy sering tidak menular ke iframe YouTube bersarang, jadi di sebagian sistem (mis. Windows dengan skor keterlibatan rendah) pemutarnya tidak mau autoplay. Switch ini berlaku untuk seluruh proses termasuk iframe.
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
protocol.registerSchemesAsPrivileged([{ scheme: 'putaran', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

let jendela, pustaka, layar, keluar = false;
const UI = path.join(__dirname, 'ui'), MAC = process.platform === 'darwin';
// pilihan pengguna, atau bahasa sistem kalau belum memilih
const bahasa = () => Bahasa.pakai(Bahasa.nama[pustaka.atur.bahasa] ? pustaka.atur.bahasa : Bahasa.tebak(app.getPreferredSystemLanguages()[0]));
const perintah = (nama, isi) => jendela && !jendela.isDestroyed() && jendela.webContents.send('perintah', nama, isi);

function buka() {
  const b = pustaka.atur.jendela || {};
  jendela = new BrowserWindow({
    width: b.width || 1240, height: b.height || 800, minWidth: 860, minHeight: 600, show: false, title: 'Putaran Lama', backgroundColor: '#ff6533',
    titleBarStyle: MAC ? 'hiddenInset' : 'default', trafficLightPosition: { x: 18, y: 19 },
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, autoplayPolicy: 'no-user-gesture-required' }
  });
  jendela.once('ready-to-show', () => jendela.show());
  // tautan di pemutar YouTube dan halaman ketentuan dibuka di browser biasa
  jendela.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  ['hide', 'minimize'].forEach(k => jendela.on(k, () => perintah('sembunyi', true))); ['show', 'restore'].forEach(k => jendela.on(k, () => perintah('sembunyi', false)));
  jendela.webContents.on('will-navigate', e => e.preventDefault());
  jendela.on('close', e => {
    pustaka.atur.jendela = (({ width, height }) => ({ width, height }))(jendela.getNormalBounds()); keluar ? pustaka.simpan() : pustaka.simpanNanti();
    if (MAC && !keluar) { e.preventDefault(); jendela.hide(); } // musik tetap jalan, seperti pemutar lain di Mac
  });
  jendela.on('closed', () => { jendela = null; if (!MAC && layar) { layar.tutup(); app.quit(); } });
  jendela.loadURL('putaran://app/ui/index.html');
}

function menu() {
  const p = (label, nama, accelerator) => ({ label: T(label), accelerator, click: () => { if (jendela) jendela.show(); perintah(nama); } });
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(MAC ? [{ label: 'Putaran Lama', submenu: [{ role: 'about', label: T('Tentang Putaran Lama') }, { type: 'separator' }, { role: 'hide', label: T('Sembunyikan') }, { role: 'hideOthers', label: T('Sembunyikan yang lain') }, { type: 'separator' }, { role: 'quit', label: T('Keluar') }] }] : []),
    { label: T('Berkas'), submenu: [p('Tambah lagu…', 'tambah-file', 'CmdOrCtrl+O'), p('Tambah folder…', 'tambah-folder', 'CmdOrCtrl+Shift+O'), p('Tambah dari URL…', 'tambah-url', 'CmdOrCtrl+U'), { type: 'separator' }, { role: 'close', label: T('Tutup jendela') }] },
    { label: T('Edit'), submenu: [{ role: 'undo', label: T('Urungkan') }, { role: 'redo', label: T('Ulangi') }, { type: 'separator' }, { role: 'cut', label: T('Potong') }, { role: 'copy', label: T('Salin') }, { role: 'paste', label: T('Tempel') }, { role: 'selectAll', label: T('Pilih semua') }] },
    { label: T('Putar'), submenu: [p('Putar atau jeda', 'main'), p('Lagu berikutnya', 'berikut', 'CmdOrCtrl+Right'), p('Lagu sebelumnya', 'sebelum', 'CmdOrCtrl+Left'), { type: 'separator' }, p('Cari lagu', 'cari', 'CmdOrCtrl+F'), p('Tampilkan atau tutup daftar', 'panel', 'CmdOrCtrl+L'), p('Buka atau tutup lemari', 'lemari', 'CmdOrCtrl+K'), { type: 'separator' }, { label: 'Standby', accelerator: 'CmdOrCtrl+Shift+S', click: () => layar.bukaStandby() }] },
    { label: T('Jendela'), role: 'windowMenu' },
    ...(app.isPackaged ? [] : [{ label: T('Pengembang'), submenu: [{ role: 'reload' }, { role: 'toggleDevTools' }] }])
  ]));
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (jendela) { jendela.show(); jendela.focus(); } });
  app.on('before-quit', () => { keluar = true; if (layar) layar.selesai = true; if (pustaka) try { pustaka.simpan(); } catch (e) { console.error(e); } });
  app.on('window-all-closed', () => { if (!MAC) app.quit(); });
  if (process.platform === 'win32') app.setAppUserModelId('id.putaranlama.app');
  app.whenReady().then(() => {
    session.defaultSession.setPermissionRequestHandler((w, izin, jawab) => jawab(izin === 'fullscreen')); // hanya layar penuh untuk video; tidak butuh kamera, mikrofon, atau lokasi
    pustaka = new Pustaka(app.getPath('userData'), (u, o) => net.fetch(u, o));
    // pemutar YouTube wajib mengenalkan aplikasinya lewat Referer; halaman aplikasi desktop tidak mengirimnya sendiri
    session.defaultSession.webRequest.onBeforeSendHeaders({ urls: ['https://www.youtube.com/embed/*', 'https://www.youtube-nocookie.com/embed/*'] }, (d, jawab) => jawab({ requestHeaders: { ...d.requestHeaders, Referer: 'https://id.putaranlama.app/' } }));
    protocol.handle('putaran', r => {
      const u = new URL(r.url), bagian = decodeURIComponent(u.pathname).split('/').filter(Boolean);
      // pemutar YouTube tinggal di asal terpisah, jadi skrip dari luar tidak bisa menyentuh aplikasi
      if (u.host === 'yt') return /^yt\.(html|js|css)$/.test(bagian[0] || '') ? net.fetch(pathToFileURL(path.join(UI, bagian[0])).href) : new Response(null, { status: 404 });
      if (u.host !== 'app') return new Response(null, { status: 404 });
      if (bagian[0] === 'lagu') return pustaka.layani(bagian[1], r);
      const f = path.join(__dirname, ...bagian);
      if (bagian[0] !== 'ui' || !f.startsWith(UI + path.sep)) return new Response(null, { status: 404 });
      return net.fetch(pathToFileURL(f).href);
    });
    const kemajuan = (a, b) => perintah('kemajuan', [a, b]);
    const hasil = r => ({ ...r, lagu: pustaka.daftar(), album: pustaka.daftarAlbum() });
    ipcMain.handle('ambil', () => ({ lagu: pustaka.daftar(), album: pustaka.daftarAlbum(), atur: pustaka.atur, bahasa: bahasa() }));
    ipcMain.handle('pilih', async (e, folder, ke) => {
      const o = await dialog.showOpenDialog(jendela, folder ? { title: T('Pilih folder musik'), buttonLabel: T('Tambahkan'), properties: ['openDirectory', 'multiSelections'] }
        : { title: T('Pilih lagu'), buttonLabel: T('Tambahkan'), properties: ['openFile', 'multiSelections'], filters: [{ name: T('Musik'), extensions: Object.keys(JENIS).map(x => x.slice(1)) }] });
      return o.canceled ? null : hasil(await pustaka.tambah(o.filePaths, kemajuan, ke));
    });
    ipcMain.handle('tambah', async (e, jalur, ke) => hasil(await pustaka.tambah(jalur.filter(j => typeof j === 'string' && j), kemajuan, ke)));
    ipcMain.handle('tautan', async (e, teks) => { try { return hasil(await pustaka.tambahTautan(String(teks).slice(0, 4000))); } catch (x) { if (!x.kode) console.error(x); return { galat: x.kode || 'lain' }; } });
    ipcMain.handle('perbarui', async (e, id) => { try { const r = await pustaka.perbarui(id); return r && hasil(r); } catch (x) { return { galat: x.kode || 'lain' }; } });
    const segarkan = () => pustaka.segarkanYoutube().then(u => u && perintah('segar', hasil({}))).catch(e => console.error(e));
    segarkan(); setInterval(segarkan, 6 * 3600e3);
    ipcMain.handle('hapus', (e, ids) => { pustaka.hapus(ids); });
    ipcMain.handle('sampul', (e, id) => pustaka.sampul(id));
    ipcMain.handle('album-ubah', (e, id, u) => { pustaka.ubahAlbum(id, u || {}); return hasil({}); });
    ipcMain.handle('album-hapus', (e, id) => { pustaka.hapusAlbum(id); return hasil({}); });
    ipcMain.handle('album-sampul', async (e, id) => {
      const o = await dialog.showOpenDialog(jendela, { title: T('Pilih gambar cover'), buttonLabel: T('Pasang'), properties: ['openFile'], filters: [{ name: T('Gambar'), extensions: GAMBAR.map(x => x.slice(1)) }] });
      if (o.canceled) return null; await pustaka.pasangSampul(id, o.filePaths[0]); return hasil({});
    });
    ipcMain.on('atur', (e, a) => { pustaka.atur = { ...pustaka.atur, ...a }; pustaka.simpanNanti(); });
    layar = new Layar({ atur: () => pustaka.atur, perintah, bahasa });
    const utama = e => jendela && e.sender === jendela.webContents;
    ipcMain.on('kabar', (e, k) => { if (utama(e)) layar.kabar(k); });
    ipcMain.on('keras', (e, v) => { if (utama(e)) layar.keras(v); });
    ipcMain.handle('kabar-terakhir', () => layar.kabarTerakhir);
    ipcMain.on('sentuh', (e, v) => layar.sentuh(e.sender, !!v));
    ipcMain.on('pilihan', (e, a) => { if (!utama(e)) return; pustaka.atur = { ...pustaka.atur, kapsul: !!a.kapsul, standby: Math.max(0, +a.standby || 0), bahasa: Bahasa.nama[a.bahasa] ? a.bahasa : 'auto' }; pustaka.simpanNanti(); layar.aturKapsul(); const lama = Bahasa.kini; if (bahasa() !== lama) { menu(); perintah('bahasa', Bahasa.kini); layar.gantiBahasa(Bahasa.kini); } });
    ipcMain.on('kendali', (e, nama, isi) => {
      if (['main', 'berikut', 'sebelum', 'loncat', 'volume'].includes(nama)) perintah(nama, isi);
      else if (nama === 'buka') { if (jendela) { jendela.show(); app.focus({ steal: true }); } else buka(); }
      else if (nama === 'standby') layar.bukaStandby(); else if (nama === 'standby-siap') layar.standbySiap(e.sender); else if (nama === 'tutup-standby') layar.tutupStandby();
    });
    bahasa(); menu(); buka();
    app.on('activate', () => { if (jendela) jendela.show(); else buka(); });
  });
}
