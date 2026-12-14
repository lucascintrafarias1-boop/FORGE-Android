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
    private static final int VIDEO_IMPORT = 14;
    private static final long VIDEO_LIMIT = 2_000_000_000L;
    private static final String HOME = "file:///android_asset/index.html";
    private static final int BACKGROUND = Color.rgb(13, 13, 15);
    private WebView web;
    private View fullScreenVideo;
    private WebChromeClient.CustomViewCallback fullScreenCallback;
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
            @Override public void onShowCustomView(View view, CustomViewCallback callback) {
                if (fullScreenVideo != null) { callback.onCustomViewHidden(); return; }
                fullScreenVideo = view;
                fullScreenCallback = callback;
                frame.addView(view, new FrameLayout.LayoutParams(-1, -1));
                web.setVisibility(View.INVISIBLE);
            }
            @Override public void onHideCustomView() { closeFullScreen(); }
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

    private org.json.JSONArray personalVideos() {
        try { return new org.json.JSONArray(getPreferences(MODE_PRIVATE).getString("personalVideos","[]")); }
        catch (org.json.JSONException ex) { return new org.json.JSONArray(); }
    }
    private void storeVideos(org.json.JSONArray list) {
        getPreferences(MODE_PRIVATE).edit().putString("personalVideos",list.toString()).apply();
    }
    private void showVideoList() {
        org.json.JSONArray list=personalVideos();
        String[] names=new String[list.length()];
        long total=0;
        for(int i=0;i<list.length();i++){org.json.JSONObject v=list.optJSONObject(i); names[i]=v.optString("name");total+=v.optLong("bytes");}
        String title="Meus vídeos · "+String.format(java.util.Locale.US,"%.1f",total/1000000.0)+" MB / 2000 MB";
        new android.app.AlertDialog.Builder(this).setTitle(title).setItems(names,(dialog,index)-> {
            org.json.JSONObject v=list.optJSONObject(index);
            new android.app.AlertDialog.Builder(this).setTitle(v.optString("name"))
                .setPositiveButton("Assistir",(d,w)->{
                    Intent intent=new Intent(Intent.ACTION_VIEW).setDataAndType(Uri.parse(v.optString("uri")),"video/*").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    try{startActivity(intent);}catch(ActivityNotFoundException|SecurityException ex){message("Vídeo indisponível ou sem player compatível.");}
                }).setNeutralButton("Remover da lista",(d,w)->{
                    Uri uri=Uri.parse(v.optString("uri"));
                    try{getContentResolver().releasePersistableUriPermission(uri,Intent.FLAG_GRANT_READ_URI_PERMISSION);}catch(SecurityException ignored){}
                    list.remove(index);storeVideos(list);showVideoList();
                }).setNegativeButton("Cancelar",null).show();
        }).setPositiveButton("Adicionar vídeos",(d,w)->{
            Intent intent=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("video/*")
                .putExtra(Intent.EXTRA_ALLOW_MULTIPLE,true).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
            try{startActivityForResult(intent,VIDEO_IMPORT);}catch(ActivityNotFoundException ex){message("Seletor de vídeos indisponível.");}
        }).setNegativeButton("Fechar",null).show();
    }
    private void addVideo(Uri uri, org.json.JSONArray list) {
        if(uri==null||!"content".equals(uri.getScheme()))return;
        long total=0;
        for(int i=0;i<list.length();i++){org.json.JSONObject old=list.optJSONObject(i);if(uri.toString().equals(old.optString("uri")))return;total+=old.optLong("bytes");}
        try(android.database.Cursor c=getContentResolver().query(uri,new String[]{android.provider.OpenableColumns.DISPLAY_NAME,android.provider.OpenableColumns.SIZE},null,null,null)){
            if(c==null||!c.moveToFirst()||c.isNull(1)){message("Tamanho do arquivo indisponível.");return;}
            long bytes=c.getLong(1);
            if(bytes<=0||bytes>VIDEO_LIMIT-total){message("Limite de 2 GB da videoteca pessoal.");return;}
            String mime=getContentResolver().getType(uri);
            if(mime==null||!mime.startsWith("video/")){message("Selecione um arquivo de vídeo.");return;}
            getContentResolver().takePersistableUriPermission(uri,Intent.FLAG_GRANT_READ_URI_PERMISSION);
            org.json.JSONObject entry=new org.json.JSONObject();
            entry.put("name",c.getString(0));entry.put("uri",uri.toString());entry.put("bytes",bytes);list.put(entry);
        }catch(RuntimeException|org.json.JSONException ex){message("Não foi possível adicionar este vídeo.");}
    }

    public class Bridge {
        @JavascriptInterface public void personalVideoLibrary(){runOnUiThread(()->showVideoList());}
        @JavascriptInterface public void exportBackup(String data) {
            runOnUiThread(() -> {
                try (java.io.FileOutputStream out = new java.io.FileOutputStream(backupFile())) {
                    out.write(data.getBytes(StandardCharsets.UTF_8));
                } catch (IOException e) { message("Não foi possível preparar o backup."); return; }
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("application/json").putExtra(Intent.EXTRA_TITLE, "ryota-workout-9-1-backup.json");
                try { startActivityForResult(intent, EXPORT); }
                catch (ActivityNotFoundException e) { backupFile().delete(); message("Seletor de arquivos indisponível."); }
            });
        }
    }
    @Override protected void onActivityResult(int req, int result, Intent data) {
        super.onActivityResult(req, result, data);
        if(req==VIDEO_IMPORT && result==RESULT_OK && data!=null){
            org.json.JSONArray list=personalVideos();
            if(data.getClipData()!=null){for(int i=0;i<data.getClipData().getItemCount();i++)addVideo(data.getClipData().getItemAt(i).getUri(),list);}
            else addVideo(data.getData(),list);
            storeVideos(list);showVideoList();return;
        }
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
    private void closeFullScreen() {
        if (fullScreenVideo == null) return;
        FrameLayout frame = (FrameLayout)web.getParent();
        frame.removeView(fullScreenVideo);
        fullScreenVideo = null;
        web.setVisibility(View.VISIBLE);
        WebChromeClient.CustomViewCallback callback = fullScreenCallback;
        fullScreenCallback = null;
        if (callback != null) callback.onCustomViewHidden();
    }
    @Override public void onBackPressed() {
        if (fullScreenVideo != null) { closeFullScreen(); return; }
        web.evaluateJavascript("typeof ryotaBack === 'function' && ryotaBack()", handled -> {
            if (!"true".equals(handled)) super.onBackPressed();
        });
    }
    private void message(String text) { Toast.makeText(this, text, Toast.LENGTH_LONG).show(); }
}
