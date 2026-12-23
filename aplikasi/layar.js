// Jendela tambahan: kapsul di tengah atas layar dan standby layar penuh.
const { app, BrowserWindow, screen, powerMonitor, powerSaveBlocker } = require('electron');
const path = require('node:path'), { execFile } = require('node:child_process');
const MAC = process.platform === 'darwin', L_KAPSUL = 420, T_KAPSUL = 230;

class Layar {
  // o: {atur(): pengaturan, perintah(nama, isi): kirim ke jendela utama}
  constructor(o) {
    Object.assign(this, o); this.kabarTerakhir = null; this.kapsul = null; this.standby = null; this.takik = {}; this.pemblokir = null;
    this.bacaTakik(); const ulang = () => { this.bacaTakik(); this.letakkan(); };
    screen.on('display-added', ulang); screen.on('display-removed', ulang); screen.on('display-metrics-changed', () => { clearTimeout(this.tunda); this.tunda = setTimeout(ulang, 400); });
    setInterval(() => this.periksaDiam(), 5000);
    powerMonitor.on('lock-screen', () => this.tutupStandby()); powerMonitor.on('suspend', () => this.tutupStandby());
    powerMonitor.on('on-battery', () => this.aturDaya()); powerMonitor.on('on-ac', () => this.aturDaya());
  }
  buat(berkas, opsi) {
    const w = new BrowserWindow({ show: false, frame: false, resizable: false, movable: false, minimizable: false, maximizable: false, fullscreenable: false, skipTaskbar: true, hasShadow: false, enableLargerThanScreen: true, ...(MAC ? { type: 'panel' } : {}),
      webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false }, ...opsi });
    w.setAlwaysOnTop(true, 'screen-saver'); if (MAC) w.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true, skipTransformProcessType: true });
    w.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); w.webContents.on('will-navigate', e => e.preventDefault());
    w.loadURL(`putaran://app/ui/${berkas}?b=${this.bahasa()}`); return w;
  }
  kirim(w, nama, isi) { if (w && !w.isDestroyed()) w.webContents.send('perintah', nama, isi); }

  // ---------- kapsul ----------
  // Lebar notch hanya diketahui AppKit, jadi ditanyakan lewat osascript. Tanpa notch hasilnya 0.
  bacaTakik() {
    if (!MAC) return;
    const js = 'ObjC.import("AppKit"); JSON.stringify($.NSScreen.screens.js.map(s=>({id:s.deviceDescription.objectForKey("NSScreenNumber").js,t:s.safeAreaInsets.top,w:s.safeAreaInsets.top?s.frame.size.width-s.auxiliaryTopLeftArea.size.width-s.auxiliaryTopRightArea.size.width:0})))';
    execFile('/usr/bin/osascript', ['-l', 'JavaScript', '-e', js], { timeout: 5000 }, (e, o) => { if (e) return; try { this.takik = Object.fromEntries(JSON.parse(o).map(x => [x.id, x])); this.letakkan(); } catch (x) {} });
  }
  letakkan() {
    const w = this.kapsul; if (!w || w.isDestroyed()) return; const d = screen.getPrimaryDisplay(), t = this.takik[d.id], ada = t && t.t > 0 && t.w > 0, menu = d.workArea.y - d.bounds.y;
    w.setBounds({ x: Math.round(d.bounds.x + (d.bounds.width - L_KAPSUL) / 2), y: d.bounds.y, width: L_KAPSUL, height: T_KAPSUL });
    this.kirim(w, 'bentuk', { takik: ada ? Math.round(t.w) : 0, tinggi: ada ? Math.round(t.t) : Math.max(28, MAC ? menu : 0) });
  }
  aturKapsul() {
    if (this.selesai) return; // sedang keluar: kapsul yang dibuat lagi akan membatalkan penutupan aplikasi
    const perlu = this.atur().kapsul !== false && !!this.kabarTerakhir?.lagu && !this.standby;
    if (perlu && !this.kapsul) {
      const w = this.kapsul = this.buat('kapsul.html', { width: L_KAPSUL, height: T_KAPSUL, transparent: true, backgroundColor: '#00000000', focusable: false });
      w.setIgnoreMouseEvents(true, { forward: true });
      w.webContents.once('did-finish-load', () => { this.letakkan(); if (!w.isDestroyed()) { w.showInactive(); this.letakkan(); } }); w.on('closed', () => { if (this.kapsul === w) this.kapsul = null; });
    } else if (!perlu && this.kapsul) { const w = this.kapsul; this.kapsul = null; w.destroy(); }
  }
  sentuh(pengirim, v) { const w = this.kapsul; if (w && !w.isDestroyed() && w.webContents === pengirim) v ? w.setIgnoreMouseEvents(false) : w.setIgnoreMouseEvents(true, { forward: true }); }

  // ---------- standby ----------
  periksaDiam() {
    const m = this.atur().standby ?? 5; if (this.standby || !m || !this.kabarTerakhir?.main || this.kabarTerakhir.video) return; // hanya saat lagu main, supaya tidak menutupi film
    if (powerMonitor.getSystemIdleTime() >= m * 60 && powerMonitor.getSystemIdleState(60) !== 'locked') this.bukaStandby();
  }
  bukaStandby() {
    if (this.standby || this.selesai) return; const d = screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
    const w = this.standby = this.buat('standby.html', { ...d.bounds, backgroundColor: '#000000' });
    w.on('closed', () => { if (this.standby === w) this.tutupStandby(); }); w.webContents.on('render-process-gone', () => this.tutupStandby());
    this.aturKapsul(); this.aturDaya(); this.darurat = setTimeout(() => { if (this.standby === w && !w.isVisible()) this.tutupStandby(); }, 45000);
  }
  standbySiap(pengirim) { const w = this.standby; if (!w || w.webContents !== pengirim || w.isVisible()) return; clearTimeout(this.darurat); w.show(); w.setBounds(screen.getDisplayMatching(w.getBounds()).bounds); w.focus(); this.perintah('istirahat', true); this.aturDaya(); }
  tutupStandby() { const w = this.standby; clearTimeout(this.darurat); if (!w) return; this.standby = null; if (!w.isDestroyed()) w.destroy(); this.perintah('istirahat', false); this.aturDaya(); this.aturKapsul(); }
  // layar dijaga tetap menyala hanya saat standby dan laptop dicas
  aturDaya() {
    const bat = powerMonitor.isOnBatteryPower(); this.kirim(this.standby, 'baterai', bat); const jaga = !!this.standby && !bat;
    if (jaga && this.pemblokir === null) this.pemblokir = powerSaveBlocker.start('prevent-display-sleep'); else if (!jaga && this.pemblokir !== null) { powerSaveBlocker.stop(this.pemblokir); this.pemblokir = null; }
  }

  // ---------- kabar dari pemutar ----------
  kabar(k) { this.kabarTerakhir = k; this.aturKapsul(); this.kirim(this.kapsul, 'kabar', k); this.kirim(this.standby, 'kabar', k); }
  keras(v) { this.kirim(this.kapsul, 'keras', v); this.kirim(this.standby, 'keras', v); }
  gantiBahasa(k) { this.kirim(this.kapsul, 'bahasa', k); }
  tutup() { this.tutupStandby(); if (this.kapsul) { const w = this.kapsul; this.kapsul = null; w.destroy(); } }
}
module.exports = { Layar };
