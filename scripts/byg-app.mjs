// Bygger Android-appen: android/build/Maskinatlas.apk med hele sitet indbygget, så den virker uden internet.
//
//   npm run app                    testudgave, signeret med pc'ens debug-nøgle
//   npm run app -- --udgivelse     udgivelsen, signeret med Maskinatlas' egen nøgle (se android/README.md)
//
// Kræver Android SDK'et (ANDROID_HOME med build-tools/35.0.0 og platforms/android-35) og en JDK (javac, jar,
// keytool). Der bruges ikke Gradle: aapt2, javac, d8, zipalign og apksigner fra SDK'et er nok til én Java-fil.
import { execFileSync, execSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const udgivelse = process.argv.includes('--udgivelse');
const rod = path.resolve(import.meta.dirname, '..');
const android = path.join(rod, 'android');
const byg = path.join(android, 'build');

const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
if (!sdk) throw new Error('ANDROID_HOME er ikke sat. Den skal pege på Android SDK’et, fx D:\\Android\\Sdk.');
const exe = process.platform === 'win32' ? '.exe' : '';
const vaerktoej = path.join(sdk, 'build-tools', '35.0.0');
const androidJar = path.join(sdk, 'platforms', 'android-35', 'android.jar');
for (const f of [vaerktoej, androidJar]) if (!fs.existsSync(f)) throw new Error(`Mangler ${f} i Android SDK’et.`);
const MIN_SDK = 26; // Android 8
// Android 15. Google Play kræver Android 16 (36) af nye apps fra 31. august 2026, så den skal hæves før Play.
const MAAL_SDK = 35;

// Afsnit, der ikke er med i appen. De åbner på maskinatlas.dk i browseren (se MainActivity.java). Navnene på begge
// sprog står i AFSNIT i src/i18n/sprog.ts.
const UDENFOR = [
  'blog', 'skills', 'om', 'kontakt', 'vaerkstedet', 'app',
  'en/blog', 'en/ai', 'en/about', 'en/contact', 'en/workshop', 'en/app',
  // Cloudflares og søgemaskinernes filer
  '_headers', '_redirects', 'robots.txt', 'sitemap.xml',
];

const koer = (fil, args, ekstra = {}) => execFileSync(fil, args, { stdio: 'inherit', cwd: rod, ...ekstra });
const trin = (tekst) => console.log(`\n== ${tekst}`);

// Versionen er minutter siden 1/1 2026, så den altid stiger. Navnet står også på siden Om appen.
const nu = new Date();
const versionKode = Math.floor((nu.getTime() - Date.UTC(2026, 0, 1)) / 60000);
const commit = execSync('git rev-parse --short HEAD', { cwd: rod }).toString().trim();
const versionNavn = `${nu.getFullYear()}.${nu.getMonth() + 1}.${nu.getDate()}-${commit}`;

// 1. Sitet i app-udgaven (uden statistik og token-tæller, med appens egne sider), til dist-app/
trin('Bygger sitet til appen');
const env = { ...process.env, MASKINATLAS_APP: '1', MASKINATLAS_VERSION: versionNavn };
execSync('npm run tjek', { stdio: 'inherit', cwd: rod, env });
execSync('npx astro build', { stdio: 'inherit', cwd: rod, env });

// 2. Sitet ind i appens assets, uden de afsnit, der ikke er med, og med et søgeindeks over resten
trin('Lægger sitet i appen');
fs.rmSync(byg, { recursive: true, force: true });
const site = path.join(byg, 'assets', 'site');
const distApp = path.join(rod, 'dist-app');
fs.cpSync(distApp, site, {
  recursive: true,
  filter: (kilde) => {
    const rel = path.relative(distApp, kilde).split(path.sep).join('/');
    return !UDENFOR.some((u) => rel === u || rel.startsWith(`${u}/`));
  },
});
execSync(`npx pagefind --site "${site}"`, { stdio: 'inherit', cwd: rod });

// 3. Ressourcer (ikon, navn, tema) og manifest
trin('Bygger appen');
const aapt2 = path.join(vaerktoej, `aapt2${exe}`);
const gen = path.join(byg, 'gen');
koer(aapt2, ['compile', '--dir', path.join(android, 'res'), '-o', path.join(byg, 'res.zip')]);
koer(aapt2, [
  'link', '-o', path.join(byg, 'base.apk'),
  '--manifest', path.join(android, 'AndroidManifest.xml'),
  '-I', androidJar,
  '--min-sdk-version', String(MIN_SDK), '--target-sdk-version', String(MAAL_SDK),
  '--version-code', String(versionKode), '--version-name', versionNavn,
  '--java', gen,
  ...(udgivelse ? [] : ['--debug-mode']),
  path.join(byg, 'res.zip'),
]);

// 4. Java-koden til classes.dex
const klasser = path.join(byg, 'klasser');
const dex = path.join(byg, 'dex');
fs.mkdirSync(klasser, { recursive: true });
fs.mkdirSync(dex, { recursive: true });
const filer = (mappe, endelse) => fs.readdirSync(mappe, { recursive: true }).filter((f) => f.endsWith(endelse)).map((f) => path.join(mappe, f));
koer('javac', [
  '-source', '8', '-target', '8', '-Xlint:-options', '-encoding', 'UTF-8',
  '-bootclasspath', androidJar, '-d', klasser,
  ...filer(path.join(android, 'java'), '.java'), ...filer(gen, '.java'),
]);
koer('java', [
  '-cp', path.join(vaerktoej, 'lib', 'd8.jar'), 'com.android.tools.r8.D8',
  udgivelse ? '--release' : '--debug', '--min-api', String(MIN_SDK), '--lib', androidJar, '--output', dex,
  ...filer(klasser, '.class'),
]);

// 5. classes.dex og sitet ind i pakken. jar lægger dem til uden at røre resources.arsc, som skal stå ukomprimeret.
const usigneret = path.join(byg, 'usigneret.apk');
fs.copyFileSync(path.join(byg, 'base.apk'), usigneret);
koer('jar', ['--update', '--no-manifest', '--file', usigneret, '-C', dex, 'classes.dex', '-C', byg, 'assets']);
const justeret = path.join(byg, 'justeret.apk');
koer(path.join(vaerktoej, `zipalign${exe}`), ['-f', '-p', '4', usigneret, justeret]);

// 6. Signering. Testudgaven bruger pc'ens debug-nøgle (laves, hvis den mangler). Udgivelsen bruger Maskinatlas' egen
// nøgle, som aldrig må ligge i repoet: mappen maskinatlas-signering ved siden af repoet (eller MASKINATLAS_SIGNERING)
// med maskinatlas.keystore og kode.txt. Alle versioner skal signeres med samme nøgle, ellers kan telefonerne ikke
// opdatere appen, så en ny nøgle laves kun med --ny-noegle, og koden skrives direkte i filen uden at blive vist.
trin('Signerer');
let noegle;
if (udgivelse) {
  const mappe = process.env.MASKINATLAS_SIGNERING || path.resolve(rod, '..', 'maskinatlas-signering');
  const ks = path.join(mappe, 'maskinatlas.keystore');
  const kodeFil = path.join(mappe, 'kode.txt');
  const ny = !fs.existsSync(ks);
  if (ny && !process.argv.includes('--ny-noegle')) {
    throw new Error(`Nøglen findes ikke: ${ks}. Hent den fra backuppen. Kun første gang laves en ny med --ny-noegle.`);
  }
  if (ny && !fs.existsSync(kodeFil)) {
    fs.mkdirSync(mappe, { recursive: true });
    fs.writeFileSync(kodeFil, `${randomBytes(24).toString('base64url')}\n`, { mode: 0o600 });
  }
  process.env.MASKINATLAS_NOEGLE_KODE = fs.readFileSync(kodeFil, 'utf8').trim();
  if (ny) {
    koer('keytool', ['-genkeypair', '-keystore', ks, '-storetype', 'PKCS12', '-alias', 'maskinatlas', '-keyalg', 'RSA',
      '-keysize', '4096', '-validity', '10000', '-dname', 'CN=Maskinatlas, C=DK', '-storepass:env', 'MASKINATLAS_NOEGLE_KODE']);
  }
  noegle = ['--ks', ks, '--ks-key-alias', 'maskinatlas', '--ks-pass', 'env:MASKINATLAS_NOEGLE_KODE'];
} else {
  const ks = path.join(os.homedir(), '.android', 'debug.keystore');
  if (!fs.existsSync(ks)) {
    fs.mkdirSync(path.dirname(ks), { recursive: true });
    koer('keytool', ['-genkeypair', '-keystore', ks, '-storepass', 'android', '-alias', 'androiddebugkey', '-keypass', 'android',
      '-keyalg', 'RSA', '-keysize', '2048', '-validity', '10000', '-dname', 'CN=Android Debug,O=Android,C=US']);
  }
  noegle = ['--ks', ks, '--ks-key-alias', 'androiddebugkey', '--ks-pass', 'pass:android'];
}
const apk = path.join(byg, udgivelse ? 'Maskinatlas.apk' : 'Maskinatlas-test.apk');
const apksigner = path.join(vaerktoej, 'lib', 'apksigner.jar');
koer('java', ['-jar', apksigner, 'sign', ...noegle, '--out', apk, justeret]);
koer('java', ['-jar', apksigner, 'verify', apk]);
console.log(`\n${path.relative(rod, apk)}: ${(fs.statSync(apk).size / 1e6).toFixed(1)} MB, version ${versionNavn} (${versionKode})`);
