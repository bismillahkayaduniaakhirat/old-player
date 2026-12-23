const { contextBridge, ipcRenderer, webUtils } = require('electron');
contextBridge.exposeInMainWorld('aplikasi', {
  mac: process.platform === 'darwin',
  ambil: () => ipcRenderer.invoke('ambil'),
  pilih: (folder, ke) => ipcRenderer.invoke('pilih', !!folder, ke),
  tambah: (berkas, ke) => ipcRenderer.invoke('tambah', berkas.map(f => webUtils.getPathForFile(f)), ke),
  tautan: teks => ipcRenderer.invoke('tautan', teks),
  perbarui: id => ipcRenderer.invoke('perbarui', id),
  sampul: id => ipcRenderer.invoke('sampul', id),
  ubahAlbum: (id, u) => ipcRenderer.invoke('album-ubah', id, u),
  hapusAlbum: id => ipcRenderer.invoke('album-hapus', id),
  pilihSampul: id => ipcRenderer.invoke('album-sampul', id),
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
