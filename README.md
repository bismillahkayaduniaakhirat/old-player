# Putaran Lama

A desktop music player for Mac and Windows. Your own music files play on 3D retro media that really spin: gramophone, reel-to-reel, vinyl, cassette, VHS, floppy, CD and MiniDisc.

- **Add from URL:** paste a podcast link, a YouTube video, or a direct audio link. Podcasts spin on the old media; YouTube plays on an old TV with the official player.
- **Album cabinet:** each music folder becomes an album in a wooden cabinet. The medium comes out of its case when you play it.
- **Standby:** a full-screen clock, the current song and the spinning medium.
- **Capsule:** playback controls at the top of the screen, around the notch on Macs that have one.
- **Queue and volume**, in English and Indonesian.

## Download

- [Mac](https://github.com/bismillahkayaduniaakhirat/old-player/releases/latest/download/Putaran-Lama-Mac.dmg): macOS 13 or later, Apple Silicon and Intel
- [Windows](https://github.com/bismillahkayaduniaakhirat/old-player/releases/latest/download/Putaran-Lama-Windows.exe): 64-bit

The app is not signed with a paid developer certificate yet, so your computer shows a warning the first time.

- **Mac:** drag the app to Applications and open it. When macOS blocks it, go to System Settings, Privacy & Security, and choose Open Anyway.
- **Windows:** choose More info, then Run anyway.

What changed in each version: [CHANGELOG.md](CHANGELOG.md) · [Privacy](PRIVACY.md)

## Run from source

Needs Node.js 20 or later.

```bash
cd aplikasi
npm install
npm run sinkron
npm start
```

`npm run sinkron` copies the shared 3D files from the main folder into `aplikasi/ui`. The other files in the main folder are the landing page.

---

## Bahasa Indonesia

Pemutar musik untuk Mac dan Windows. File lagumu sendiri diputar di delapan media lawas 3D yang benar-benar berputar, lengkap dengan lemari album, podcast dan video YouTube dari URL, mode standby layar penuh dan kapsul kendali di atas layar.

Aplikasinya belum memakai sertifikat pengembang berbayar, jadi komputermu akan menampilkan peringatan saat pertama dibuka.

- **Mac:** seret aplikasi ke Applications lalu buka. Kalau diblokir, buka System Settings, Privacy & Security, lalu pilih Open Anyway.
- **Windows:** pilih More info, lalu Run anyway.
