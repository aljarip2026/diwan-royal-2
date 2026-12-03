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
    private WebView mainWv;
    private String lastUrl = null;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // نربط الجسر مرتين - مرة بعد 500ms ومرة بعد 1500ms عشان نضمن إنه مربوط قبل ما تضغط طباعة
        for (int delay : new int[]{500, 1500}) {
            new Handler(Looper.getMainLooper()).postDelayed(new Runnable() {
                @Override public void run() {
                    try {
                        mainWv = getBridge().getWebView();
                        if (mainWv != null) {
                            mainWv.addJavascriptInterface(new AndroidBridge(MainActivity.this), "AndroidBridge");
                        }
                    } catch (Exception e) {}
                }
            }, delay);
        }
    }

    public static class AndroidBridge {
        Activity activity;
        AndroidBridge(Activity a) { activity = a; }

        @JavascriptInterface
        public void printReport(final String html) {
            activity.runOnUiThread(new Runnable() {
                @Override public void run() {
                    try {
                        final MainActivity ma = (MainActivity) activity;
                        final WebView wv = ma.mainWv;
                        if (wv == null) {
                            Toast.makeText(activity, "WebView غير جاهز - حاول مرة ثانية", Toast.LENGTH_SHORT).show();
                            return;
                        }
                        // نحفظ الصفحة الحالية عشان نرجع لها بعد الطباعة
                        ma.lastUrl = wv.getUrl();
                        // نثبت مستمع الطباعة مرة واحدة
                        wv.setWebViewClient(new WebViewClient() {
                            @Override public void onPageFinished(WebView view, String url) {
                                // ننتظر 800ms حتى ترتسم الصفحة البيضاء تماما
                                new Handler(Looper.getMainLooper()).postDelayed(new Runnable() {
                                    @Override public void run() {
                                        try {
                                            PrintManager pm = (PrintManager) activity.getSystemService(Context.PRINT_SERVICE);
                                            PrintDocumentAdapter adapter = view.createPrintDocumentAdapter("hesabati-report");
                                            PrintAttributes attrs = new PrintAttributes.Builder()
                                                .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                                                .setResolution(new PrintAttributes.Resolution("hesabati", "hesabati", 300, 300))
                                                .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                                                .build();
                                            // هذا هو السطر اللي يفتح قائمة طباعة الهاتف - Save as PDF
                                            pm.print("كشف حساب - حساباتي", adapter, attrs);
                                            Toast.makeText(activity, "تم فتح قائمة الطباعة", Toast.LENGTH_SHORT).show();
                                            // نرجع للتطبيق بعد 3 ثواني
                                            new Handler(Looper.getMainLooper()).postDelayed(new Runnable() {
                                                @Override public void run() {
                                                    try {
                                                        if (ma.lastUrl != null) view.loadUrl(ma.lastUrl);
                                                        else view.goBack();
                                                    } catch (Exception e) {}
                                                }
                                            }, 3000);
                                        } catch (Exception e) {
                                            Toast.makeText(activity, "تعذر فتح الطباعة", Toast.LENGTH_LONG).show();
                                        }
                                    }
                                }, 800);
                            }
                        });
                        // نحمل نسخة التقرير البيضاء في نفس WebView التطبيق - عشان الطباعة تفتح
                        wv.loadDataWithBaseURL(null, html, "text/html", "UTF-8", null);
                    } catch (Exception e) {
                        Toast.makeText(activity, "تعذر فتح الطباعة", Toast.LENGTH_LONG).show();
                    }
                }
            });
        }

        @JavascriptInterface
        public void saveBackup(final String fileName, final String json) {
            activity.runOnUiThread(new Runnable() {
                @Override public void run() {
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
