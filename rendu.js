/* Affiche le contenu du dossier « contenu ». Rien à modifier ici : les textes se changent dans l'éditeur. */
var Site = (function () {
  var MOIS = 'janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split(' ');
  var PAGES = [['index', 'Accueil'], ['articles', 'Mes articles'], ['cv', 'Mon CV'], ['parcours', 'Mon parcours'], ['contact', 'Contact']];
  function brut(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function e(t) {
    return brut(t).replace(/ ([:;?!»%])/g, '\u202f$1').replace(/« /g, '«\u202f')
      .replace(/(^|[^\d])1er(?![\wé])/g, '$11<sup>er</sup>').replace(/(\d)e (place|édition|République)/g, '$1<sup>e</sup> $2');
  }
  function url(u) { u = String(u || '').trim(); return /^(https?:|mailto:)/i.test(u) ? brut(u) : brut(u.replace(/^\/+/, '').replace(/^[a-z]+:/i, '')); }
  /* Un paragraphe par ligne vide ; [texte](adresse) crée un lien. */
  function texte(t) {
    return String(t || '').trim().split(/\n\s*\n/).filter(Boolean).map(function (p) {
      return '<p>' + e(p).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, a, b) { return '<a href="' + url(b.replace(/&amp;/g, '&')) + '">' + a + '</a>'; }).replace(/\n/g, '<br>') + '</p>';
    }).join('');
  }
  function date(x) {
    if (x.date_affichee) return '<time>' + e(x.date_affichee) + '</time>';
    var p = String(x.date || '').split('-'); if (p.length < 3) return '';
    var j = parseInt(p[2], 10);
    return '<time datetime="' + brut(x.date) + '">' + (j === 1 ? '1<sup>er</sup>' : j) + ' ' + MOIS[p[1] - 1] + ' ' + p[0] + '</time>';
  }
  function ancre(t) { return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function logo(m) { return m.logo ? '<img class="logo logo-' + brut(m.code) + '" src="' + url(m.logo) + '" alt="' + brut(m.nom) + '">' : '<span class="logo logo-texte">' + e(m.nom) + '</span>'; }
  function tri(L) { return L.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }); }
  function carte(x, h, medias) {
    var m = medias.filter(function (k) { return k.code === x.media; })[0] || { code: '', nom: x.media };
    var but = x.lien || x.pdf, liens = '';
    if (x.lien) liens += '<a href="' + url(x.lien) + '">Lire sur ' + e(m.nom) + '</a>';
    if (x.pdf) liens += '<a href="' + url(x.pdf) + '">Lire le PDF</a>';
    var t = e(x.titre); if (but) t = '<a href="' + url(but) + '">' + t + '</a>';
    return '<article class="carte"><div class="marque">' + logo(m) + date(x) + '</div><div><' + h + '>' + t + '</' + h + '>' +
      (x.chapo ? '<div class="chapo">' + texte(x.chapo) + '</div>' : '') + (liens ? '<p class="liens">' + liens + '</p>' : '') + '</div></article>';
  }
  var vues = {
    index: function (d) {
      var M = d.site.medias, enc = M.map(function (m) {
        var a = d.articles.some(function (x) { return x.media === m.code; }), l = logo(m);
        return '<li><div class="media-ligne">' + (a ? '<a href="articles.html#' + brut(m.code) + '">' + l + '</a>' : l) + (m.statut ? '<span class="statut">' + e(m.statut) + '</span>' : '') + '</div>' + (m.description ? '<p>' + e(m.description) + '</p>' : '') + '</li>';
      }).join('');
      return '<section class="intro"><h1>' + e(d.site.accueil_titre) + '</h1>' + texte(d.site.accueil_texte) + '</section>' +
        '<div class="accueil"><section><h2 class="rubrique-titre">Articles récents</h2>' + tri(d.articles).slice(0, d.site.nombre_recents || 6).map(function (x) { return carte(x, 'h3', M); }).join('') +
        '<p class="tous"><a href="articles.html">Voir tous mes articles</a></p></section><aside class="encart" aria-labelledby="medias"><h2 class="rubrique-titre" id="medias">' + e(d.site.encart_titre) + '</h2><ul>' + enc + '</ul></aside></div>';
    },
    articles: function (d) {
      var som = '', corps = '';
      d.site.medias.forEach(function (m) {
        var L = tri(d.articles.filter(function (x) { return x.media === m.code; })); if (!L.length) return;
        var T = (m.themes || []).slice(); L.forEach(function (x) { if (T.indexOf(x.theme) < 0) T.push(x.theme); });
        var sub = '', sec = '';
        T.forEach(function (t) {
          var l = L.filter(function (x) { return x.theme === t; }); if (!l.length) return;
          var i = ancre(m.code + '-' + t);
          sub += '<li><a href="#' + i + '">' + e(t) + '</a></li>';
          sec += '<section class="theme" id="' + i + '"><h3>' + e(t) + '</h3>' + l.map(function (x) { return carte(x, 'h4', d.site.medias); }).join('') + '</section>';
        });
        som += '<li><a class="som-media" href="#' + brut(m.code) + '">' + e(m.nom) + '</a><ul>' + sub + '</ul></li>';
        corps += '<section class="media" id="' + brut(m.code) + '"><div class="media-tete"><h2>' + e(m.nom) + '</h2>' + (m.page_auteur ? '<a class="toutes" href="' + url(m.page_auteur) + '">Toutes mes publications sur ' + e(m.nom) + '</a>' : '') + '</div>' + sec + '</section>';
      });
      return '<h1 class="titre-page">Mes articles</h1><div class="archives"><nav class="sommaire" aria-label="Médias et thèmes"><ul>' + som + '</ul></nav><div>' + corps + '</div></div>';
    },
    cv: function (d) {
      return '<h1 class="titre-page">Mon CV</h1><div class="accroche">' + texte(d.cv.accroche) + '</div><button type="button" onclick="window.print()">Imprimer ou enregistrer en PDF</button>' +
        d.cv.rubriques.map(function (r) {
          return '<section class="rubrique"><h2>' + e(r.titre) + '</h2><div>' + (r.lignes || []).map(function (l) {
            return '<div class="poste"><h3>' + e(l.titre) + '</h3>' + (l.precision ? '<p class="infos">' + e(l.precision) + '</p>' : '') + texte(l.texte) + '</div>';
          }).join('') + '</div></section>';
        }).join('');
    },
    parcours: function (d) {
      return '<h1 class="titre-page">Mon parcours</h1><div class="parcours">' + (d.parcours.photo ? '<img src="' + url(d.parcours.photo) + '" alt="Portrait de ' + brut(d.site.nom) + '">' : '') + '<div class="recit">' + texte(d.parcours.texte) + '</div></div>';
    },
    contact: function (d) {
      var c = d.site;
      return '<h1 class="titre-page">Contact</h1><div class="accroche">' + texte(c.contact_texte) + '</div><ul class="contacts">' +
        (c.linkedin ? '<li><span>LinkedIn</span><a href="' + url(c.linkedin) + '">Voir mon profil</a></li>' : '') +
        (c.email ? '<li><span>E-mail</span><a href="mailto:' + brut(c.email) + '">' + brut(c.email) + '</a></li>' : '') + '</ul>';
    },
    'mentions-legales': function (d) { return '<h1 class="titre-page">Mentions légales</h1><div class="recit">' + texte(d.site.mentions_legales) + '</div>'; }
  };
  function corps(page, d) {
    var s = d.site;
    d = { site: s, cv: d.cv, parcours: d.parcours, articles: d.articles.filter(function (x) { return x.afficher !== false; }) };
    return '<header class="entete"><a class="nom" href="index.html">' + e(s.nom) + '</a><nav aria-label="Menu principal">' +
      PAGES.map(function (p) { return '<a href="' + p[0] + '.html"' + (p[0] === page ? ' aria-current="page"' : '') + '>' + p[1] + '</a>'; }).join('') + '</nav></header>' +
      (s.bandeau ? '<div class="bandeau' + (page === 'index' ? '' : ' bandeau-fin') + '"><img src="' + url(s.bandeau) + '" alt=""></div>' : '') +
      '<main>' + vues[page](d) + '</main><footer><a href="contact.html">Contact</a><a href="mentions-legales.html">Mentions légales</a></footer>';
  }
  return { corps: corps, pages: PAGES, date: date };
})();
if (typeof document !== 'undefined' && /^http/.test(location.protocol)) (function () {
  var noms = ['site', 'articles', 'cv', 'parcours'];
  Promise.all(noms.map(function (n) { return fetch('contenu/' + n + '.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw r.status; return r.json(); }); })).then(function (r) {
    var d = { site: r[0], articles: r[1].articles, cv: r[2], parcours: r[3] };
    var z = document.getElementById('site'), t = document.createElement('div'); t.innerHTML = Site.corps(document.body.dataset.page, d);
    if (t.innerHTML !== z.innerHTML) { z.innerHTML = t.innerHTML; var c = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (c) c.scrollIntoView(); }
  }).catch(function () { /* la version déjà présente dans la page reste affichée */ });
})();
