package dev.cileme;

import android.app.*;
import android.content.*;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.security.MessageDigest;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicBoolean;
import static java.nio.charset.StandardCharsets.UTF_8;
import org.json.JSONObject;

public class Main extends Activity {
    private static final String SHA = "91cb2811aebb47ac916aa619d27d4cdd7f4143106b7917accb8ead4cd7f5cbd9";
    private static final ExecutorService jobs = Executors.newSingleThreadExecutor();
    private static final AtomicBoolean busy = new AtomicBoolean();
    private WebView web;
    private volatile boolean english;
    private String local(String zh,String en){return english ? en : zh;}
    private File model;
    private static native byte[] infer(String path, byte[] prompt);

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        model = new File(getFilesDir(), "spark.gguf");
        web = new WebView(this);
        web.setOnApplyWindowInsetsListener((view,insets)->{
            view.setPadding(0,insets.getSystemWindowInsetTop(),0,insets.getSystemWindowInsetBottom());
            return insets.consumeSystemWindowInsets();
        });
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setBlockNetworkLoads(true);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r){ return true; }
        });
        web.addJavascriptInterface(new Bridge(), "Cileme");
        web.loadUrl("file:///android_asset/index.html");
    }

    private void js(String script) {
        runOnUiThread(()->{ if (!isDestroyed()) web.evaluateJavascript(script, null); });
    }

    public final class Bridge {
        @JavascriptInterface public void language(boolean en){english=en;}
        @JavascriptInterface public boolean ready(){ return model.isFile(); }
        @JavascriptInterface public String status(){
            if (busy.get()) return local("正在处理，请保持应用开启…","Working\u2026 Keep the app open.");
            return ready() ? local("Spark-X2.6-4B · 仅在手机上生成","Spark-X2.6-4B \u00b7 Runs on this phone") :
                local("当前使用本地语料。可导入官方 Spark-X2.6-4B-Q4_K_M.gguf，需另留约 4 GB 空间。","Offline drafts. Import Spark-X2.6-4B-Q4_K_M.gguf for on-device AI. Allow 4 GB of extra space.");
        }
        @JavascriptInterface public void pick(){
            if(!busy.get()) runOnUiThread(()->startActivityForResult(
                new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), 1));
        }
        @JavascriptInterface public void remove(){
            runOnUiThread(()->new AlertDialog.Builder(Main.this).setMessage(local("移除应用内的模型副本？原文件将保留。","Remove the app\u2019s copy of the model? The original file will stay on your phone."))
                .setNegativeButton(local("取消","Cancel"), null).setPositiveButton(local("移除","Remove"),(d,i)->{
                    if (!busy.get() && !model.delete()) toast(local("移除失败","Couldn\u2019t remove the model"));
                    js("refreshModel()");
                }).show());
        }
        @JavascriptInterface public void generate(String mode,String quote){
            if(!busy.compareAndSet(false,true)){js("finishReply('')");return;}
            jobs.execute(()->{
                String answer="";
                try {
                    String style;
                    switch(mode){
                        case "yy": style=local("用两句轻松的反讽回应，表面赞同，点出矛盾。","Respond with one dry, witty line of workplace sarcasm."); break;
                        case "mad": style=local("用夸张的排比句吐槽，荒诞好笑，限五句。","Write a comically exaggerated private rant in three lines. No threats."); break;
                        case "letter": style=local("写一封简短的辞职信，称呼用尊敬的领导，勿编造姓名，含称呼、离职意愿、交接和匿名落款。","Draft a short resignation email offering a handover. Sign off as [Your name]."); break;
                        default: style=local("先问清哪个任务最优先，再协商范围和时间。不要直接答应加班或承诺全部交付。限三句。","Ask which task comes first and negotiate scope or timing. Do not agree to overtime. Two short sentences.");
                    }
                    String prompt="<｜start▁of▁sentence｜><|System|>\n"
                        +local("你是职场嘴替。直接用简体中文写回复，不解释，不辱骂。","Write in English as an employee replying to a manager. Output only the draft. No invented names or dates. ")
                        +style+"<｜end▁of▁sentence｜><｜start▁of▁sentence｜><|User|>"
                        +(quote.isEmpty()?local("写一封通用辞职信","Draft my resignation."):quote.replace("<","＜"))
                        +"<｜end▁of▁sentence｜><｜start▁of▁sentence｜><|Bot|></think>";
                    System.loadLibrary("cileme");
                    answer=new String(infer(model.getPath(),prompt.getBytes(UTF_8)),UTF_8).trim();
                } catch(Exception | LinkageError error){ toast(local("模型加载失败","Couldn\u2019t load the model")); }
                finally { busy.set(false); js("finishReply("+JSONObject.quote(answer)+");refreshModel()"); }
            });
        }
        @JavascriptInterface public void copy(String text){
            runOnUiThread(()->getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText(local("辞了么","Quit Yet?"),text)));
        }
        @JavascriptInterface public boolean save(String png){
            ContentValues v=new ContentValues();
            v.put("display_name","cileme-"+System.currentTimeMillis()+".png");
            v.put("mime_type","image/png");
            v.put("is_pending",1);
            ContentResolver cr=getContentResolver();
            Uri uri=null;
            try {
                uri=cr.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI,v);
                try(OutputStream out=cr.openOutputStream(uri)){ out.write(android.util.Base64.decode(png,0)); }
                v.clear();v.put("is_pending",0);
                cr.update(uri,v,null,null);
                return true;
            } catch(Exception e){ if(uri!=null)cr.delete(uri,null,null); return false; }
        }
    }

    private void toast(String message){
        runOnUiThread(()->Toast.makeText(this,message,Toast.LENGTH_LONG).show());
    }

    @Override protected void onActivityResult(int code,int result,Intent data){
        super.onActivityResult(code,result,data);
        if(code!=1 || result!=RESULT_OK || data==null || !busy.compareAndSet(false,true))return;
        js("refreshModel()");
        jobs.execute(()->{
            File temp=new File(getFilesDir(),"model.part");
            try {
                MessageDigest digest=MessageDigest.getInstance("SHA-256");
                try(InputStream in=getContentResolver().openInputStream(data.getData());
                    OutputStream out=new FileOutputStream(temp)){
                    byte[] buf=new byte[262144];
                    int n;
                    while((n=in.read(buf))!=-1){
                        if(temp.length()+n>3543441312L)throw new IOException();
                        digest.update(buf,0,n);
                        out.write(buf,0,n);
                    }
                }
                StringBuilder hash=new StringBuilder();
                for(byte b:digest.digest())hash.append(String.format("%02x",b&255));
                if(!SHA.equals(hash.toString()))toast(local("文件校验不符，请选择指定版本的完整 GGUF","Checksum mismatch. Select the complete GGUF listed in the app."));
                else if(!temp.renameTo(model))throw new IOException();
                else toast(local("模型已就绪","Model ready"));
            }catch(Exception e){toast(local("导入失败，请检查文件和可用空间","Import failed. Check the file and free space."));}
            finally {temp.delete();busy.set(false);js("refreshModel()");}
        });
    }

    @Override protected void onDestroy(){web.destroy();super.onDestroy();}
}
