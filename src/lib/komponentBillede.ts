// Det lille billede af en komponentmodel, til kort og rækker. Bruges kun ved build (læser filsystemet).
// Billederne laves med scripts/komponent-billeder.mjs. Under udvikling vises en ny komponent uden billede; det færdige
// byg stopper (tjekBilleder), for ellers ser ingen, at kortet på /modeller/ er tomt.
import { existsSync } from 'node:fs';

// Stien er fra repoets rod (bygget køres derfra); mangler mappen helt, stopper bygget i stedet for at miste alle billeder.
if (!existsSync('public/img/komponenter')) throw new Error('Fandt ikke public/img/komponenter: kør bygget fra repoets rod');

export const komponentBillede = (id: string) =>
  existsSync(`public/img/komponenter/${id}.webp`) ? `/img/komponenter/${id}.webp` : null;

/** Stopper bygget med en liste over de komponenter, der mangler et billede. */
export function tjekBilleder(ids: string[]): void {
  const mangler = ids.filter((id) => !komponentBillede(id));
  if (mangler.length) throw new Error(`Mangler billede i public/img/komponenter/: ${mangler.join(', ')}. Kør "node scripts/komponent-billeder.mjs", og åbn siden, den skriver.`);
}
