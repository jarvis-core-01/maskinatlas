// Slår labels op i begrebsordbogen ved build, så navn, symbol, enhed og definition altid er de samme som på
// /begreber/. Bruges af både komponentsiderne og anlægssiderne. Et label i et anlæg linker til komponentens side.
import { begrebById, begrebHref } from '../lib/studie';
import { prosa } from '../lib/prosa';
import type { Label } from './typer';
import type { VistLabel } from './viser';

export function visteLabels(id: string, labels: Label[]): VistLabel[] {
  return labels.map((l) => {
    const b = l.begreb ? begrebById.get(l.begreb) : undefined;
    if (l.begreb && !b) throw new Error(`${id}: label "${l.id}" peger på ukendt begreb "${l.begreb}"`);
    const navn = l.navn ?? b?.t;
    const def = l.def ?? b?.d;
    if (!navn || !def) throw new Error(`${id}: label "${l.id}" mangler navn eller definition`);
    const symbol = l.symbol ?? b?.s;
    const enhed = l.enhed ?? b?.u;
    const [link, linkTekst] = l.komponent
      ? [`/komponenter/${l.komponent}/`, 'Se komponenten skåret op →']
      : b
        ? [begrebHref(b.id), 'Mere i begrebsordbogen →']
        : [null, ''];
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
    };
  });
}
