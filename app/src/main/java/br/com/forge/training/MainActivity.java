package br.com.forge.training;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {
    private static final int IMPORT = 12;
    private static final int EXPORT = 13;
    private static final String HOME = "file:///android_asset/index.html";
    private static final int BACKGROUND = Color.rgb(16, 18, 15);
    private WebView web;
    private ValueCallback<Uri[]> picker;
    private java.io.File backupFile() { return new java.io.File(getCacheDir(), "pending-ryota-backup.json"); }

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        FrameLayout frame = new FrameLayout(this);
        frame.setBackgroundColor(BACKGROUND);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            frame.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets edges = insets.getInsets(WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(edges.left, edges.top, edges.right, edges.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        getWindow().setStatusBarColor(BACKGROUND);
        getWindow().setNavigationBarColor(BACKGROUND);
        web = new WebView(this);
        web.setBackgroundColor(BACKGROUND);
        frame.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(frame);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true);
        settings.setAllowUniversalAccessFromFileURLs(false);
        web.addJavascriptInterface(new Bridge(), "ForgeAndroid");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
            @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return true; }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (picker != null) picker.onReceiveValue(null);
                picker = callback;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("*/*").putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"application/json","text/plain","application/octet-stream"});
                try { startActivityForResult(intent, IMPORT); }
                catch (ActivityNotFoundException e) { picker.onReceiveValue(null); picker = null; message("Seletor de arquivos indisponível."); }
                return true;
            }
        });
        web.loadUrl(HOME);
    }

    public class Bridge {
        @JavascriptInterface public void exportBackup(String data) {
            runOnUiThread(() -> {
                try (java.io.FileOutputStream out = new java.io.FileOutputStream(backupFile())) {
                    out.write(data.getBytes(StandardCharsets.UTF_8));
                } catch (IOException e) { message("Não foi possível preparar o backup."); return; }
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("application/json").putExtra(Intent.EXTRA_TITLE, "ryota-workout-backup.json");
                try { startActivityForResult(intent, EXPORT); }
                catch (ActivityNotFoundException e) { backupFile().delete(); message("Seletor de arquivos indisponível."); }
            });
        }
    }
    @Override protected void onActivityResult(int req, int result, Intent data) {
        super.onActivityResult(req, result, data);
        if (req == IMPORT && picker != null) {
            picker.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
            picker = null;
        }
        if (req == EXPORT) {
            try {
                if (result == RESULT_OK && data != null && data.getData() != null) {
                    try (java.io.FileInputStream src = new java.io.FileInputStream(backupFile());
                         OutputStream dest = getContentResolver().openOutputStream(data.getData(), "wt")) {
                        if (dest == null) throw new IOException();
                        byte[] buffer = new byte[8192];
                        int count;
                        while ((count = src.read(buffer)) != -1) dest.write(buffer, 0, count);
                    }
                    message("Backup salvo.");
                }
            } catch (IOException | SecurityException e) { message("Não foi possível salvar o backup."); }
            finally { backupFile().delete(); }
        }
    }
    @Override public void onBackPressed() {
        web.evaluateJavascript("typeof ryotaBack === 'function' && ryotaBack()", handled -> {
            if (!"true".equals(handled)) super.onBackPressed();
        });
    }
    private void message(String text) { Toast.makeText(this, text, Toast.LENGTH_LONG).show(); }
}
