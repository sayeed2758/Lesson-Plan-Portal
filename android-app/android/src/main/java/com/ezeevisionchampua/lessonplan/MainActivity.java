package com.ezeevisionchampua.lessonplan;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.util.Base64;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.SslErrorHandler;
import android.webkit.URLUtil;
import android.webkit.WebChromeClient;
import android.webkit.ValueCallback;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;
import android.widget.Toast;
import android.net.http.SslError;

import java.io.OutputStream;
import java.io.File;
import java.io.FileOutputStream;
import androidx.core.content.FileProvider;
import java.util.ArrayList;

public class MainActivity extends Activity {
    private static final int REQUEST_SAVE_CSV = 7401;
    private static final int REQUEST_PICK_CSV = 7402;
    private static final String PORTAL_HOST = "lessonplanportal.vercel.app";

    private WebView webView;
    private FrameLayout root;
    private TextView offlineView;
    private byte[] pendingCsvBytes;
    private ValueCallback<Uri[]> pendingFileChooser;
    private String pendingCsvName = "EZEE-VISION-lesson-history.csv";
    private final ArrayList<WebView> activePrintViews = new ArrayList<>();
    private final Handler mainHandler = new Handler(Looper.getMainLooper());

    @SuppressLint({"SetJavaScriptEnabled", "JavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Keep web content inside Android's safe area so status/navigation bars
        // never overlap the portal header or the bottom controls.
        getWindow().setStatusBarColor(Color.rgb(244, 241, 229));
        getWindow().setNavigationBarColor(Color.rgb(244, 241, 229));
        int systemUi = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) systemUi |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
        getWindow().getDecorView().setSystemUiVisibility(systemUi);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) getWindow().setDecorFitsSystemWindows(true);

        root = new FrameLayout(this);
        webView = new WebView(this);
        offlineView = makeOfflineView();
        root.addView(webView, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        root.addView(offlineView, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        offlineView.setVisibility(View.GONE);
        setContentView(root);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setLoadsImagesAutomatically(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(true);
        settings.setTextZoom(100);
        settings.setUserAgentString(settings.getUserAgentString() + " EZEEVisionAndroid/1.1");
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) settings.setSafeBrowsingEnabled(true);

        CookieManager cookieManager = CookieManager.getInstance();
        cookieManager.setAcceptCookie(true);
        cookieManager.setAcceptThirdPartyCookies(webView, true);

        webView.addJavascriptInterface(new AndroidBridge(this), "AndroidBridge");
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> filePathCallback,
                                             FileChooserParams fileChooserParams) {
                if (pendingFileChooser != null) pendingFileChooser.onReceiveValue(null);
                pendingFileChooser = filePathCallback;
                try {
                    Intent chooserIntent = fileChooserParams.createIntent();
                    startActivityForResult(chooserIntent, REQUEST_PICK_CSV);
                    return true;
                } catch (Exception e) {
                    pendingFileChooser = null;
                    filePathCallback.onReceiveValue(null);
                    Toast.makeText(MainActivity.this, "Could not open the file picker.", Toast.LENGTH_LONG).show();
                    return false;
                }
            }
        });
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return handleNavigation(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return handleNavigation(Uri.parse(url));
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                offlineView.setVisibility(View.GONE);
                String bridgeScript = "(function(){try{" +
                        "if(window.AndroidBridge && !navigator.share){" +
                        "Object.defineProperty(navigator,'share',{configurable:true,value:async function(data){" +
                        "window.AndroidBridge.shareText(String((data&&data.text)||(data&&data.url)||''));return true;}});}" +
                        "if(window.AndroidBridge && (!navigator.clipboard || !navigator.clipboard.writeText)){" +
                        "Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async function(t){window.AndroidBridge.copyText(String(t));}}});}" +
                        "}catch(e){}})();";
                view.evaluateJavascript(bridgeScript, null);
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                super.onReceivedError(view, request, error);
                if (request.isForMainFrame()) showOffline();
            }

            @Override
            public void onReceivedSslError(WebView view, SslErrorHandler handler, SslError error) {
                handler.cancel();
                showOffline();
            }
        });

        webView.setDownloadListener((url, userAgent, contentDisposition, mimeType, contentLength) ->
                downloadFile(url, userAgent, contentDisposition, mimeType));

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
            webView.loadUrl(BuildConfig.PORTAL_URL);
        }
    }

    private boolean handleNavigation(Uri uri) {
        String scheme = uri.getScheme() == null ? "" : uri.getScheme().toLowerCase();
        String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase();
        if ((scheme.equals("https") || scheme.equals("http")) && host.equals(PORTAL_HOST)) return false;
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, uri));
        } catch (Exception e) {
            Toast.makeText(this, "No app found to open this link.", Toast.LENGTH_SHORT).show();
        }
        return true;
    }

    private void downloadFile(String url, String userAgent, String disposition, String mimeType) {
        try {
            android.app.DownloadManager.Request request = new android.app.DownloadManager.Request(Uri.parse(url));
            request.setMimeType(mimeType);
            String cookie = CookieManager.getInstance().getCookie(url);
            if (cookie != null) request.addRequestHeader("Cookie", cookie);
            request.addRequestHeader("User-Agent", userAgent);
            request.setTitle(URLUtil.guessFileName(url, disposition, mimeType));
            request.setDescription("Downloading from EZEE VISION CHAMPUA");
            request.setNotificationVisibility(android.app.DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            request.setDestinationInExternalPublicDir(android.os.Environment.DIRECTORY_DOWNLOADS,
                    URLUtil.guessFileName(url, disposition, mimeType));
            android.app.DownloadManager manager = (android.app.DownloadManager) getSystemService(DOWNLOAD_SERVICE);
            manager.enqueue(request);
            Toast.makeText(this, "Download started", Toast.LENGTH_SHORT).show();
        } catch (Exception e) {
            Toast.makeText(this, "Unable to start download.", Toast.LENGTH_LONG).show();
        }
    }

    private void beginCsvSave(String fileName, String base64Content) {
        try {
            pendingCsvBytes = Base64.decode(base64Content, Base64.DEFAULT);
            pendingCsvName = safeFileName(fileName);
            Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
            intent.addCategory(Intent.CATEGORY_OPENABLE);
            intent.setType("text/csv");
            intent.putExtra(Intent.EXTRA_TITLE, pendingCsvName);
            startActivityForResult(intent, REQUEST_SAVE_CSV);
        } catch (Exception e) {
            pendingCsvBytes = null;
            Toast.makeText(this, "Could not open the CSV save window.", Toast.LENGTH_LONG).show();
        }
    }

    private void beginPdfShare(String fileName, String base64Content) {
        try {
            byte[] pdfBytes = Base64.decode(base64Content, Base64.DEFAULT);
            File folder = new File(getCacheDir(), "shared_pdfs");
            if (!folder.exists() && !folder.mkdirs()) throw new IllegalStateException("Unable to prepare PDF share folder.");
            String cleanName = fileName == null ? "EZEE-VISION-attendance.pdf" : fileName.replaceAll("[^A-Za-z0-9._-]", "-");
            if (!cleanName.toLowerCase().endsWith(".pdf")) cleanName += ".pdf";
            File pdfFile = new File(folder, cleanName);
            try (FileOutputStream output = new FileOutputStream(pdfFile)) { output.write(pdfBytes); output.flush(); }
            Uri contentUri = FileProvider.getUriForFile(this, getPackageName() + ".fileprovider", pdfFile);
            Intent send = new Intent(Intent.ACTION_SEND);
            send.setType("application/pdf");
            send.putExtra(Intent.EXTRA_STREAM, contentUri);
            send.putExtra(Intent.EXTRA_TITLE, cleanName);
            send.setClipData(ClipData.newUri(getContentResolver(), cleanName, contentUri));
            send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivity(Intent.createChooser(send, "Share Attendance PDF"));
        } catch (Exception e) {
            Toast.makeText(this, "Could not share the attendance PDF: " + e.getMessage(), Toast.LENGTH_LONG).show();
        }
    }

    private String safeFileName(String name) {
        String clean = name == null ? "EZEE-VISION-lesson-history.csv" : name.replaceAll("[^A-Za-z0-9._-]", "-");
        if (!clean.toLowerCase().endsWith(".csv")) clean += ".csv";
        return clean;
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQUEST_PICK_CSV) {
            if (pendingFileChooser != null) {
                Uri selected = (resultCode == RESULT_OK && data != null) ? data.getData() : null;
                pendingFileChooser.onReceiveValue(selected == null ? null : new Uri[]{selected});
                pendingFileChooser = null;
            }
            return;
        }
        if (requestCode != REQUEST_SAVE_CSV) return;
        if (resultCode == RESULT_OK && data != null && data.getData() != null && pendingCsvBytes != null) {
            try (OutputStream output = getContentResolver().openOutputStream(data.getData())) {
                if (output == null) throw new IllegalStateException("Could not open the selected file location.");
                output.write(pendingCsvBytes);
                output.flush();
                Toast.makeText(this, "CSV saved successfully.", Toast.LENGTH_LONG).show();
            } catch (Exception e) {
                Toast.makeText(this, "CSV could not be saved: " + e.getMessage(), Toast.LENGTH_LONG).show();
            }
        } else {
            Toast.makeText(this, "CSV save cancelled.", Toast.LENGTH_SHORT).show();
        }
        pendingCsvBytes = null;
    }

    private void printHtmlDocument(String title, String html) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.KITKAT) {
            Toast.makeText(this, "Printing is not supported on this Android version.", Toast.LENGTH_LONG).show();
            return;
        }
        try {
            WebView printView = new WebView(this);
            printView.getSettings().setJavaScriptEnabled(false);
            activePrintViews.add(printView);
            printView.setWebViewClient(new WebViewClient() {
                private boolean started = false;
                @Override
                public void onPageFinished(WebView view, String url) {
                    if (started) return;
                    started = true;
                    try {
                        PrintManager printManager = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                        PrintDocumentAdapter adapter = view.createPrintDocumentAdapter(title);
                        PrintAttributes attributes = new PrintAttributes.Builder()
                                .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                                .setResolution(new PrintAttributes.Resolution("ezeevision300", "EZEE VISION 300 DPI", 300, 300))
                                .setMinMargins(new PrintAttributes.Margins(250, 250, 250, 250))
                                .build();
                        printManager.print(title, adapter, attributes);
                        Toast.makeText(MainActivity.this, "A4 print preview opened.", Toast.LENGTH_SHORT).show();
                    } catch (Exception e) {
                        Toast.makeText(MainActivity.this, "Could not open Android print preview: " + e.getMessage(), Toast.LENGTH_LONG).show();
                    }
                }
            });
            printView.loadDataWithBaseURL("https://lessonplanportal.vercel.app/", html, "text/html", "UTF-8", null);
        } catch (Exception e) {
            Toast.makeText(this, "Could not prepare the A4 diary for printing.", Toast.LENGTH_LONG).show();
        }
    }

    private TextView makeOfflineView() {
        TextView view = new TextView(this);
        view.setText("\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n  EZEE VISION CHAMPUA\n\n  Internet connection is required to open your Teacher Workspace.\n\n  TAP HERE TO RETRY");
        view.setTextColor(Color.rgb(18, 63, 52));
        view.setTextSize(18f);
        view.setGravity(android.view.Gravity.CENTER);
        view.setBackgroundColor(Color.rgb(244, 241, 229));
        view.setOnClickListener(v -> { view.setVisibility(View.GONE); webView.reload(); });
        return view;
    }

    private void showOffline() { mainHandler.post(() -> offlineView.setVisibility(View.VISIBLE)); }

    public static class AndroidBridge {
        private final MainActivity activity;
        AndroidBridge(MainActivity activity) { this.activity = activity; }

        @JavascriptInterface
        public void shareText(String text) {
            activity.runOnUiThread(() -> {
                Intent send = new Intent(Intent.ACTION_SEND);
                send.setType("text/plain");
                send.putExtra(Intent.EXTRA_TEXT, text == null ? "" : text);
                activity.startActivity(Intent.createChooser(send, "Share class update"));
            });
        }

        @JavascriptInterface
        public void copyText(String text) {
            activity.runOnUiThread(() -> {
                ClipboardManager clipboard = (ClipboardManager) activity.getSystemService(Context.CLIPBOARD_SERVICE);
                clipboard.setPrimaryClip(ClipData.newPlainText("Class update", text == null ? "" : text));
                Toast.makeText(activity, "Copied to clipboard", Toast.LENGTH_SHORT).show();
            });
        }

        @JavascriptInterface
        public void saveCsv(String fileName, String base64Content) {
            activity.runOnUiThread(() -> activity.beginCsvSave(fileName, base64Content));
        }

        @JavascriptInterface
        public void sharePdf(String fileName, String base64Content) {
            activity.runOnUiThread(() -> activity.beginPdfShare(fileName, base64Content));
        }

        @JavascriptInterface
        public void printHtml(String title, String html) {
            activity.runOnUiThread(() -> activity.printHtmlDocument(
                    title == null ? "EZEE VISION CHAMPUA Diary" : title,
                    html == null ? "" : html));
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        if (webView != null) webView.saveState(outState);
        super.onSaveInstanceState(outState);
    }

    @Override
    public void onBackPressed() {
        if (webView == null) {
            super.onBackPressed();
            return;
        }
        // Let the web app close an open dialog or return from Attendance/Teacher Portal
        // before the Android activity navigates backward or exits.
        webView.evaluateJavascript(
                "(function(){try{return !!(window.EVApp && window.EVApp.handleBack && window.EVApp.handleBack());}catch(e){return false;}})()",
                value -> {
                    if (!"true".equals(value)) {
                        if (webView != null && webView.canGoBack()) webView.goBack();
                        else super.onBackPressed();
                    }
                });
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.removeJavascriptInterface("AndroidBridge");
            webView.stopLoading();
            webView.loadUrl("about:blank");
            webView.destroy();
            webView = null;
        }
        for (WebView printView : activePrintViews) {
            try { printView.stopLoading(); printView.destroy(); } catch (Exception ignored) { }
        }
        activePrintViews.clear();
        super.onDestroy();
    }
}
