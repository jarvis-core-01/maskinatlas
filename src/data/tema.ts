// Temaet er mørkt som udgangspunkt (<html data-theme="dark"> står fast i markup, så det også gælder
// uden JavaScript). Har man valgt lyst med temaknappen, ligger det i localStorage under "tema", og
// scriptet sætter det, før siden tegnes, så der ikke blinker et forkert tema.
// Andre åbne faner med siden får en "storage"-hændelse, når temaet skiftes, og skifter med.
export const temaScript = `(function () {
  var saet = function () {
    var valgt = null;
    try { valgt = localStorage.getItem('tema'); } catch (e) {}
    document.documentElement.dataset.theme = valgt === 'light' ? 'light' : 'dark';
  };
  saet();
  addEventListener('storage', function (e) { if (e.key === 'tema') saet(); });
})();`;
