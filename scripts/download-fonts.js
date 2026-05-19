// scripts/download-fonts.js
// Télécharge automatiquement Poppins et Roboto depuis GitHub Google Fonts
// Usage: node scripts/download-fonts.js

const https = require('https');
const fs = require('fs');
const path = require('path');

const FONTS_DIR = path.join(__dirname, '..', 'assets', 'fonts');

const FONTS = [
  { url: 'https://github.com/google/fonts/raw/main/ofl/poppins/Poppins-Regular.ttf',  filename: 'Poppins-Regular.ttf'  },
  { url: 'https://github.com/google/fonts/raw/main/ofl/poppins/Poppins-SemiBold.ttf', filename: 'Poppins-SemiBold.ttf' },
  { url: 'https://github.com/google/fonts/raw/main/ofl/poppins/Poppins-Bold.ttf',     filename: 'Poppins-Bold.ttf'     },
  { url: 'https://github.com/google/fonts/raw/main/apache/roboto/Roboto-Regular.ttf', filename: 'Roboto-Regular.ttf'   },
  { url: 'https://github.com/google/fonts/raw/main/apache/roboto/Roboto-Medium.ttf',  filename: 'Roboto-Medium.ttf'    },
  { url: 'https://github.com/google/fonts/raw/main/apache/roboto/Roboto-Bold.ttf',    filename: 'Roboto-Bold.ttf'      },
];

if (!fs.existsSync(FONTS_DIR)) fs.mkdirSync(FONTS_DIR, { recursive: true });

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https.get(url, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        file.close();
        fs.unlinkSync(dest);
        return download(res.headers.location, dest).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        file.close();
        fs.unlinkSync(dest);
        return reject(new Error(`HTTP ${res.statusCode}`));
      }
      res.pipe(file);
      file.on('finish', () => { file.close(); resolve(); });
    }).on('error', (err) => {
      if (fs.existsSync(dest)) fs.unlinkSync(dest);
      reject(err);
    });
  });
}

async function main() {
  console.log('\n📥 Téléchargement des fonts NTOTO NKULU...\n');
  let ok = 0, erreurs = 0;
  for (const font of FONTS) {
    const dest = path.join(FONTS_DIR, font.filename);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 10000) {
      console.log(`  ✅  ${font.filename} (déjà présente)`);
      ok++;
      continue;
    }
    process.stdout.write(`  ⬇️   ${font.filename}...`);
    try {
      await download(font.url, dest);
      console.log(' ✅');
      ok++;
    } catch (e) {
      console.log(` ❌  ${e.message}`);
      erreurs++;
    }
  }
  console.log(`\n${ok}/${FONTS.length} fonts téléchargées.`);
  if (erreurs > 0) {
    console.log('\n⚠️  Téléchargement manuel si erreur :');
    console.log('   https://fonts.google.com/specimen/Poppins');
    console.log('   https://fonts.google.com/specimen/Roboto');
    console.log('   → Placer les .ttf dans assets/fonts/\n');
  } else {
    console.log('\n🎉 Prêt ! Lancez : npx expo start\n');
  }
}

main();
