// Det lille billede af en komponentmodel, til kort og rækker. Bruges kun ved build (læser filsystemet).
// Billederne laves med scripts/komponent-billeder.mjs. En ny komponent uden billede giver null og vises uden.
import { existsSync } from 'node:fs';

// Stien er fra repoets rod (bygget køres derfra); mangler mappen helt, stopper bygget i stedet for at miste alle billeder.
if (!existsSync('public/img/komponenter')) throw new Error('Fandt ikke public/img/komponenter: kør bygget fra repoets rod');

export const komponentBillede = (id: string) =>
  existsSync(`public/img/komponenter/${id}.webp`) ? `/img/komponenter/${id}.webp` : null;
