// En SVG-tegning på siden som PNG-billede, fx til "Kopiér til Mathcad": Mathcad Prime sætter et billede fra
// udklipsholderen ind med Ctrl+V. Farverne kommer fra site.css, så de skrives ind i en kopi af tegningen, før den
// laves om til et billede. Arket i Mathcad er hvidt, så tegningen tages altid i det lyse tema.

const EGENSKABER = [
  'fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'paint-order',
  'font-family', 'font-size', 'font-weight', 'font-style', 'text-anchor', 'dominant-baseline',
];

/**
 * Mathcad viser et indsat billede med 1 pixel pr. skærmpunkt, så bredden holdes inden for et A4-ark med margener.
 * Billedet laves i op til dobbelt opløsning, når tegningen er smal nok.
 */
const MAKS_BREDDE = 720;

/** Kopien af tegningen som SVG-tekst, beskåret til indholdet. Skal køre synkront: temaet skiftes kort undervejs. */
function svgTekst(svg: SVGSVGElement, indhold: SVGGraphicsElement, ekstra: Element | null, maks: number) {
  const rod = document.documentElement;
  const tema = rod.dataset.theme;
  rod.dataset.theme = 'light';
  try {
    const klon = svg.cloneNode(true) as SVGSVGElement;
    if (ekstra) klon.prepend(ekstra.cloneNode(true));
    const original = [svg, ...(ekstra ? [ekstra, ...ekstra.querySelectorAll('*')] : []), ...svg.querySelectorAll('*')];
    const kopi = [klon, ...klon.querySelectorAll('*')];
    // ekstra er sat forrest i kopien, så rækkefølgen passer med listen over originalerne
    original.forEach((o, i) => {
      const cs = getComputedStyle(o);
      const k = kopi[i];
      k.setAttribute('style', EGENSKABER.map((p) => `${p}:${cs.getPropertyValue(p)}`).join(';'));
      // Fremhævningen på siden (dæmpede belastninger) skal ikke med
      if (k.hasAttribute('data-nr')) (k as SVGElement).style.opacity = '1';
      k.removeAttribute('class');
    });
    const b = indhold.getBBox();
    if (!b.width && !b.height) throw new Error('tom tegning');
    const m = 14;
    const [x, y, w, h] = [b.x - m, b.y - m, b.width + 2 * m, b.height + 2 * m];
    const skala = Math.min(maks > MAKS_BREDDE ? 3 : 2, maks / w);
    klon.setAttribute('viewBox', `${x} ${y} ${w} ${h}`);
    klon.setAttribute('width', String(Math.round(w * skala)));
    klon.setAttribute('height', String(Math.round(h * skala)));
    klon.removeAttribute('role');
    return { tekst: new XMLSerializer().serializeToString(klon), w: Math.round(w * skala), h: Math.round(h * skala) };
  } finally {
    if (tema === undefined) delete rod.dataset.theme;
    else rod.dataset.theme = tema;
  }
}

/**
 * Tegningen som PNG på hvid baggrund. indhold er gruppen med selve tegningen (billedet beskæres til den), og
 * ekstra er fx <defs> med pilespidser, der ligger i en anden SVG på siden. maks er billedets største bredde i pixel;
 * til en rapport skal den være større end til Mathcad.
 */
export function svgTilPng(svg: SVGSVGElement, indhold: SVGGraphicsElement, ekstra: Element | null = null, maks = MAKS_BREDDE): Promise<Blob> {
  const { tekst, w, h } = svgTekst(svg, indhold, ekstra, maks);
  return new Promise((ok, fejl) => {
    const url = URL.createObjectURL(new Blob([tekst], { type: 'image/svg+xml' }));
    const billede = new Image();
    billede.onload = () => {
      try {
        const laerred = document.createElement('canvas');
        laerred.width = w;
        laerred.height = h;
        const c = laerred.getContext('2d');
        if (!c) throw new Error('intet lærred');
        c.fillStyle = '#ffffff';
        c.fillRect(0, 0, w, h);
        c.drawImage(billede, 0, 0, w, h);
        laerred.toBlob((blob) => (blob ? ok(blob) : fejl(new Error('intet billede'))), 'image/png');
      } catch (e) {
        fejl(e);
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    billede.onerror = () => {
      URL.revokeObjectURL(url);
      fejl(new Error('tegningen kunne ikke laves om til et billede'));
    };
    billede.src = url;
  });
}

/** Lægger billedet i udklipsholderen. Kan browseren ikke det, hentes det som fil. Giver 'kopieret' eller 'hentet'. */
export async function kopierBillede(png: Promise<Blob>, filnavn: string): Promise<'kopieret' | 'hentet'> {
  if (navigator.clipboard?.write && typeof ClipboardItem !== 'undefined') {
    try {
      // Løftet gives direkte til ClipboardItem, så klikket stadig gælder, når billedet er færdigt (Safari kræver det)
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);
      return 'kopieret';
    } catch {
      // Videre til filen
    }
  }
  // Android-appen (android/) kan ikke hente filer fra siden. Den giver i stedet MaskinatlasApp.gem, som spørger,
  // hvor billedet skal gemmes.
  const app = (window as { MaskinatlasApp?: { gem(base64: string, navn: string, type: string): void } }).MaskinatlasApp;
  if (app) {
    const billede = await png;
    const dataUrl = await new Promise<string>((ok, fejl) => {
      const laeser = new FileReader();
      laeser.onload = () => ok(laeser.result as string);
      laeser.onerror = () => fejl(laeser.error);
      laeser.readAsDataURL(billede);
    });
    app.gem(dataUrl.slice(dataUrl.indexOf(',') + 1), filnavn, 'image/png');
    return 'hentet';
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(await png);
  a.download = filnavn;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  return 'hentet';
}
