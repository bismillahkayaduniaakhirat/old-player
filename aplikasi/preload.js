const { contextBridge, ipcRenderer, webUtils } = require('electron');
contextBridge.exposeInMainWorld('aplikasi', {
  mac: process.platform === 'darwin',
  ambil: () => ipcRenderer.invoke('ambil'),
  pilih: folder => ipcRenderer.invoke('pilih', !!folder),
  tambah: berkas => ipcRenderer.invoke('tambah', berkas.map(f => webUtils.getPathForFile(f))),
  hapus: ids => ipcRenderer.invoke('hapus', ids),
  atur: a => ipcRenderer.send('atur', a),
  kabar: k => ipcRenderer.send('kabar', k),
  keras: v => ipcRenderer.send('keras', v),
  kabarTerakhir: () => ipcRenderer.invoke('kabar-terakhir'),
  sentuh: v => ipcRenderer.send('sentuh', v),
  pilihan: a => ipcRenderer.send('pilihan', a),
  kendali: (nama, isi) => ipcRenderer.send('kendali', nama, isi),
  saatPerintah: f => ipcRenderer.on('perintah', (e, nama, isi) => f(nama, isi))
});
