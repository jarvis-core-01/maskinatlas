// Slår labels op i begrebsordbogen ved build, så navn, symbol, enhed og definition altid er de samme som på
// /begreber/. Hvert label får også de formler, det indgår i (fra komponentens formelLabels). d er indholdet på sidens
// sprog (src/i18n/data.ts), så labelene får de engelske tekster på /en/.
import { prosa } from '../lib/prosa';
import type { Lok } from '../i18n/data';
import type { Komponent, Label } from './typer';
import type { VistLabel } from './viser';

export function visteLabels(id: string, labels: Label[], formelLabels: Komponent['formelLabels'] = {}, d: Lok): VistLabel[] {
  const { begrebById, begrebHref, formelById } = d;
  const formlerFor = (lid: string) =>
    Object.entries(formelLabels)
      .filter(([, symboler]) => Object.values(symboler).flat().includes(lid))
      .map(([fid]) => ({ id: fid, navn: prosa(formelById.get(fid)!.n) }));
  return labels.map((l) => {
    const b = l.begreb ? begrebById.get(l.begreb) : undefined;
    if (l.begreb && !b) throw new Error(`${id}: label "${l.id}" peger på ukendt begreb "${l.begreb}"`);
    const navn = l.navn ?? b?.t;
    const def = l.def ?? b?.d;
    if (!navn || !def) throw new Error(`${id}: label "${l.id}" mangler navn eller definition`);
    const symbol = l.symbol ?? b?.s;
    const enhed = l.enhed ?? b?.u;
    const [link, linkTekst] = b ? [begrebHref(b.id), d.sprog === 'en' ? 'More in the concept dictionary →' : 'Mere i begrebsordbogen →'] : [null, ''];
    return {
      id: l.id,
      lag: l.lag,
      gruppe: l.gruppe ?? null,
      navn: prosa(navn),
      symbolHtml: symbol ? prosa(symbol) : null,
      enhed: enhed ? prosa(enhed) : null,
      def: prosa(def),
      link,
      linkTekst,
      formler: formlerFor(l.id),
    };
  });
}
