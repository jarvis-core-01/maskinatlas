// Eksemplerne på siden. De er mine egne og forenklede, ikke opgaver fra undervisningen, og tiderne er valgt korte, så
// man kan nå at se dem køre.
import type { Diagram, Overgang } from './model.ts';

const f = (id: string, navn: string, ud: string, ...videre: Overgang[]) => ({ id, navn, ud, videre });
const o = (naar: string, til: string | string[], med?: string[]): Overgang => ({ naar, til: ([] as string[]).concat(til), ...(med ? { med } : {}) });

export function eksempler(en: boolean): { titel: string; d: Diagram }[] {
  const t = (da: string, e: string) => (en ? e : da);
  return [
    {
      titel: t('Separator', 'Separator'),
      d: {
        navn: t('Separator', 'Separator'),
        faser: [
          f('f1', 'Init', 'C1 = 0', o('Start', '>')),
          f('f2', t('Opstart', 'Run-up'), 'Motor', o('20 s', '>')),
          f('f3', t('Opvarmning', 'Heating'), t('Motor, Varme', 'Motor, Heater'), o('Temp >= 95', '>')),
          f('f4', t('Separering', 'Separation'), t('Motor, Varme, Fødeventil', 'Motor, Heater, Feed valve'), o('30 s', '>')),
          f('f5', t('Skydning', 'Discharge'), t('Motor, Varme, Skydeventil, C1 + 1', 'Motor, Heater, Discharge valve, C1 + 1'), o('5 s · C1 < 3', 'f4'), o('5 s · C1 >= 3', '>')),
          f('f6', t('Skal renses', 'Needs cleaning'), t('Lampe', 'Lamp'), o(t('Kvit', 'Ack'), 'f1')),
        ],
        alle: [o('Stop', 'f1')],
        io: { stop: { nc: true, tekst: t('Stopknap, brydekontakt', 'Stop button, normally closed') }, temp: { tekst: t('Olietemperatur før separatoren, °C', 'Oil temperature before the separator, °C') } },
      },
    },
    {
      titel: t('Vandtæt dør', 'Watertight door'),
      d: {
        navn: t('Vandtæt dør', 'Watertight door'),
        faser: [
          f('f1', t('Stoppet', 'Stopped'), '', o(t('↑Luk · /Er_lukket', '↑Close · /Is_closed'), 'f2'), o(t('↑Åbn · /Er_åben', '↑Open · /Is_open'), 'f3')),
          f('f2', t('Lukker', 'Closing'), t('Pumpe, Lukkeventil, Klokke', 'Pump, Closing valve, Bell'), o(t('Er_lukket + ↑Åbn', 'Is_closed + ↑Open'), 'f1')),
          f('f3', t('Åbner', 'Opening'), t('Pumpe, Åbneventil', 'Pump, Opening valve'), o(t('Er_åben + ↑Luk', 'Is_open + ↑Close'), 'f1')),
        ],
        alle: [],
      },
    },
    {
      titel: t('To ballasttanke', 'Two ballast tanks'),
      d: {
        navn: t('Ballasttanke', 'Ballast tanks'),
        faser: [
          f('f1', 'Init', '', o('Start', ['f2', 'f4'])),
          f('f2', t('Fyld bagbord', 'Fill port'), t('Pumpe, Ventil_BB', 'Pump, Valve_PS'), o(t('LH_BB', 'LH_PS'), '>')),
          f('f3', t('Bagbord klar', 'Port ready'), '', o('3 s', 'f6', ['f5'])),
          f('f4', t('Fyld styrbord', 'Fill starboard'), t('Pumpe, Ventil_SB', 'Pump, Valve_SB'), o('LH_SB', '>')),
          f('f5', t('Styrbord klar', 'Starboard ready'), ''),
          f('f6', t('Færdig', 'Done'), t('Lampe', 'Lamp'), o(t('Kvit', 'Ack'), 'f1')),
        ],
        alle: [],
      },
    },
    {
      titel: t('Blandetank i 3D', 'Mixing tank in 3D'),
      d: {
        navn: t('Blandetank', 'Mixing tank'),
        faser: [
          f('f1', 'Init', '', o('Start', '>')),
          f('f2', t('Fyld vand', 'Fill water'), t('Pumpe', 'Pump'), o(t('Niveau >= 60', 'Level >= 60'), '>')),
          f('f3', t('Tilsæt', 'Dose'), t('Ventil 1, Omrører', 'Valve 1, Mixer'), o('LH', '>')),
          f('f4', t('Bland', 'Mix'), t('Omrører', 'Mixer'), o('8 s', '>')),
          f('f5', t('Tøm', 'Drain'), t('Ventil 2', 'Valve 2'), o('/LL', 'f1')),
        ],
        alle: [o('Stop', 'f1')],
        io: { stop: { nc: true, tekst: t('Stopknap, brydekontakt', 'Stop button, normally closed') }, lh: { tekst: t('Niveauvagt øverst', 'Level switch at the top') }, ll: { tekst: t('Niveauvagt nederst', 'Level switch at the bottom') } },
        tank: true,
      },
    },
  ];
}

export const tomt = (en: boolean): Diagram => ({
  navn: en ? 'My diagram' : 'Mit diagram',
  faser: [f('f1', 'Init', '', o('Start', '>')), f('f2', en ? 'Phase 1' : 'Fase 1', '', o('', 'f1'))],
  alle: [],
});
