// Gør hvert Claude-widget-fragment i src/widgets/ til en selvstændig side, /widgets/<slug>/.
// Fragmentet får public/widget.css (erstatning for Claudes CSS-variabler og klasser),
// Tabler-ikonerne, som Claude-værten ellers leverer, og et script der melder højden til siden udenom.
import type { APIRoute, GetStaticPaths } from 'astro';
import { temaScript } from '../../../data/tema';

const fragments = import.meta.glob<string>('../../../widgets/*.html', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const slugOf = (path: string) => path.split('/').pop()!.replace(/\.html$/, '');

export const getStaticPaths = (() =>
  Object.entries(fragments).map(([path, html]) => ({
    params: { slug: slugOf(path) },
    props: { html },
  }))) satisfies GetStaticPaths;

const page = (body: string) => `<!doctype html>
<html lang="da" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Visualisering · Maskinjournalen</title>
<script>${temaScript}</script>
<link rel="stylesheet" href="/widget.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@3.31.0/dist/tabler-icons.min.css">
<script>
  // I Claude sender sendPrompt tekst til chatten; her findes ingen chat.
  window.sendPrompt = function () {};
  window.openLink = function (url) { window.open(url, '_blank', 'noopener'); };
</script>
</head>
<body>
${body}
<script>
  (function () {
    var send = function () {
      // body (ikke html) måles, så højden også kan skrumpe igen.
      var h = Math.ceil(document.body.getBoundingClientRect().height);
      parent.postMessage({ widgetHeight: h }, location.origin);
    };
    new ResizeObserver(send).observe(document.body);
    addEventListener('load', send);
  })();
</script>
</body>
</html>`;

export const GET: APIRoute = ({ props }) =>
  new Response(page(props.html as string), {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
