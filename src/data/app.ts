// Android-appen (android/): `npm run app` bygger sitet med MASKINATLAS_APP=1 til dist-app/ og lægger det ind i appen,
// så den virker uden internet. Appen henter intet fra nettet, så det, der gør, er slået fra i den udgave:
// statistikken (Cloudflare Web Analytics) og token-tælleren på forsiden.
import { github } from './profil';

export const APP = process.env.MASKINATLAS_APP === '1';

// APK'en ligger som udgivelse på GitHub (gh release create, se android/README.md). "latest" er altid den nyeste.
export const apkUrl = `${github}/releases/latest/download/Maskinatlas.apk`;
export const appUdgivelser = `${github}/releases`;
