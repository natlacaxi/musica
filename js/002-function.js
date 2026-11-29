(function () {
  var SEC = [
    { id: 'cgu', ic: '📜', t: 'Conditions', h: 'Conditions d’utilisation', a: [
      ['Objet', 'Les présentes conditions encadrent l’utilisation de <b>TalcoMusic</b>, lecteur de musique en ligne édité par <b>GroupeTalco</b> (Talco-Inc / TalcoINC2026), administré par <b>TalcoAdministration</b>. En accédant au service, tu les acceptes sans réserve.'],
      ['Accès et compte', 'Le service est gratuit. Un compte est facultatif : il se crée avec un code personnel de 6 chiffres que tu es seul à connaître. Garde-le secret : toute action faite avec ton code est réputée faite par toi. Le service est réservé aux personnes de 15 ans et plus, ou avec l’accord d’un représentant légal.'],
      ['Tes contenus', 'Noms de playlists, présentation, messages à l’administrateur : tu es responsable de ce que tu écris. Les playlists « partagées » sont visibles par tous les comptes connectés. Tu nous autorises à stocker et afficher ces contenus pour faire fonctionner le service.'],
      ['Propriété intellectuelle', 'L’interface, le code, le nom et le logo TalcoMusic sont protégés : <b>© ® Talco 2025-2026</b>, tous droits réservés. Les œuvres musicales, pochettes et photos d’artistes appartiennent à leurs ayants droit ; elles sont affichées à titre d’information et d’écoute personnelle. Toute reproduction, extraction ou revente est interdite sans autorisation écrite.'],
      ['Comportements interdits', 'Contenus illégaux, haineux, harcelants ou trompeurs ; usurpation d’identité ; tentative de piratage, d’extraction massive ou de contournement de la sécurité ; surcharge volontaire du service.'],
      ['Disponibilité et responsabilité', 'Le service est fourni « en l’état », sans garantie de disponibilité continue. Des interruptions (maintenance, panne d’un service tiers) peuvent survenir. GroupeTalco n’est pas responsable des dommages indirects, ni de la perte de données liée à un appareil ou un navigateur.'],
      ['Suspension et suppression', 'TalcoAdministration peut supprimer un contenu ou suspendre un compte en cas d’abus, sans préavis. Tu peux supprimer ton compte à tout moment depuis Paramètres → Mon compte.'],
      ['Évolution des conditions', 'Ces conditions peuvent évoluer. En cas de changement important, ton accord te sera demandé à nouveau. La version en vigueur est celle affichée dans le service.'],
      ['Droit applicable', 'Droit français. En cas de litige, une solution amiable est recherchée avant toute action ; à défaut, les tribunaux français sont compétents.']] },
    { id: 'priv', ic: '🔒', t: 'Confidentialité', h: 'Confidentialité et données personnelles', a: [
      ['Responsable du traitement', 'GroupeTalco — TalcoAdministration, joignable à <b>talcoitn@gmail.com</b>.'],
      ['Données concernées', 'Sans compte : uniquement des préférences stockées sur ton appareil. Avec un compte : identifiant technique dérivé de ton code (ton code n’est pas stocké en clair), prénom, présentation, avatar (hébergé sur Cloudinary si tu importes une photo), couleurs et fond d’écran, playlists, messages échangés avec l’administrateur.'],
      ['Finalités et base légale', 'Faire fonctionner le service et personnaliser l’affichage (exécution du service), assurer la sécurité et modérer les abus (intérêt légitime), mémoriser ton accord (obligation légale). Aucune publicité, aucun profilage, aucune revente.'],
      ['Durée de conservation', 'Données de compte conservées jusqu’à la suppression du compte (par toi ou par l’administration en cas d’abus). Données locales conservées jusqu’à l’effacement de ton navigateur ou le retrait de ton accord.'],
      ['Destinataires et services tiers', 'Google Firebase (authentification et base de données), Google Fonts (polices), Cloudinary (fichiers audio, et les photos de profil ou de fond que tu importes), Apple iTunes Search (pochettes et dates : titre et artiste envoyés), Deezer et Wikipédia (photos d’artistes : nom de l’artiste envoyé), GitHub Pages (hébergement). Ces services reçoivent ton adresse IP. Certains sont situés hors de l’Union européenne (notamment aux États-Unis) et appliquent leurs propres garanties.'],
      ['Sécurité', 'Connexion chiffrée (HTTPS), règles d’accès Firestore limitant chaque compte à ses données, accès administrateur restreint. Aucun système n’étant infaillible, choisis un code que tu n’utilises pas ailleurs.'],
      ['Tes droits', 'Accès, rectification, effacement, limitation, opposition, portabilité, retrait du consentement. Tu peux modifier ton profil, exporter tes données et supprimer ton compte toi-même dans Paramètres → Mon compte ; pour toute autre demande, écris à <b>talcoitn@gmail.com</b>. Tu peux aussi saisir la CNIL (cnil.fr).']] },
    { id: 'cook', ic: '🍪', t: 'Cookies', h: 'Cookies et stockage local', intro: 'TalcoMusic n’utilise <b>aucun cookie publicitaire ni de mesure d’audience</b>. Il enregistre uniquement des données techniques dans le stockage local de ton navigateur. Tu peux les effacer à tout moment ou retirer ton accord.', ck: [
      ['talcoConsent_v2', 'Mémorise ton accord à ces conditions'],
      ['talcoProf_…', 'Copie locale de ton profil et de tes réglages (verre, fond, couleurs)'],
      ['talcoMeta_v1', 'Dates et pochettes retrouvées pour tes titres'],
      ['talcoArtistPics_v2', 'Photos d’artistes retrouvées'],
      ['firebase:authUser…', 'Session de connexion, jusqu’à la déconnexion'],
      ['Cache du service worker', 'Fonctionnement rapide et hors connexion']] },
    { id: 'legal', ic: '🏢', t: 'Mentions légales', h: 'Mentions légales', a: [
      ['Éditeur', 'GroupeTalco — Talco-Inc (TalcoINC2026). Service : TalcoMusic (TalcoMusic2026). Administration : TalcoAdministration.'],
      ['Contact', '<b>talcoitn@gmail.com</b>'],
      ['Hébergement', 'GitHub Pages (GitHub, Inc.). Données de compte : Google Firebase.'],
      ['Droits', '© ® Talco 2025-2026. Tous droits réservés. Toute reproduction même partielle est interdite sans autorisation.']] }
  ];
  function panel(s) {
    var h = '<h2 class="tcx-h">' + s.ic + ' ' + s.h + '</h2>';
    if (s.intro) h += '<p class="tcx-intro">' + s.intro + '</p>';
    if (s.a) h += s.a.map(function (x, i) { return '<article class="tcx-art"><i>' + (i + 1) + '</i><div><h3>' + x[0] + '</h3><p>' + x[1] + '</p></div></article>'; }).join('');
    if (s.ck) h += s.ck.map(function (x) { return '<div class="tcx-ck"><code>' + x[0] + '</code><span>' + x[1] + '</span></div>'; }).join('');
    return h + '<p class="tcx-contact">✉ talcoitn@gmail.com · © ® Talco 2025-2026 · GroupeTalco · TalcoINC2026 · TalcoMusic2026 · TalcoAdministration</p>';
  }
  function build(gate, sec) {
    var old = document.getElementById('talcoConsent'); if (old) old.remove();
    var o = document.createElement('div'); o.id = 'talcoConsent'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
    o.innerHTML = '<div class="tcx-wrap"><header class="tcx-head"><div class="tcx-logo">🎧</div><div class="tcx-ttl"><h1>' + (gate ? 'Bienvenue sur TalcoMusic' : 'Conditions &amp; confidentialité') + '</h1><p>Version 2 · GroupeTalco · TalcoMusic2026</p></div>' + (gate ? '' : '<button type="button" class="tcx-x" id="tcClose" aria-label="Fermer">✕</button>') + '</header>'
      + '<div class="tcx-sum"><span>🔒 Pas de publicité ni de pistage</span><span>📦 Données sur ton appareil</span><span>🗑 Suppression de compte en 1 clic</span></div>'
      + '<nav class="tcx-tabs" id="tcTabs">' + SEC.map(function (s) { return '<button type="button" data-s="' + s.id + '">' + s.ic + ' ' + s.t + '</button>'; }).join('') + '</nav>'
      + '<main class="tcx-body" id="tcTerms"></main>'
      + '<footer class="tcx-foot">' + (gate
          ? '<label class="tcx-chk"><input type="checkbox" id="tcChk"><span>J’ai lu et j’accepte les conditions d’utilisation, la politique de confidentialité, la politique de cookies et l’enregistrement d’informations (stockage local et compte).</span></label><div class="tcx-msg" id="tcMsg"></div><div class="tcx-act"><button type="button" class="tcx-b" id="tcNo">Refuser</button><button type="button" class="tcx-b ok" id="tcOk" disabled>J’accepte et j’accède au service</button></div>'
          : '<div class="tcx-act"><button type="button" class="tcx-b" id="tcRev">Retirer mon accord</button><button type="button" class="tcx-b ok" id="tcClose2">Fermer</button></div>') + '</footer></div>';
    document.body.appendChild(o);
    var $ = function (i) { return document.getElementById(i); };
    function show(id) {
      var s = SEC.filter(function (x) { return x.id === id; })[0] || SEC[0];
      $('tcTerms').innerHTML = panel(s); $('tcTerms').scrollTop = 0;
      o.querySelectorAll('#tcTabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.s === s.id); });
    }
    o.querySelectorAll('#tcTabs button').forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.s); }); });
    show(sec);
    if (gate) {
      $('tcChk').addEventListener('change', function () { $('tcOk').disabled = !this.checked; });
      $('tcOk').addEventListener('click', function () { if ($('tcChk').checked) window.talcoConsentGive(); });
      $('tcNo').addEventListener('click', function () { $('tcMsg').textContent = 'Sans ton accord, nous ne pouvons pas te donner accès au service. Tu peux changer d’avis à tout moment.'; });
    } else {
      $('tcClose').addEventListener('click', function () { o.remove(); }); $('tcClose2').addEventListener('click', function () { o.remove(); });
      $('tcRev').addEventListener('click', function () { if (confirm('Retirer ton accord suspend l’accès au service. Continuer ?')) window.talcoConsentRevoke(); });
    }
  }
  window.talcoShowTerms = function (sec) { build(false, sec); };
  if (!window.talcoConsentOK()) build(true);
})();