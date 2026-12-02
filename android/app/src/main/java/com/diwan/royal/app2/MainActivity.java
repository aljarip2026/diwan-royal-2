package com.diwan.royal.app2;

import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.content.Context;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // نربط جسر الطباعة بعد ما يجهز WebView
        getBridge().addWebViewListener(new com.getcapacitor.Bridge.WebViewListener() {
            @Override
            public void onPageFinished(WebView webView) {
                webView.addJavascriptInterface(new PrintBridge(MainActivity.this, webView), "AndroidPrint");
            }
        });
    }

    public static class PrintBridge {
        private Context ctx;
        private WebView webView;
        public PrintBridge(Context c, WebView w){ ctx = c; webView = w; }

        @JavascriptInterface
        public void print(final String html) {
            webView.post(new Runnable() {
                @Override
                public void run() {
                    // ننشئ WebView خفي للطباعة فقط
                    WebView printView = new WebView(ctx);
                    printView.loadDataWithBaseURL(null, html, "text/html", "UTF-8", null);
                    printView.setWebViewClient(new android.webkit.WebViewClient() {
                        @Override
                        public void onPageFinished(WebView view, String url) {
                            PrintManager pm = (PrintManager) ctx.getSystemService(Context.PRINT_SERVICE);
                            PrintDocumentAdapter adapter = view.createPrintDocumentAdapter("حساباتي-كشف-حساب");
                            PrintAttributes attrs = new PrintAttributes.Builder()
                                .setMediaSize(PrintAttributes.MediaSize.A4)
                                .setResolution(new PrintAttributes.Resolution("pdf", "pdf", 300, 300))
                                .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                                .build();
                            pm.print("حساباتي - كشف حساب", adapter, attrs);
                        }
                    });
                }
            });
        }
    }
}
