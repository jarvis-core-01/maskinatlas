// Talformat med decimalkomma (og decimalpunktum på den engelske udgave). Ligger for sig selv, så sider kan bruge det i browseren uden at få mathjs med.

export function fmtNum(x: number, sig = 4): string {
  if (!isFinite(x)) return String(x);
  if (x === 0) return '0';
  const ax = Math.abs(x);
  if (ax >= 1e7 || ax < 1e-4) {
    const [m, e] = x.toExponential(sig - 1).split('e');
    return `${m.replace(/\.?0+$/, '')}·10^${Number(e)}`;
  }
  if (ax >= 10 ** sig) return String(Math.round(x));
  return String(Number(x.toPrecision(sig)));
}
export const fmtDa = (x: number, sig = 4) => fmtNum(x, sig).replace('.', ',');
export type TalSprog = 'da' | 'en';
/** Decimalkomma på dansk, decimalpunktum på engelsk. */
export const fmtSprog = (sprog: TalSprog, x: number, sig = 4) => (sprog === 'en' ? fmtNum(x, sig) : fmtDa(x, sig));
