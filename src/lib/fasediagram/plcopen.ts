// Programmet som PLCopen XML (TC6 2.0), der kan hentes ind i Automation Builder og andre programmer, der bygger på
// CODESYS. Opbygningen følger det, CODESYS selv skriver, når det eksporterer: samme navnerum, og hvert netværk har sine
// egne numre. Findes både som ladder og som struktureret tekst.
import { iecTekst, tilST, type Kontakt, type Netvaerk, type Program, type Variabel } from './ladder.ts';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const XHTML = 'xmlns="http://www.w3.org/1999/xhtml"';
const DATA = 'http://www.3s-software.com/plcopenxml';
const ekstra = (navn: string, indhold: string) => `<addData><data name="${DATA}/${navn}" handleUnknown="implementation">${indhold}</data></addData>`;

function type(v: Variabel) {
  return v.type === 'BOOL' || v.type === 'REAL' ? `<${v.type}/>` : `<derived name="${v.type}"/>`;
}
const erklaer = (v: Variabel) =>
  `<variable name="${v.navn}"><type>${type(v)}</type>` +
  `${v.tekst ? `<documentation><xhtml ${XHTML}>${esc(v.tekst)}</xhtml></documentation>` : ''}</variable>`;

/** Ladder: hvert netværk får sine egne numre, så rækkefølgen er til at læse for det program, der henter filen. */
function ladder(p: Program): string {
  const ud: string[] = ['<leftPowerRail localId="0"><position x="0" y="0"/><connectionPointOut formalParameter="none"/></leftPowerRail>'];
  let y = 0;
  p.netvaerk.forEach((n, i) => {
    let nr = (i + 1) * 10000000000;
    const id = () => ++nr;
    const pos = (x: number, dy = 0) => `<position x="${x}" y="${y + dy}"/>`;
    const ind = (fra: number[], ben = '') => `<connectionPointIn>${fra.map((f) => `<connection refLocalId="${f}"${ben ? ` formalParameter="${ben}"` : ''}/>`).join('')}</connectionPointIn>`;
    ud.push(`<vendorElement localId="${nr}">${pos(0)}<alternativeText><xhtml ${XHTML}>${esc(n.titel)}</xhtml></alternativeText>${ekstra('fbdelementtype', '<ElementType xmlns="">networktitle</ElementType>')}</vendorElement>`);
    y += 20;
    let hoejst = 0;
    /** Lægger kontakterne ud og giver de numre, strømmen kommer fra. */
    const net = (k: Kontakt, fra: number[], x: number, dy: number): { fra: number[]; x: number; h: number } => {
      hoejst = Math.max(hoejst, dy);
      if (k.k === 'kontakt') {
        const j = id();
        ud.push(`<contact localId="${j}" negated="${k.neg}" storage="none" edge="none">${pos(x, dy)}${ind(fra)}<connectionPointOut/><variable>${k.navn}</variable></contact>`);
        return { fra: [j], x: x + 60, h: 40 };
      }
      if (k.k === 'og') {
        let nu = { fra, x, h: 0 };
        let h = 0;
        for (const q of k.led) { nu = net(q, nu.fra, nu.x, dy); h = Math.max(h, nu.h); }
        return { ...nu, h };
      }
      let h = 0;
      const dele = k.led.map((q) => { const r = net(q, fra, x, dy + h); h += r.h; return r; });
      return { fra: dele.flatMap((d) => d.fra), x: Math.max(...dele.map((d) => d.x)), h };
    };
    const spole = (navn: string, slags: 'ud' | 'S' | 'R', fra: number[], x: number, dy: number, ben = '') =>
      ud.push(`<coil localId="${id()}" negated="false" storage="${{ ud: 'none', S: 'set', R: 'reset' }[slags]}">${pos(x, dy)}${ind(fra, ben)}<connectionPointOut/><variable>${navn}</variable></coil>`);
    const vaerdi = (s: string, x: number, dy: number) => { const j = id(); ud.push(`<inVariable localId="${j}">${pos(x, dy)}<connectionPointOut/><expression>${s}</expression></inVariable>`); return j; };
    const blok = (typ: string, navn: string, indgange: [string, number[]][], udgange: string[], x: number) => {
      const j = id();
      ud.push(`<block localId="${j}" typeName="${typ}"${navn ? ` instanceName="${navn}"` : ''}>${pos(x)}<inputVariables>${indgange.map(([f, fra]) => `<variable formalParameter="${f}">${ind(fra)}</variable>`).join('')}</inputVariables><inOutVariables/>` +
        `<outputVariables>${udgange.map((f) => `<variable formalParameter="${f}"><connectionPointOut/></variable>`).join('')}</outputVariables>${ekstra('fbdcalltype', `<CallType xmlns="">${navn ? 'functionblock' : 'operator'}</CallType>`)}</block>`);
      return j;
    };
    switch (n.k) {
      case 'logik': {
        const r = net(n.ind, [0], 20, 0);
        n.spoler.forEach((s, j) => { spole(s.navn, s.slags, r.fra, r.x + 40, j * 40); hoejst = Math.max(hoejst, j * 40); });
        break;
      }
      case 'flanke': {
        const r = n.ind ? net(n.ind, [0], 20, 0) : { fra: [0], x: 20 };
        const j = blok(n.blok, n.navn, [['CLK', r.fra]], ['Q'], r.x + 20);
        n.spoler.forEach((s, q) => spole(s.navn, s.slags, [j], r.x + 160, q * 40, 'Q'));
        break;
      }
      case 'timer': { const r = net(n.ind, [0], 20, 0); const t = vaerdi(iecTekst(n.ms), r.x, 20); blok('TON', n.navn, [['IN', r.fra], ['PT', [t]]], ['Q', 'ET'], r.x + 40); break; }
      case 'taeller': {
        const r = net(n.ind, [0], 20, 0);
        const nul = [vaerdi(n.nulstil ?? 'FALSE', r.x, r.h)];
        const pv = vaerdi(String(n.graense), r.x, r.h + 40);
        blok('CTU', n.navn, [['CU', r.fra], ['RESET', nul], ['PV', [pv]]], ['Q', 'CV'], r.x + 40);
        hoejst += 40;
        break;
      }
      case 'sml': {
        const a = vaerdi(n.a, 20, 0), b = vaerdi(n.b, 20, 20);
        const j = blok({ '=': 'EQ', '<>': 'NE', '<': 'LT', '>': 'GT', '<=': 'LE', '>=': 'GE' }[n.op], '', [['In1', [a]], ['In2', [b]]], ['Out1'], 100);
        spole(n.ud, 'ud', [j], 200, 0, 'Out1');
        hoejst = 20;
        break;
      }
    }
    y += hoejst + 60;
  });
  ud.push(`<rightPowerRail localId="2147483646"><position x="0" y="0"/><connectionPointIn/></rightPowerRail>`);
  return `<LD>${ud.join('\n')}</LD>`;
}

export interface XmlValg { form: 'LD' | 'ST'; /** Tidspunktet i filen, ISO 8601 uden zone. */ tid: string; projekt?: string }

export function tilXml(p: Program, valg: XmlValg): string {
  const st = tilST(p);
  const krop = valg.form === 'LD' ? ladder(p) : `<ST><xhtml ${XHTML}>${esc(st.program)}</xhtml></ST>`;
  return `<?xml version="1.0" encoding="utf-8"?>
<project xmlns="http://www.plcopen.org/xml/tc6_0200">
<fileHeader companyName="" productName="Maskinatlas" productVersion="1" creationDateTime="${valg.tid}"/>
<contentHeader name="${esc(valg.projekt ?? p.navn)}" modificationDateTime="${valg.tid}">
<coordinateInfo><fbd><scaling x="1" y="1"/></fbd><ld><scaling x="1" y="1"/></ld><sfc><scaling x="1" y="1"/></sfc></coordinateInfo>
${ekstra('projectinformation', '<ProjectInformation/>')}
</contentHeader>
<types><dataTypes/><pous>
<pou name="${p.navn}" pouType="program">
<interface><localVars>
${p.variabler.map(erklaer).join('\n')}
</localVars></interface>
<body>${krop}</body>
</pou>
</pous></types>
<instances><configurations/></instances>
</project>
`;
}
