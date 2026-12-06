# Keep the JavaScript bridge methods exposed to WebView.
-keepclassmembers class com.ezeevisionchampua.lessonplan.MainActivity$AndroidBridge {
    @android.webkit.JavascriptInterface <methods>;
}
