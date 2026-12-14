package dk.maskinatlas.app;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * Maskinatlas som app: en WebView, der viser sitet fra appens egne filer (assets/site/, lagt der af
 * scripts/byg-app.mjs). Siderne har adressen https://appassets.androidplatform.net/..., som Google har reserveret
 * til netop det, så den aldrig rammer nettet. Sider, der ikke er med i appen (blog, AI-skills, kontakt osv.), og
 * alle andre links åbner i telefonens browser. Links til maskinatlas.dk åbner i appen, når siden er med i den.
 */
public class MainActivity extends Activity {
    static final String VAERT = "appassets.androidplatform.net";
    static final String ROD = "https://" + VAERT;
    static final String SITE = "https://maskinatlas.dk";

    private FrameLayout rod;
    private WebView web;
    // Tilbage-knappen fra Android 13 (OnBackInvokedCallback). Object, så ældre telefoner ikke skal kende klassen.
    private Object tilbage;
    private boolean tilbageAktiv;

    @Override
    protected void onCreate(Bundle gemt) {
        super.onCreate(gemt);
        // Testudgaven (npm run app) kan undersøges fra Chrome på pc'en (chrome://inspect); udgivelsen kan ikke.
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);

        rod = new FrameLayout(this);
        rod.setBackgroundColor(getColor(R.color.baggrund));
        lavWeb();
        if (Build.VERSION.SDK_INT >= 30) {
            // Kant til kant (fast fra Android 15): siden må ikke ligge under statuslinjen, kameraet,
            // navigationslinjen eller tastaturet, så rammen rykker den ind.
            getWindow().setDecorFitsSystemWindows(false);
            rod.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
                @Override
                public WindowInsets onApplyWindowInsets(View v, WindowInsets insets) {
                    Insets i = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                    v.setPadding(i.left, i.top, i.right, i.bottom);
                    return WindowInsets.CONSUMED;
                }
            });
        }
        setContentView(rod);

        if (Build.VERSION.SDK_INT >= 33) {
            tilbage = new OnBackInvokedCallback() {
                @Override
                public void onBackInvoked() {
                    web.goBack();
                }
            };
        }
        if (gemt == null || web.restoreState(gemt) == null) web.loadUrl(ROD + getString(R.string.start));
    }

    /** WebView'en, der viser siderne. Laves igen, hvis dens proces dør (se onRenderProcessGone). */
    void lavWeb() {
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.baggrund));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true); // temavalget og stofberegneren gemmer i localStorage
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setBuiltInZoomControls(true); // knib for at zoome i tabeller og diagrammer
        s.setDisplayZoomControls(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.setWebChromeClient(new WebChromeClient()); // alert() og confirm() bliver til dialoger
        web.setWebViewClient(new Klient());
        // Siden kan ikke hente filer i en WebView; den kalder MaskinatlasApp.gem i stedet (src/lib/svgbillede.ts).
        // Kun appens egne sider vises i WebView'en, alt andet åbner i browseren, så ingen fremmed side når den.
        web.addJavascriptInterface(new Bro(), "MaskinatlasApp");
        rod.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    }

    @Override
    protected void onDestroy() {
        rod.removeView(web);
        web.destroy();
        super.onDestroy();
    }

    @Override
    protected void onSaveInstanceState(Bundle ud) {
        super.onSaveInstanceState(ud);
        web.saveState(ud);
    }

    @Override
    protected void onPause() {
        super.onPause();
        web.onPause(); // 3D-modellerne holder op med at tegne, når appen ikke er fremme
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    /** Android 12 og ældre: tilbage går en side tilbage, og fra den første side lukker appen. */
    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    /**
     * Android 13 og nyere: appen tager kun tilbage-knappen, når der er en side at gå tilbage til. Ellers får
     * telefonen den, så den kan vise animationen tilbage til hjemmeskærmen.
     */
    void opdaterTilbage() {
        if (Build.VERSION.SDK_INT < 33) return;
        boolean kan = web.canGoBack();
        if (kan == tilbageAktiv) return;
        OnBackInvokedDispatcher d = getOnBackInvokedDispatcher();
        if (kan) d.registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, (OnBackInvokedCallback) tilbage);
        else d.unregisterOnBackInvokedCallback((OnBackInvokedCallback) tilbage);
        tilbageAktiv = kan;
    }

    class Klient extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!"https".equals(u.getScheme()) || !VAERT.equals(u.getHost())) return null;
            return svar(u.getPath());
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            if (!r.isForMainFrame()) return false;
            Uri u = r.getUrl();
            String vaert = u.getHost();
            String skema = u.getScheme() == null ? "" : u.getScheme().toLowerCase(Locale.ROOT);
            boolean http = skema.equals("https") || skema.equals("http");
            boolean egen = http && (VAERT.equals(vaert) || "maskinatlas.dk".equals(vaert) || "www.maskinatlas.dk".equals(vaert));
            if (!egen) {
                // Kun web-, mail- og telefonlinks sendes videre; file:, content:, intent: osv. ignoreres.
                if (http || skema.equals("mailto") || skema.equals("tel")) aabenUdenfor(u);
                return true;
            }
            String fil = fil(u.getPath());
            if (fil == null) {
                // Ikke med i appen: samme side på maskinatlas.dk i browseren.
                aabenUdenfor(Uri.parse(SITE).buildUpon().encodedPath(u.getEncodedPath())
                        .encodedQuery(u.getEncodedQuery()).encodedFragment(u.getEncodedFragment()).build());
                return true;
            }
            // En mappe skal have / til sidst, ellers peger sidens relative links et niveau for højt.
            String sti = u.getEncodedPath() == null || u.getEncodedPath().isEmpty() ? "/" : u.getEncodedPath();
            if (!fil.equals("site" + u.getPath()) && !sti.endsWith("/")) sti += "/";
            String ny = ROD + sti + (u.getEncodedQuery() != null ? "?" + u.getEncodedQuery() : "")
                    + (u.getEncodedFragment() != null ? "#" + u.getEncodedFragment() : "");
            if (ny.equals(u.toString())) return false;
            v.loadUrl(ny);
            return true;
        }

        @Override
        public void doUpdateVisitedHistory(WebView v, String url, boolean genindlaest) {
            opdaterTilbage();
        }

        /**
         * Sidens proces døde, fx fordi en stor 3D-model brugte al hukommelsen på en lille telefon. Uden dette lukker
         * hele appen; i stedet laves en ny WebView, der åbner samme side igen.
         */
        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail detalje) {
            if (v != web) return true;
            String url = v.getUrl();
            rod.removeView(v);
            v.destroy();
            lavWeb();
            opdaterTilbage();
            web.loadUrl(url != null && url.startsWith(ROD) ? url : ROD + getString(R.string.start));
            return true;
        }
    }

    /** Filen i assets til en adresse, eller null, hvis siden ikke er med i appen. /formler/ giver site/formler/index.html. */
    String fil(String sti) {
        if (sti == null || sti.isEmpty()) sti = "/";
        if (sti.contains("..")) return null;
        String fil = "site" + sti;
        if (sti.endsWith("/")) return findes(fil + "index.html") ? fil + "index.html" : null;
        if (findes(fil)) return fil;
        return findes(fil + "/index.html") ? fil + "/index.html" : null;
    }

    boolean findes(String fil) {
        try (InputStream in = getAssets().open(fil)) {
            return true;
        } catch (IOException e) {
            return false; // også når fil er en mappe
        }
    }

    /** Svaret på en forespørgsel fra siden: filen fra assets, eller 404-siden med status 404. */
    WebResourceResponse svar(String sti) {
        String fil = fil(sti);
        int status = 200;
        String grund = "OK";
        if (fil == null) {
            fil = "site/404.html";
            status = 404;
            grund = "Not Found";
        }
        try {
            String type = mime(fil);
            String tegnsaet = type.startsWith("text/") || type.equals("application/json") || type.equals("image/svg+xml") ? "utf-8" : null;
            return new WebResourceResponse(type, tegnsaet, status, grund, new HashMap<String, String>(), getAssets().open(fil));
        } catch (IOException e) {
            return null;
        }
    }

    static final Map<String, String> TYPER = new HashMap<>();
    static {
        String[][] typer = {
            {"html", "text/html"}, {"css", "text/css"}, {"js", "text/javascript"}, {"mjs", "text/javascript"},
            {"json", "application/json"}, {"wasm", "application/wasm"}, {"svg", "image/svg+xml"}, {"png", "image/png"},
            {"webp", "image/webp"}, {"jpg", "image/jpeg"}, {"jpeg", "image/jpeg"}, {"ico", "image/x-icon"},
            {"woff2", "font/woff2"}, {"woff", "font/woff"}, {"ttf", "font/ttf"}, {"txt", "text/plain"},
            {"xml", "application/xml"}, {"pdf", "application/pdf"},
        };
        for (String[] t : typer) TYPER.put(t[0], t[1]);
    }

    /** Filtypen ud fra endelsen. Pagefinds egne filer (.pf_meta, .pf_fragment osv.) er bare bytes. */
    static String mime(String fil) {
        int prik = fil.lastIndexOf('.');
        String type = prik < 0 ? null : TYPER.get(fil.substring(prik + 1).toLowerCase(Locale.ROOT));
        return type != null ? type : "application/octet-stream";
    }

    static final int GEM = 1;
    private byte[] venterPaaGem;

    /** Det, siden kan kalde som window.MaskinatlasApp. */
    class Bro {
        /** Gemmer en fil fra siden (fx vektordiagrammet som PNG) der, hvor brugeren vælger i telefonens gem-dialog. */
        @JavascriptInterface
        public void gem(String base64, final String navn, final String type) {
            final byte[] data;
            try {
                data = Base64.decode(base64, Base64.DEFAULT);
            } catch (IllegalArgumentException | OutOfMemoryError e) {
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        Toast.makeText(MainActivity.this, R.string.ikke_gemt, Toast.LENGTH_SHORT).show();
                    }
                });
                return;
            }
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    venterPaaGem = data;
                    Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                            .setType(type != null ? type : "application/octet-stream")
                            .putExtra(Intent.EXTRA_TITLE, navn != null ? navn : "maskinatlas");
                    try {
                        startActivityForResult(i, GEM);
                    } catch (ActivityNotFoundException e) {
                        venterPaaGem = null;
                        Toast.makeText(MainActivity.this, R.string.ikke_gemt, Toast.LENGTH_SHORT).show();
                    }
                }
            });
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    protected void onActivityResult(int kode, int resultat, Intent svar) {
        if (kode != GEM) return;
        byte[] data = venterPaaGem;
        venterPaaGem = null;
        if (resultat != RESULT_OK || svar == null || svar.getData() == null || data == null) return;
        try (OutputStream ud = getContentResolver().openOutputStream(svar.getData())) {
            if (ud == null) throw new IOException("ingen fil");
            ud.write(data);
            Toast.makeText(this, R.string.gemt, Toast.LENGTH_SHORT).show();
        } catch (IOException e) {
            Toast.makeText(this, R.string.ikke_gemt, Toast.LENGTH_SHORT).show();
        }
    }

    void aabenUdenfor(Uri u) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, u));
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, R.string.intet_program, Toast.LENGTH_SHORT).show();
        }
    }
}
