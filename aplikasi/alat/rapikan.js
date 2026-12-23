// Dijalankan electron-builder sebelum penandatanganan: membuang keterangan izin bawaan Electron yang tidak dipakai aplikasi ini.
const { execFileSync } = require('node:child_process'), path = require('node:path');
exports.default = async c => {
  if (c.electronPlatformName !== 'darwin') return;
  const p = path.join(c.appOutDir, `${c.packager.appInfo.productFilename}.app`, 'Contents/Info.plist');
  for (const k of ['NSCameraUsageDescription', 'NSMicrophoneUsageDescription', 'NSAudioCaptureUsageDescription', 'NSBluetoothAlwaysUsageDescription', 'NSBluetoothPeripheralUsageDescription']) try { execFileSync('/usr/bin/plutil', ['-remove', k, p], { stdio: 'ignore' }); } catch (e) {}
};
