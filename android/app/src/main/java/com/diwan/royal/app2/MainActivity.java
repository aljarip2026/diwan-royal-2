package com.diwan.royal.app2;

import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.content.Context;
import android.content.ContentValues;
import android.net.Uri;
import android.os.Environment;
import android.provider.MediaStore;
import com.getcapacitor.BridgeActivity;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        try {
            WebView w = getBridge().getWebView();
            if (w != null) {
                w.addJavascriptInterface(new PrintBridge(this, w), "AndroidPrint");
                w.addJavascriptInterface(new BackupBridge(this), "AndroidBackup");
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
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
                    WebView printView = new WebView(ctx);
                    printView.loadDataWithBaseURL(null, html, "text/html", "UTF-8", null);
                    printView.setWebViewClient(new WebViewClient() {
                        @Override
                        public void onPageFinished(WebView view, String url) {
                            PrintManager pm = (PrintManager) ctx.getSystemService(Context.PRINT_SERVICE);
                            PrintDocumentAdapter adapter = view.createPrintDocumentAdapter("hesabati-kashf");
                            PrintAttributes attrs = new PrintAttributes.Builder()
                                .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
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

    public static class BackupBridge {
        private Context ctx;
        public BackupBridge(Context c){ ctx = c; }
        @JavascriptInterface
        public String saveBackup(String json, String fileName) {
            try {
                ContentValues values = new ContentValues();
                values.put(MediaStore.Downloads.DISPLAY_NAME, fileName);
                values.put(MediaStore.Downloads.MIME_TYPE, "application/json");
                values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/حساباتي");
                Uri uri = ctx.getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                if (uri == null) return "fail";
                OutputStream out = ctx.getContentResolver().openOutputStream(uri);
                out.write(json.getBytes(StandardCharsets.UTF_8));
                out.close();
                return "ok";
            } catch (Exception e) {
                e.printStackTrace();
                return "fail:" + e.getMessage();
            }
        }
    }
}
