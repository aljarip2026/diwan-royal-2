package com.diwan.royal.app2;

import 【entity-android¦canonical_name=Android】.app.Activity;
import 【entity-android¦canonical_name=Android】.content.Context;
import 【entity-android¦canonical_name=Android】.os.Bundle;
import 【entity-android¦canonical_name=Android】.os.Environment;
import 【entity-android¦canonical_name=Android】.os.Handler;
import 【entity-android¦canonical_name=Android】.os.Looper;
import 【entity-android¦canonical_name=Android】.print.PrintAttributes;
import 【entity-android¦canonical_name=Android】.print.PrintDocumentAdapter;
import 【entity-android¦canonical_name=Android】.print.PrintManager;
import 【entity-android¦canonical_name=Android】.webkit.JavascriptInterface;
import 【entity-android¦canonical_name=Android】.webkit.WebView;
import 【entity-android¦canonical_name=Android】.webkit.WebViewClient;
import 【entity-android¦canonical_name=Android】.widget.Toast;
import com.getcapacitor.BridgeActivity;
import java.io.File;
import java.io.FileOutputStream;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // نأجل ربط الجسر 800ms حتى تجهز الـ WebView تماما - هذا هو سبب فشل البناء السابق
        new Handler(Looper.getMainLooper()).postDelayed(new Runnable() {
            @Override
            public void run() {
                try {
                    WebView wv = getBridge().getWebView();
                    if (wv != null) {
                        wv.addJavascriptInterface(new AndroidBridge(MainActivity.this), "AndroidBridge");
                    }
                } catch (Exception e) {
                    // لا نوقف التطبيق إذا فشل الجسر - الطباعة لها بديل في JS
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
                        final WebView printWebView = new WebView(activity);
                        printWebView.setWebViewClient(new WebViewClient() {
                            @Override
                            public void onPageFinished(WebView view, String url) {
                                try {
                                    PrintManager printManager = (PrintManager) activity.getSystemService(Context.PRINT_SERVICE);
                                    PrintDocumentAdapter adapter = view.createPrintDocumentAdapter("hesabati-report");
                                    PrintAttributes attrs = new PrintAttributes.Builder()
                                        .setMediaSize(PrintAttributes.MediaSize.A4)
                                        .setResolution(new PrintAttributes.Resolution("hesabati", "hesabati", 300, 300))
                                        .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                                        .build();
                                    printManager.print("كشف حساب - حساباتي", adapter, attrs);
                                    Toast.makeText(activity, "تم فتح صفحة الطباعة - اختر حفظ PDF", Toast.LENGTH_LONG).show();
                                } catch (Exception e) {
                                    Toast.makeText(activity, "تعذر فتح الطباعة", Toast.LENGTH_LONG).show();
                                }
                            }
                        });
                        printWebView.loadDataWithBaseURL(null,
                            "<html dir='rtl'><head><meta charset='utf-8'><style>"
                            + "body{font-family:sans-serif;direction:rtl;text-align:right;padding:16px}"
                            + "table{width:100%;border-collapse:collapse}"
                            + "th{background:#0A123C;color:#FFD700;padding:10px;font-size:14px}"
                            + "td{padding:9px;border-bottom:1px solid #ddd;text-align:center;font-size:13px}"
                            + ".report-head{text-align:center}"
                            + ".report-icon{width:64px;height:64px;border-radius:12px}"
                            + ".report-filters span{display:inline-block;background:#eee;padding:5px 10px;border-radius:20px;margin:3px;font-size:12px}"
                            + ".net-row td{background:#0A123C!important;color:#FFD700!important}"
                            + "</style></head><body>" + html + "</body></html>",
                            "text/html", "UTF-8", null);
                    } catch (Exception e) {
                        Toast.makeText(activity, "تعذر فتح الطباعة: " + e.getMessage(), Toast.LENGTH_LONG).show();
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
                        Toast.makeText(activity, "تعذر الحفظ: " + e.getMessage(), Toast.LENGTH_LONG).show();
                    }
                }
            });
        }
    }
}
