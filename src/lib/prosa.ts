// Symboler i løbende tekst fra Formelsamlingen ("slagvolumenet V_g", "pV^κ") vises med sænket/hævet skrift.
const TEGN: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export function prosa(s: string): string {
  return s
    .replace(/[&<>"]/g, (c) => TEGN[c])
    .replace(/([A-Za-zα-ωΑ-ΩΔ]+)_([A-Za-z0-9]+(?:,[A-Za-z]+)?)/g, '$1<sub>$2</sub>')
    .replace(/\^(\([^)]*\)|[^\s,.)]+)/g, '<sup>$1</sup>');
}
