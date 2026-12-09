package br.com.forge.training;
import android.app.Activity;
import android.os.Bundle;
import android.content.Intent;
import android.webkit.*;
import android.view.ViewGroup;
import android.widget.Toast;
import java.io.*;
import java.nio.charset.StandardCharsets;
public class MainActivity extends Activity {
 WebView web; ValueCallback<android.net.Uri[]> picker; String pending;
 @Override public void onCreate(Bundle b){super.onCreate(b); web=new WebView(this); web.setLayoutParams(new ViewGroup.LayoutParams(-1,-1)); setContentView(web); web.getSettings().setJavaScriptEnabled(true); web.getSettings().setDomStorageEnabled(true); web.getSettings().setAllowFileAccess(false); web.getSettings().setAllowContentAccess(true); web.addJavascriptInterface(new Bridge(),"ForgeAndroid"); web.setWebViewClient(new WebViewClient(){@Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r){return true;}}); web.setWebChromeClient(new WebChromeClient(){@Override public boolean onShowFileChooser(WebView v,ValueCallback<android.net.Uri[]> cb,FileChooserParams p){if(picker!=null)picker.onReceiveValue(null);picker=cb;try{startActivityForResult(p.createIntent(),12);}catch(Exception e){picker.onReceiveValue(null);picker=null;}return true;}}); web.loadUrl("file:///android_asset/index.html"); }
 public class Bridge { @JavascriptInterface public void exportBackup(String data){runOnUiThread(()->{pending=data;Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT);i.setType("application/json");i.addCategory(Intent.CATEGORY_OPENABLE);i.putExtra(Intent.EXTRA_TITLE,"forge-backup.json");startActivityForResult(i,13);});} }
 @Override protected void onActivityResult(int req,int result,Intent data){super.onActivityResult(req,result,data);if(req==12&&picker!=null){picker.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result,data));picker=null;}if(req==13&&result==RESULT_OK&&data!=null&&pending!=null){try(OutputStream out=getContentResolver().openOutputStream(data.getData())){out.write(pending.getBytes(StandardCharsets.UTF_8));Toast.makeText(this,"Backup salvo",Toast.LENGTH_SHORT).show();}catch(Exception e){Toast.makeText(this,"Falha ao salvar backup",Toast.LENGTH_LONG).show();}pending=null;}}
}