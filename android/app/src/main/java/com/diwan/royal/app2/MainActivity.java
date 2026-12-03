package com.diwan.royal.app2;

import android.app.DownloadManager;
import android.content.Context;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import com.getcapacitor.BridgeActivity;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends BridgeActivity {
    private WebView printWebView;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
    }

    @Override
    public void onStart() {
        super.onStart();
        try {
            WebView wv = getBridge().getWebView();
            if (wv != null) {
                wv.addJavascriptInterface(new AndroidBridge(this), "AndroidBridge");
                // هذا يخلي تحميل الملفات من المتصفح يشتغل
                wv.setDownloadListener((url, userAgent, contentDisposition, mimetype, contentLength) -> {
                    try {
                        DownloadManager.Request req = new DownloadManager.Request(Uri.parse(url));
                        req.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                        req.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, "حساباتي/backup.json");
                        ((DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE)).enqueue(req);
                        Toast.makeText(this, "تم حفظ النسخة في التنزيلات", Toast.LENGTH_LONG).show();
                    } catch (Exception e) {
                        Toast.makeText(this, "تعذر التحميل", Toast.LENGTH_LONG).show();
                    }
                });
            }
        } catch (Exception e) { }
    }

    public class AndroidBridge {
        private final Context ctx;
        AndroidBridge(Context c) { ctx = c; }

        @JavascriptInterface
        public void printReport(final String html) {
            runOnUiThread(() -> {
                try {
                    if (printWebView == null) {
                        printWebView = new WebView(ctx);
                        printWebView.setWebViewClient(new WebViewClient());
                        printWebView.getSettings().setJavaScriptEnabled(true);
                    }
                    printWebView.loadDataWithBaseURL(null, html, "text/html", "UTF-8", null);
                    printWebView.setWebViewClient(new WebViewClient() {
                        @Override
                        public void onPageFinished(WebView view, String url) {
                            try {
                                PrintManager pm = (PrintManager) ctx.getSystemService(Context.PRINT_SERVICE);
                                String jobName = "كشف_حساب_حساباتي";
                                PrintDocumentAdapter adapter = view.createPrintDocumentAdapter(jobName);
                                PrintAttributes attrs = new PrintAttributes.Builder()
                                        .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                                        .setResolution(new PrintAttributes.Resolution("pdf", "pdf", 300, 300))
                                        .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                                        .build();
                                pm.print(jobName, adapter, attrs);
                                Toast.makeText(ctx, "اختر: حفظ كـ PDF", Toast.LENGTH_LONG).show();
                            } catch (Exception e) {
                                Toast.makeText(ctx, "تعذر فتح الطباعة", Toast.LENGTH_LONG).show();
                            }
                        }
                    });
                } catch (Exception e) {
                    Toast.makeText(ctx, "تعذر فتح الطباعة", Toast.LENGTH_LONG).show();
                }
            });
        }

        @JavascriptInterface
        public void saveBackup(final String fileName, final String json) {
            runOnUiThread(() -> {
                try {
                    String name = (fileName == null || fileName.isEmpty()) ? "backup.json" : fileName;
                    byte[] data = json.getBytes(StandardCharsets.UTF_8);
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                        android.content.ContentValues values = new android.content.ContentValues();
                        values.put(android.provider.MediaStore.Downloads.DISPLAY_NAME, name);
                        values.put(android.provider.MediaStore.Downloads.MIME_TYPE, "application/json");
                        values.put(android.provider.MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/حساباتي");
                        Uri uri = getContentResolver().insert(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                        if (uri != null) {
                            try (OutputStream os = getContentResolver().openOutputStream(uri)) {
                                os.write(data);
                            }
                            Toast.makeText(ctx, "تم حفظ النسخة في: التنزيلات / حساباتي / " + name, Toast.LENGTH_LONG).show();
                            return;
                        }
                    }
                    File dir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "حساباتي");
                    if (!dir.exists()) dir.mkdirs();
                    File f = new File(dir, name);
                    try (FileOutputStream fos = new FileOutputStream(f)) { fos.write(data); }
                    Toast.makeText(ctx, "تم حفظ النسخة في: التنزيلات / حساباتي / " + name, Toast.LENGTH_LONG).show();
                } catch (Exception e) {
                    Toast.makeText(ctx, "تعذر حفظ النسخة", Toast.LENGTH_LONG).show();
                }
            });
        }
    }
}
