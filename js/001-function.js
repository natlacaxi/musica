(function () {
  var K = 'talcoConsent_v2', ok = false;
  try { var c = JSON.parse(localStorage.getItem(K) || 'null'); ok = !!(c && c.v === 2); } catch (e) {}
  window.talcoConsentOK = function () { return ok; };
  window.talcoConsentGive = function () {
    try { localStorage.setItem(K, JSON.stringify({ v: 2, ts: Date.now() })); } catch (e) {}
    var saved = false; try { saved = !!localStorage.getItem(K); } catch (e) {}
    if (!saved) { alert('Ton navigateur bloque le stockage local : active-le pour utiliser le service.'); return; }
    location.reload();
  };
  window.talcoConsentRevoke = function () { try { localStorage.removeItem(K); } catch (e) {} location.reload(); };
  if (!ok) { document.documentElement.classList.add('no-consent'); return; }
  // Ressources Google chargées seulement après acceptation
  ['firebase-app-compat.js', 'firebase-auth-compat.js', 'firebase-firestore-compat.js'].forEach(function (f) { document.write('<script src="https://www.gstatic.com/firebasejs/10.12.2/' + f + '"><\/script>'); });
  document.write('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Sora:wght@600;800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Syne:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,400&display=swap">');
})();