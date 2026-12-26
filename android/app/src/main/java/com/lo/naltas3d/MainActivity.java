package com.lo.naltas3d;

import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;
import java.util.Locale;

public class MainActivity extends BridgeActivity {
    private static final float TAXA_PADRAO = 0.76f;
    private static final float PITCH_PADRAO = 0.98f;
    private static final long PAUSA_LATIM_MS = 480L;

    private TextToSpeech tts;
    private volatile boolean ttsPronto = false;
    private volatile float taxaAtual = TAXA_PADRAO;
    private String textoPendentePt = null;
    private String textoPendenteLa = null;
    private float taxaPendente = TAXA_PADRAO;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        inicializarTTS();

        WebView webView = getBridge() != null ? getBridge().getWebView() : null;
        if (webView != null) {
            WebSettings settings = webView.getSettings();
            settings.setDomStorageEnabled(true);
            settings.setDatabaseEnabled(true);
            settings.setMediaPlaybackRequiresUserGesture(false);
            webView.addJavascriptInterface(new AndroidTTSInterface(), "AndroidNativeTTS");
        }

        // Intercepta o botão físico/gesto Voltar do Android para fechar modais/gavetas antes de sair
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView wv = getBridge() != null ? getBridge().getWebView() : null;
                if (wv == null) {
                    finish();
                    return;
                }
                wv.evaluateJavascript(
                    "(function(){ return Boolean(window.__executarBotaoVoltarAtlas && window.__executarBotaoVoltarAtlas()); })()",
                    value -> {
                        if (!"true".equals(value)) {
                            finish();
                        }
                    }
                );
            }
        });
    }

    private float normalizarTaxa(float taxa) {
        if (Float.isNaN(taxa) || taxa <= 0f) return TAXA_PADRAO;
        return Math.max(0.50f, Math.min(1.25f, taxa));
    }

    private void inicializarTTS() {
        try {
            tts = new TextToSpeech(this, status -> {
                if (status == TextToSpeech.SUCCESS && tts != null) {
                    int res = tts.setLanguage(new Locale("pt", "BR"));
                    if (res == TextToSpeech.LANG_MISSING_DATA || res == TextToSpeech.LANG_NOT_SUPPORTED) {
                        res = tts.setLanguage(new Locale("pt"));
                        if (res == TextToSpeech.LANG_MISSING_DATA || res == TextToSpeech.LANG_NOT_SUPPORTED) {
                            tts.setLanguage(Locale.getDefault());
                        }
                    }
                    tts.setSpeechRate(taxaAtual);
                    tts.setPitch(PITCH_PADRAO);
                    ttsPronto = true;
                    if (textoPendentePt != null) {
                        final String pt = textoPendentePt;
                        final String la = textoPendenteLa;
                        final float taxa = taxaPendente;
                        textoPendentePt = null;
                        textoPendenteLa = null;
                        runOnUiThread(() -> falarAnatomia(pt, la, taxa));
                    }
                }
            });
        } catch (Exception ignored) {
            ttsPronto = false;
        }
    }

    private void falarAnatomia(String textoPt, String textoLa, float taxaSolicitada) {
        String ptLimpo = textoPt != null ? textoPt.trim() : "";
        String laLimpo = textoLa != null ? textoLa.trim() : "";
        if (ptLimpo.isEmpty() && laLimpo.isEmpty()) return;

        float taxa = normalizarTaxa(taxaSolicitada);
        taxaAtual = taxa;

        if (!ttsPronto || tts == null) {
            textoPendentePt = ptLimpo;
            textoPendenteLa = laLimpo;
            taxaPendente = taxa;
            return;
        }

        tts.stop();
        tts.setSpeechRate(taxa);
        tts.setPitch(PITCH_PADRAO);

        Bundle params = new Bundle();
        params.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, 1.0f);

        if (!ptLimpo.isEmpty()) {
            tts.speak(ptLimpo, TextToSpeech.QUEUE_FLUSH, params, "AtlasFalaPt");
        }

        if (!laLimpo.isEmpty()) {
            if (!ptLimpo.isEmpty()) {
                tts.playSilentUtterance(PAUSA_LATIM_MS, TextToSpeech.QUEUE_ADD, "AtlasPausaLatim");
                tts.speak("Em latim:", TextToSpeech.QUEUE_ADD, params, "AtlasIntroLatim");
                tts.playSilentUtterance(220L, TextToSpeech.QUEUE_ADD, "AtlasPausaIntro");
            }
            tts.speak(laLimpo, TextToSpeech.QUEUE_ADD, params, "AtlasFalaLa");
        }
    }

    private void parar() {
        textoPendentePt = null;
        textoPendenteLa = null;
        if (tts != null) {
            tts.stop();
        }
    }

    public class AndroidTTSInterface {
        @JavascriptInterface
        public void speak(String texto) {
            runOnUiThread(() -> falarAnatomia(texto, "", taxaAtual));
        }

        @JavascriptInterface
        public void speakAnatomy(String textoPt, String textoLa, float rate) {
            runOnUiThread(() -> falarAnatomia(textoPt, textoLa, rate));
        }

        @JavascriptInterface
        public void setSpeechRate(float rate) {
            taxaAtual = normalizarTaxa(rate);
            runOnUiThread(() -> {
                if (tts != null && ttsPronto) {
                    tts.setSpeechRate(taxaAtual);
                }
            });
        }

        @JavascriptInterface
        public void stop() {
            runOnUiThread(() -> parar());
        }

        @JavascriptInterface
        public boolean isSpeaking() {
            return tts != null && tts.isSpeaking();
        }

        @JavascriptInterface
        public boolean isAvailable() {
            return ttsPronto;
        }
    }

    @Override
    public void onDestroy() {
        if (tts != null) {
            tts.stop();
            tts.shutdown();
        }
        super.onDestroy();
    }
}
