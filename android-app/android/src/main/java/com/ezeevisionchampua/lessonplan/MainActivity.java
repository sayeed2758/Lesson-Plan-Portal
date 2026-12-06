package com.ezeevisionchampua.lessonplan;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.SslErrorHandler;
import android.webkit.URLUtil;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;
import android.widget.Toast;
import android.net.http.SslError;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {
    private WebView webView;
    private FrameLayout root;
    private TextView offlineView;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private static final String PORTAL_HOST = "lessonplanportal.vercel.app";

    @SuppressLint({"SetJavaScriptEnabled", "JavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(Color.rgb(18, 63, 52));
        getWindow().setNavigationBarColor(Color.rgb(244, 241, 229));
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            getWindow().setDecorFitsSystemWindows(true);
        }

        root = new FrameLayout(this);
        webView = new WebView(this);
        offlineView = makeOfflineView();
        root.addView(webView, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT));
        root.addView(offlineView, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT));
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
        settings.setUserAgentString(settings.getUserAgentString() + " EZEEVisionAndroid/1.0");
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            settings.setSafeBrowsingEnabled(true);
        }

        CookieManager cookieManager = CookieManager.getInstance();
        cookieManager.setAcceptCookie(true);
        cookieManager.setAcceptThirdPartyCookies(webView, true);

        webView.addJavascriptInterface(new AndroidBridge(this), "AndroidBridge");
        webView.setWebChromeClient(new WebChromeClient());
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

                // The portal exports CSV through a browser Blob URL. Android DownloadManager
                // cannot download blob: URLs, so intercept CSV anchor clicks and pass the
                // generated file bytes to the native Android bridge instead.
                String csvBridgeScript = "(function(){try{" +
                        "if(window.__ezeeCsvBridgeInstalled || !window.AndroidBridge)return;" +
                        "window.__ezeeCsvBridgeInstalled=true;" +
                        "document.addEventListener('click',function(event){" +
                        "var anchor=event.target;" +
                        "while(anchor && anchor.tagName!=='A'){anchor=anchor.parentElement;}" +
                        "if(!anchor || !anchor.hasAttribute('download'))return;" +
                        "var fileName=anchor.getAttribute('download')||'ezee-vision-lesson-history.csv';" +
                        "var href=anchor.getAttribute('href')||'';" +
                        "if(!href.startsWith('blob:') || !fileName.toLowerCase().endsWith('.csv'))return;" +
                        "event.preventDefault();event.stopImmediatePropagation();" +
                        "fetch(href).then(function(response){return response.blob();}).then(function(blob){" +
                        "return new Promise(function(resolve,reject){var reader=new FileReader();" +
                        "reader.onload=function(){var result=String(reader.result||'');resolve(result.substring(result.indexOf(',')+1));};" +
                        "reader.onerror=reject;reader.readAsDataURL(blob);});" +
                        "}).then(function(base64){window.AndroidBridge.saveCsvBase64(fileName,base64,'text/csv');})" +
                        ".catch(function(){window.AndroidBridge.showMessage('CSV export could not be prepared. Please try again.');});" +
                        "},true);" +
                        "}catch(error){}})();";
                view.evaluateJavascript(csvBridgeScript, null);

                // WebView versions without Web Share API get a native Android share-sheet fallback.
                String bridgeScript = "(function(){try{" +
                        "if(window.AndroidBridge && !navigator.share){" +
                        "Object.defineProperty(navigator,'share',{configurable:true,value:async function(data){" +
                        "window.AndroidBridge.shareText(String((data&&data.text)||(data&&data.url)||''));return true;}});}" +
                        "if(window.AndroidBridge && (!navigator.clipboard || !navigator.clipboard.writeText)){" +
                        "Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async function(t){window.AndroidBridge.copyText(String(t));}});}" +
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
        if ((scheme.equals("https") || scheme.equals("http")) && host.equals(PORTAL_HOST)) {
            return false;
        }
        try {
            Intent intent = new Intent(Intent.ACTION_VIEW, uri);
            startActivity(intent);
        } catch (Exception e) {
            Toast.makeText(this, "No app found to open this link.", Toast.LENGTH_SHORT).show();
        }
        return true;
    }

    private void downloadFile(String url, String userAgent, String disposition, String mimeType) {
        try {
            // Blob-based CSV downloads are handled by saveCsvBase64 in AndroidBridge.
            if (url != null && url.startsWith("blob:")) {
                Toast.makeText(this, "Preparing file…", Toast.LENGTH_SHORT).show();
                return;
            }
            android.app.DownloadManager.Request request = new android.app.DownloadManager.Request(Uri.parse(url));
            request.setMimeType(mimeType);
            String cookie = CookieManager.getInstance().getCookie(url);
            if (cookie != null) request.addRequestHeader("Cookie", cookie);
            request.addRequestHeader("User-Agent", userAgent);
            request.setTitle(URLUtil.guessFileName(url, disposition, mimeType));
            request.setDescription("Downloading from EZEE VISION CHAMPUA");
            request.setNotificationVisibility(android.app.DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS,
                    URLUtil.guessFileName(url, disposition, mimeType));
            android.app.DownloadManager manager = (android.app.DownloadManager) getSystemService(DOWNLOAD_SERVICE);
            manager.enqueue(request);
            Toast.makeText(this, "Download started", Toast.LENGTH_SHORT).show();
        } catch (Exception e) {
            Toast.makeText(this, "Unable to start download: " + e.getMessage(), Toast.LENGTH_LONG).show();
        }
    }

    private TextView makeOfflineView() {
        TextView view = new TextView(this);
        view.setText("\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n  EZEE VISION CHAMPUA\n\n  Internet connection is required to open your Teacher Workspace.\n\n  TAP HERE TO RETRY");
        view.setTextColor(Color.rgb(18, 63, 52));
        view.setTextSize(18f);
        view.setGravity(android.view.Gravity.CENTER);
        view.setBackgroundColor(Color.rgb(244, 241, 229));
        view.setOnClickListener(v -> {
            view.setVisibility(View.GONE);
            webView.reload();
        });
        return view;
    }

    private void showOffline() {
        mainHandler.post(() -> offlineView.setVisibility(View.VISIBLE));
    }

    private void saveCsvToDownloads(String fileName, byte[] content, String mimeType) throws Exception {
        String safeName = fileName == null ? "lesson-history.csv" : fileName.replaceAll("[^A-Za-z0-9._-]", "_");
        if (!safeName.toLowerCase().endsWith(".csv")) safeName += ".csv";
        String folderName = "EZEE VISION CHAMPUA";
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            ContentValues values = new ContentValues();
            values.put(MediaStore.Downloads.DISPLAY_NAME, safeName);
            values.put(MediaStore.Downloads.MIME_TYPE, mimeType == null ? "text/csv" : mimeType);
            values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/" + folderName);
            values.put(MediaStore.Downloads.IS_PENDING, 1);
            Uri collection = MediaStore.Downloads.EXTERNAL_CONTENT_URI;
            Uri item = getContentResolver().insert(collection, values);
            if (item == null) throw new IllegalStateException("Could not create a Downloads file");
            try (OutputStream output = getContentResolver().openOutputStream(item)) {
                if (output == null) throw new IllegalStateException("Could not open the Downloads file");
                output.write(content);
                output.flush();
            } catch (Exception error) {
                getContentResolver().delete(item, null, null);
                throw error;
            }
            ContentValues publish = new ContentValues();
            publish.put(MediaStore.Downloads.IS_PENDING, 0);
            getContentResolver().update(item, publish, null, null);
        } else {
            File base = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
            if (base == null) throw new IllegalStateException("Downloads folder is unavailable");
            File folder = new File(base, folderName);
            if (!folder.exists() && !folder.mkdirs()) throw new IllegalStateException("Could not create Downloads folder");
            File outputFile = new File(folder, safeName);
            try (FileOutputStream output = new FileOutputStream(outputFile)) {
                output.write(content);
                output.flush();
            }
        }
    }

    public static class AndroidBridge {
        private final Activity activity;
        AndroidBridge(Activity activity) { this.activity = activity; }

        @JavascriptInterface
        public void saveCsvBase64(String fileName, String base64, String mimeType) {
            activity.runOnUiThread(() -> {
                try {
                    byte[] bytes = Base64.decode(base64, Base64.DEFAULT);
                    ((MainActivity) activity).saveCsvToDownloads(fileName, bytes, mimeType);
                    Toast.makeText(activity, "CSV saved in Downloads / EZEE VISION CHAMPUA", Toast.LENGTH_LONG).show();
                } catch (Exception error) {
                    Toast.makeText(activity, "CSV save failed: " + error.getMessage(), Toast.LENGTH_LONG).show();
                }
            });
        }

        @JavascriptInterface
        public void showMessage(String message) {
            activity.runOnUiThread(() -> Toast.makeText(activity, message, Toast.LENGTH_LONG).show());
        }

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
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        if (webView != null) webView.saveState(outState);
        super.onSaveInstanceState(outState);
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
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
        super.onDestroy();
    }
}
