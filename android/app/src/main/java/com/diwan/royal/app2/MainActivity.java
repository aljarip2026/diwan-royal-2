package com.diwan.royal.app2;

import andro\u0069d.app.Activity;
import andro\u0069d.content.Context;
import andro\u0069d.os.Bundle;
import andro\u0069d.os.Environment;
import andro\u0069d.os.Handler;
import andro\u0069d.os.Looper;
import andro\u0069d.print.PrintAttributes;
import andro\u0069d.print.PrintDocumentAdapter;
import andro\u0069d.print.PrintManager;
import andro\u0069d.webkit.JavascriptInterface;
import andro\u0069d.webkit.WebView;
import andro\u0069d.webkit.WebViewClient;
import andro\u0069d.widget.Toast;
import com.getcapacitor.BridgeActivity;
import java.io.File;
import java.io.FileOutputStream;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        new Handler(Looper.getMainLooper()).postDelayed(new Runnable() {
            @Override
            public void run() {
                try {
                    WebView wv = getBridge().getWebView();
                    if (wv != null) {
                        wv.addJavascriptInterface(new AndroidBridge(MainActivity.this), "AndroidBridge");
                    }
                } catch (Exception e) {
                }
            }
        }, 800);
    }

    public static class AndroidBridge {
        Activity activity;
        AndroidBridge(Activity a) { activity = a; }

                @JavascriptInterface
        public void printReport(final String html) {
            activity.runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        // نثبت WebView مخفي داخل الشاشة - هذا هو السر: WebView غير مثبت ما يفتح قائمة الطباعة
                        final andro\u0069d.view.ViewGroup root = (andro\u0069d.view.ViewGroup) activity.getWindow().getDecorView();
                        final WebView printWebView = new WebView(activity);
                        printWebView.setLayoutParams(new andro\u0069d.view.ViewGroup.LayoutParams(1, 1));
                        root.addView(printWebView);
                        printWebView.setWebViewClient(new WebViewClient() {
                            @Override
                            public void onPageFinished(WebView view, String url) {
                                try {
                                    PrintManager printManager = (PrintManager) activity.getSystemService(Context.PRINT_SERVICE);
                                    PrintDocumentAdapter adapter = view.createPrintDocumentAdapter("hesabati-report");
                                    PrintAttributes attrs = new PrintAttributes.Builder()
                                        .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                                        .setResolution(new PrintAttributes.Resolution("hesabati", "hesabati", 300, 300))
                                        .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                                        .build();
                                    // هذا السطر هو اللي يفتح قائمة طباعة الهاتف - مثل صورتك الثانية
                                    printManager.print("كشف حساب - حساباتي", adapter, attrs);
                                } catch (Exception e) {
                                    Toast.makeText(activity, "تعذر فتح الطباعة", Toast.LENGTH_LONG).show();
                                }
                                // نحذف الـ WebView المخفي بعد الطباعة
                                new Handler(Looper.getMainLooper()).postDelayed(new Runnable() {
                                    @Override public void run() { try { root.removeView(printWebView); } catch (Exception e) {} }
                                }, 3000);
                            }
                        });
                        printWebView.loadDataWithBaseURL(null, html, "text/html", "UTF-8", null);
                    } catch (Exception e) {
                        Toast.makeText(activity, "تعذر فتح الطباعة", Toast.LENGTH_LONG).show();
                    }
                }
            });
        }

        @JavascriptInterface
        public void saveBackup(final String fileName, final String json) {
            activity.runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        File folder = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "حساباتي");
                        if (!folder.exists()) folder.mkdirs();
                        File file = new File(folder, fileName);
                        FileOutputStream fos = new FileOutputStream(file);
                        fos.write(json.getBytes("UTF-8"));
                        fos.close();
                        Toast.makeText(activity, "تم حفظ النسخة في: التنزيلات / حساباتي / " + fileName, Toast.LENGTH_LONG).show();
                    } catch (Exception e) {
                        Toast.makeText(activity, "تعذر الحفظ", Toast.LENGTH_LONG).show();
                    }
                }
            });
        }
    }
}
