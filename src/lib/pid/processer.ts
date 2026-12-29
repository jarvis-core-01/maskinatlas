// Processerne, man kan vælge. Tallene er mine egne og valgt, så man kan se forskellen på processerne; de er ikke målt på
// et anlæg. Alt regnes i % (se motor.ts), og omraade er måleområdet, så kurven kan vises i en rigtig enhed.
import type { Proces } from './motor.ts';

export interface Eksempel {
  id: 'varme' | 'koel' | 'niveau' | 'flow' | 'egen';
  navn: string;
  /** Hvad måles, og hvad styres. */
  maaler: string;
  styrer: string;
  enhed: string;
  omraade: [number, number];
  p: Proces;
}
export function eksempler(en: boolean): Eksempel[] {
  const t = (da: string, e: string) => (en ? e : da);
  return [
    { id: 'varme', navn: t('Varmeveksler', 'Heat exchanger'), maaler: t('Temperatur', 'Temperature'), styrer: t('Varmeventil', 'Heating valve'), enhed: '°C', omraade: [0, 100], p: { K: 1.2, T: 60, T2: 6, L: 12, integrerende: false, u0: 45, y0: 50, stoej: 0.08 } },
    { id: 'koel', navn: t('Kølevand', 'Cooling water'), maaler: t('Temperatur', 'Temperature'), styrer: t('Køleventil', 'Cooling valve'), enhed: '°C', omraade: [0, 120], p: { K: -0.9, T: 90, T2: 8, L: 18, integrerende: false, u0: 50, y0: 60, stoej: 0.08 } },
    { id: 'niveau', navn: t('Niveau i tank', 'Tank level'), maaler: t('Niveau', 'Level'), styrer: t('Tilløbsventil', 'Inlet valve'), enhed: 'm', omraade: [0, 3], p: { K: 0.012, T: 60, T2: 2, L: 4, integrerende: true, u0: 50, y0: 50, stoej: 0.12 } },
    { id: 'flow', navn: t('Flow i rør', 'Flow in a pipe'), maaler: 'Flow', styrer: t('Reguleringsventil', 'Control valve'), enhed: 'm³/h', omraade: [0, 50], p: { K: 1.4, T: 3, T2: 0, L: 0.8, integrerende: false, u0: 45, y0: 50, stoej: 0.5 } },
    { id: 'egen', navn: t('Din egen proces', 'Your own process'), maaler: t('Måling', 'Measurement'), styrer: t('Styresignal', 'Output'), enhed: '%', omraade: [0, 100], p: { K: 1, T: 60, T2: 0, L: 15, integrerende: false, u0: 50, y0: 50, stoej: 0 } },
  ];
}
