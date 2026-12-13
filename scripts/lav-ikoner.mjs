// Laver sitets og webappens ikoner ud fra Atlasværk's A-mærke (samme tegning som src/components/AtlasMaerke.astro og
// Android-appens android/res/drawable/ikon_forgrund.xml). Kør med: node scripts/lav-ikoner.mjs
//   public/favicon.svg            afrundet mørk firkant med mærket
//   public/favicon.ico            16, 32 og 48 px
//   public/apple-touch-icon.png   180 px, fuld firkant (iPhone runder selv hjørnerne)
//   public/ikoner/atlas-192.png, atlas-512.png            til webappens manifest
//   public/ikoner/atlas-maskable-512.png                  mindre mærke, så Android kan klippe ikonet til cirkel o.l.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const pub = path.resolve(import.meta.dirname, '..', 'public');
const maerke = (skala) => `<g transform="translate(256 262) scale(${skala}) translate(-196 -171) translate(-66 -87)">` +
  '<path d="M250 100 L112 416" fill="none" stroke="#eef0f4" stroke-width="26" stroke-linecap="round"/>' +
  '<path d="M76 416 H156 M316 416 H448" fill="none" stroke="#eef0f4" stroke-width="20" stroke-linecap="round"/>' +
  '<path d="M226 88 H296 L420 416 H350 Z" fill="#eef0f4"/>' +
  '<path d="M92 360 C170 362 262 338 336 288" fill="none" stroke="#4f7cff" stroke-width="46" stroke-linecap="round"/>' +
  '<circle cx="336" cy="288" r="58" fill="#0d1117"/><circle cx="336" cy="288" r="42" fill="#eef0f4"/></g>';
const svg = (rx, skala = 0.92) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512"${rx ? ` rx="${rx}"` : ''} fill="#0d1117"/>${maerke(skala)}</svg>`;
const png = (kilde, s) => sharp(Buffer.from(kilde), { density: 300 }).resize(s, s).png();

fs.writeFileSync(path.join(pub, 'favicon.svg'), svg(112) + '\n');
await png(svg(0), 180).toFile(path.join(pub, 'apple-touch-icon.png'));
fs.mkdirSync(path.join(pub, 'ikoner'), { recursive: true });
await png(svg(0), 192).toFile(path.join(pub, 'ikoner', 'atlas-192.png'));
await png(svg(0), 512).toFile(path.join(pub, 'ikoner', 'atlas-512.png'));
// Maskable: alt vigtigt skal ligge i den midterste cirkel (80 % af bredden)
await png(svg(0, 0.66), 512).toFile(path.join(pub, 'ikoner', 'atlas-maskable-512.png'));

// ICO med PNG-billeder indeni (forstås af alle browsere og af Windows siden Vista)
const stoerrelser = [16, 32, 48];
const billeder = await Promise.all(stoerrelser.map((s) => png(svg(112), s).toBuffer()));
const hoved = Buffer.alloc(6 + 16 * billeder.length);
hoved.writeUInt16LE(0, 0);
hoved.writeUInt16LE(1, 2);
hoved.writeUInt16LE(billeder.length, 4);
let offset = hoved.length;
billeder.forEach((b, i) => {
  const o = 6 + 16 * i, s = stoerrelser[i];
  hoved.writeUInt8(s, o);
  hoved.writeUInt8(s, o + 1);
  hoved.writeUInt16LE(1, o + 4);
  hoved.writeUInt16LE(32, o + 6);
  hoved.writeUInt32LE(b.length, o + 8);
  hoved.writeUInt32LE(offset, o + 12);
  offset += b.length;
});
fs.writeFileSync(path.join(pub, 'favicon.ico'), Buffer.concat([hoved, ...billeder]));
console.log('Ikonerne er lavet i public/');
