// Android-appen (android/): `npm run app` bygger sitet med MASKINATLAS_APP=1 til dist-app/ og lægger det ind i appen,
// så den virker uden internet. Appen henter intet fra nettet, så det, der gør, er slået fra i den udgave:
// statistikken (Cloudflare Web Analytics) og token-tælleren på forsiden.
import { github } from './profil';

export const APP = process.env.MASKINATLAS_APP === '1';
/** Webappen til iPhone m.fl.: appens udgave under maskinatlas.dk/webapp/ (scripts/byg-webapp.mjs). APP er også sand. */
export const WEB = process.env.MASKINATLAS_WEB === '1';
/** Appens versionsnavn, sat af scripts/byg-app.mjs. Står på siden Om appen. */
export const appVersion = process.env.MASKINATLAS_VERSION ?? 'udvikling';

// APK'en ligger som udgivelse på GitHub (gh release create, se android/README.md). "latest" er altid den nyeste.
export const apkUrl = `${github}/releases/latest/download/Maskinatlas.apk`;
export const appUdgivelser = `${github}/releases`;
