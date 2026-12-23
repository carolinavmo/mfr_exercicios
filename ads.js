/* Publicidade (Google AdSense), consentimento e estatística.
 *
 * Usado só na página inicial, nas páginas *_index.html e na de privacidade.
 * As páginas onde se criam os folhetos NÃO devem carregar este ficheiro nem o
 * código do AdSense: assim a publicidade nunca aparece junto ao folheto ou no PDF.
 *
 * Para ligar os anúncios: criar um bloco "Display" no AdSense e copiar o número
 * de data-ad-slot para AD_SLOT. Enquanto estiver vazio, não aparece nenhum espaço.
 * Para ver onde ficam os espaços sem anúncios reais: abrir a página com ?anuncios=ver
 *
 * Ao alterar este ficheiro, aumentar o número em "ads.js?v=…" nas páginas (a Cloudflare guarda-o 4 horas).
 */
(function () {
  'use strict';

  var AD_CLIENT = 'ca-pub-3741285037375189';
  var AD_SLOT = '6852841936'; // bloco "MFR - páginas"
  var GA_ID = 'G-PSKP26C0H6';

  // ── Consentimento: tudo recusado até o visitante escolher na mensagem do Google ──
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied'
  });

  // O Google Analytics só é carregado depois de aceite
  var gaLoaded = false;
  function loadAnalytics() {
    if (gaLoaded) return;
    gaLoaded = true;
    gtag('js', new Date());
    gtag('config', GA_ID);
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }

  window.googlefc = window.googlefc || {};
  googlefc.callbackQueue = googlefc.callbackQueue || [];
  googlefc.callbackQueue.push({
    CONSENT_MODE_DATA_READY: function () {
      var granted = (googlefc.ConsentModePurposeStatusEnum || {}).GRANTED || 1;
      if (googlefc.getGoogleConsentModeValues().analyticsStoragePurposeConsentStatus !== granted) return;
      gtag('consent', 'update', { analytics_storage: 'granted' });
      loadAnalytics();
    }
  });

  // "Definições de cookies" só aparece quando a mensagem do Google está disponível
  googlefc.callbackQueue.push({
    CONSENT_API_READY: function () {
      whenReady(function () {
        document.querySelectorAll('[data-cookie-settings]').forEach(function (b) {
          b.hidden = false;
          b.addEventListener('click', function () { googlefc.showRevocationMessage(); });
        });
      });
    }
  });

  // ── Espaços de publicidade ──
  var css = document.createElement('style');
  css.textContent =
    '.ad-space{padding:32px 16px;text-align:center}' +
    '.ad-space[hidden]{display:none}' +
    '.ad-space.ad-inline{padding:0;margin:48px 0 0}' +
    '.ad-space small{display:block;margin-bottom:8px;font-size:12px;color:#525252}' +
    '.ad-space.on-dark small{color:#d4d4d4}' +
    '.ad-space ins,.ad-space .ad-sample{display:block;width:100%;max-width:970px;min-height:100px;margin:0 auto}' +
    '.ad-space .ad-sample{display:grid;place-items:center;min-height:120px;background:#e5e5e5;color:#404040;border:1px dashed #737373;font-size:14px}' +
    '.ad-space:has(ins[data-ad-status="unfilled"]){display:none}' +
    '.site-links{margin-top:6px}' +
    '.site-links a,.site-links button{color:inherit;font:inherit;text-decoration:underline;background:none;border:0;padding:6px;cursor:pointer}' +
    '.site-links [hidden]{display:none}' +
    '@media print{.ad-space{display:none!important}}';
  document.head.appendChild(css);

  function whenReady(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  // Fora do site publicado (testes no computador) pedem-se só anúncios de teste
  var TEST = !/(^|\.)mfr-exercicios\.com$/.test(location.hostname);

  whenReady(function () {
    var sample = /[?&]anuncios=ver\b/.test(location.search);
    if (!AD_SLOT && !sample) return;
    document.querySelectorAll('.ad-space').forEach(function (box) {
      box.innerHTML = '<small>Publicidade</small>' + (sample
        ? '<div class="ad-sample">Espaço do anúncio</div>'
        : '<ins class="adsbygoogle" data-ad-client="' + AD_CLIENT + '" data-ad-slot="' + AD_SLOT +
          '" data-ad-format="horizontal" data-full-width-responsive="false"' + (TEST ? ' data-adtest="on"' : '') + '></ins>');
      box.hidden = false;
      if (!sample) (window.adsbygoogle = window.adsbygoogle || []).push({});
    });
  });
})();
