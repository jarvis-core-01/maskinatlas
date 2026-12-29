// Kører ladderprogrammet, som en PLC gør det: netværkene regnes ovenfra og ned, igen og igen. TON, CTU og flankerne
// følger IEC 61131-3.
import type { Kontakt, Netvaerk, Program } from './ladder.ts';

export interface Tilstand {
  bit: Record<string, boolean>;
  tal: Record<string, number>;
  /** Løbet tid på timerne i ms. */
  et: Record<string, number>;
  /** Forrige signal ind på tællere og flanker. */
  foer: Record<string, boolean>;
}

export function start(p: Program): Tilstand {
  const s: Tilstand = { bit: {}, tal: {}, et: {}, foer: {} };
  for (const v of p.variabler) {
    if (v.type === 'BOOL') s.bit[v.navn] = !!v.nc;
    if (v.type === 'REAL') s.tal[v.navn] = 0;
    if (v.type === 'TON') { s.bit[`${v.navn}.Q`] = false; s.et[v.navn] = 0; }
    if (v.type === 'CTU') { s.bit[`${v.navn}.Q`] = false; s.tal[`${v.navn}.CV`] = 0; s.foer[v.navn] = false; }
    if (v.type === 'R_TRIG') { s.bit[`${v.navn}.Q`] = false; s.foer[v.navn] = false; }
    // En faldende flanke må ikke komme af sig selv i første gennemløb
    if (v.type === 'F_TRIG') { s.bit[`${v.navn}.Q`] = false; s.foer[v.navn] = false; }
  }
  return s;
}

export function regn(k: Kontakt, s: Tilstand): boolean {
  if (k.k === 'kontakt') return !!s.bit[k.navn] !== k.neg;
  return k.k === 'og' ? k.led.every((x) => regn(x, s)) : k.led.some((x) => regn(x, s));
}

/** Tillader, at en faldende flanke eller et "lig" regnes ens her og i PLC'en. */
const sml = (a: number, op: string, b: number) =>
  op === '=' ? a === b : op === '<>' ? a !== b : op === '<' ? a < b : op === '>' ? a > b : op === '<=' ? a <= b : a >= b;

/** Ét netværk; giver, om der er strøm igennem kontakterne. */
export function koerNet(n: Netvaerk, s: Tilstand, dt: number): boolean {
  if (n.k === 'sml') return (s.bit[n.ud] = sml(s.tal[n.a] ?? 0, n.op, s.tal[n.b] ?? Number(n.b)));
  const ind = n.ind ? regn(n.ind, s) : true;
  switch (n.k) {
    case 'logik':
      for (const x of n.spoler) {
        if (x.slags === 'ud') s.bit[x.navn] = ind;
        else if (ind) s.bit[x.navn] = x.slags === 'S';
      }
      break;
    case 'flanke':
      s.bit[`${n.navn}.Q`] = n.blok === 'R_TRIG' ? ind && !s.foer[n.navn] : !ind && s.foer[n.navn];
      s.foer[n.navn] = ind;
      if (s.bit[`${n.navn}.Q`]) for (const x of n.spoler) s.bit[x.navn] = x.slags !== 'R';
      break;
    case 'timer':
      s.et[n.navn] = ind ? Math.min(n.ms, s.foer[n.navn] ? s.et[n.navn] + dt : 0) : 0;
      s.foer[n.navn] = ind;
      s.bit[`${n.navn}.Q`] = ind && s.et[n.navn] >= n.ms;
      break;
    case 'taeller': {
      const cv = `${n.navn}.CV`;
      if (n.nulstil && s.bit[n.nulstil]) s.tal[cv] = 0;
      else if (ind && !s.foer[n.navn]) s.tal[cv]++;
      s.foer[n.navn] = ind;
      s.bit[`${n.navn}.Q`] = s.tal[cv] >= n.graense;
      break;
    }
  }
  return ind;
}

export interface Gennemloeb { stroem: boolean[]; /** Faser, der både begyndte og sluttede i dette gennemløb. */ sprunget: string[] }

/** Ét gennemløb (scan) af hele programmet. dt er tiden siden sidst i ms. */
export function scan(p: Program, s: Tilstand, dt: number): Gennemloeb {
  const faser = p.variabler.filter((v) => v.slags === 'fase').map((v) => v.navn);
  const foer = new Set(faser.filter((f) => s.bit[f]));
  const tændt = new Set<string>();
  const stroem: boolean[] = [];
  for (const n of p.netvaerk) {
    const ind = koerNet(n, s, dt);
    stroem.push(ind);
    if (ind && n.k === 'logik') for (const x of n.spoler) if (x.slags === 'S') tændt.add(x.navn);
  }
  return { stroem, sprunget: faser.filter((f) => tændt.has(f) && !foer.has(f) && !s.bit[f]) };
}
