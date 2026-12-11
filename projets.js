/* Portfolio Logan Rolland : interactions de la page Projets.
   Pas de dependance externe. Tout fonctionne au clavier. */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Onglets generiques : fleches gauche/droite entre les onglets */
  function tabs(list, onSelect) {
    var btns = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    function select(i, focus) {
      btns.forEach(function (b, j) {
        b.setAttribute('aria-selected', String(i === j));
        b.tabIndex = i === j ? 0 : -1;
      });
      if (focus) btns[i].focus();
      onSelect(btns[i], i);
    }
    btns.forEach(function (b, i) {
      b.tabIndex = b.getAttribute('aria-selected') === 'true' ? 0 : -1;
      b.addEventListener('click', function () { select(i, false); });
      b.addEventListener('keydown', function (e) {
        var k = e.key, n = btns.length;
        if (k === 'ArrowRight' || k === 'ArrowDown') { e.preventDefault(); select((i + 1) % n, true); }
        if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); select((i - 1 + n) % n, true); }
      });
    });
    return select;
  }

  /* ---------- Filtres ---------- */
  var chips = document.querySelectorAll('.chip');
  var projects = document.querySelectorAll('.project');
  Array.prototype.forEach.call(chips, function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      Array.prototype.forEach.call(chips, function (c) {
        var on = c === chip;
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-pressed', String(on));
      });
      Array.prototype.forEach.call(projects, function (p) {
        var cats = (p.getAttribute('data-cat') || '').split(' ');
        p.classList.toggle('is-hidden', f !== 'all' && cats.indexOf(f) === -1);
      });
    });
  });

  /* Remplace une image en fondu */
  function swap(img, src, alt) {
    if (img.getAttribute('src') === src) return;
    if (reduce) { img.src = src; img.alt = alt; return; }
    img.classList.add('is-fading');
    setTimeout(function () { img.src = src; img.alt = alt; img.classList.remove('is-fading'); }, 180);
  }
  function preload(nodes, attr) {
    Array.prototype.forEach.call(nodes, function (b) { var im = new Image(); im.src = b.getAttribute(attr); });
  }

  /* ---------- 01 Fidelite : ecrans du telephone, par utilisateur ---------- */
  var fidTabs = document.querySelector('.fid-tabs');
  var screen = document.querySelector('.phone-screen');
  if (fidTabs && screen) {
    var fidBtns = fidTabs.querySelectorAll('[role="tab"]');
    var selectFid = tabs(fidTabs, function (btn) { swap(screen, btn.getAttribute('data-src'), btn.getAttribute('data-alt')); });
    var groups = document.querySelectorAll('.fid-groups button');
    var showGroup = function (g) {
      var first = -1;
      Array.prototype.forEach.call(fidBtns, function (b, k) {
        var inG = b.getAttribute('data-group') === g;
        b.hidden = !inG;
        if (inG && first < 0) first = k;
      });
      selectFid(first, false);
    };
    Array.prototype.forEach.call(groups, function (gb) {
      gb.addEventListener('click', function () {
        Array.prototype.forEach.call(groups, function (x) {
          x.classList.toggle('is-on', x === gb); x.setAttribute('aria-pressed', String(x === gb));
        });
        showGroup(gb.getAttribute('data-g'));
      });
    });
    showGroup('client');
    // Precharge apres le chargement de la page, pour ne pas la ralentir
    window.addEventListener('load', function () { preload(fidBtns, 'data-src'); });
  }

  /* Administration : pages dans la fenetre de navigateur */
  var bTabs = document.querySelector('.p-fid .browser-tabs');
  var bScreen = document.querySelector('.p-fid .browser-screen');
  if (bTabs && bScreen) {
    tabs(bTabs, function (btn) { swap(bScreen, btn.getAttribute('data-src'), btn.getAttribute('data-alt')); });
    window.addEventListener('load', function () { preload(bTabs.querySelectorAll('[data-src]'), 'data-src'); });
  }

  /* Comparateur maquette / application */
  var cmp = document.querySelector('.cmp');
  if (cmp) {
    var range = cmp.querySelector('.cmp-range');
    var ia = cmp.querySelector('.cmp-a'), ib = cmp.querySelector('.cmp-b');
    range.addEventListener('input', function () { cmp.style.setProperty('--pos', range.value + '%'); });
    var cbtns = document.querySelectorAll('.cmp-switch button');
    Array.prototype.forEach.call(cbtns, function (b) {
      b.addEventListener('click', function () {
        Array.prototype.forEach.call(cbtns, function (x) {
          x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', String(x === b));
        });
        ia.src = b.getAttribute('data-a'); ib.src = b.getAttribute('data-b');
      });
    });
  }

  /* ---------- 02 Roselys : parcours MVC ---------- */
  var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var STEPS = [
    {
      t: 'Le routeur reçoit « ajouter au panier »',
      code: '<span class="c">// index.php : point d\'entrée unique</span>\n$route = $_GET[<span class="s">\'route\'</span>] ?? <span class="s">\'accueil\'</span>;\n<span class="k">match</span> ($route) {\n  <span class="s">\'panier/ajouter\'</span> =&gt; (<span class="k">new</span> PanierController())-&gt;ajouter(),\n  <span class="c">// ...</span>\n};',
      why: 'Toutes les requêtes passent par <strong>un seul point d\'entrée</strong> : pas de fichier PHP appelé directement, donc moins de surface d\'attaque.'
    },
    {
      t: 'Le contrôleur vérifie avant d\'agir',
      code: '<span class="k">public function</span> ajouter(): <span class="k">void</span> {\n  Csrf::verifier($_POST[<span class="s">\'jeton\'</span>]);\n  LimiteTentatives::verifier(<span class="s">\'panier\'</span>);\n  $id = (<span class="k">int</span>) $_POST[<span class="s">\'produit\'</span>];\n  $this-&gt;panier-&gt;ajouter($id);\n}',
      why: 'Le <strong>jeton CSRF</strong> bloque les formulaires envoyés depuis un autre site, la <strong>limitation des tentatives</strong> freine les abus.'
    },
    {
      t: 'Le modèle parle à la base en requête préparée',
      code: '$req = $this-&gt;pdo-&gt;prepare(\n  <span class="s">\'UPDATE shop_items SET stock = stock - 1\n   WHERE id = :id AND stock &gt; 0\'</span>\n);\n$req-&gt;execute([<span class="s">\'id\'</span> =&gt; $id]);',
      why: 'Les <strong>requêtes préparées PDO</strong> empêchent l\'injection SQL, et la condition sur le stock évite de vendre un article épuisé.'
    },
    {
      t: 'La vue affiche sans faire confiance aux données',
      code: '&lt;div class=<span class="s">"post-it"</span>&gt;\n  &lt;?= htmlspecialchars($post-&gt;contenu) ?&gt;\n  &lt;span&gt;&lt;?= htmlspecialchars($post-&gt;pseudo) ?&gt;&lt;/span&gt;\n&lt;/div&gt;',
      why: 'Tout ce qui vient d\'un utilisateur est <strong>échappé à l\'affichage</strong> : un post-it ne peut pas cacher de script (protection XSS).'
    }
  ];
  var flow = document.querySelector('.mvc-flow');
  var panel = document.querySelector('.mvc-panel');
  if (flow && panel) {
    var title = panel.querySelector('.mvc-title');
    var code = panel.querySelector('.mvc-code code');
    var why = panel.querySelector('.mvc-why');
    var show = function (btn) {
      var s = STEPS[+btn.getAttribute('data-step')];
      title.textContent = s.t;
      code.innerHTML = s.code;
      why.innerHTML = s.why;
    };
    tabs(flow, show);
    show(flow.querySelector('[aria-selected="true"]'));
  }

  /* ---------- 03 Copilite : discussion de demonstration ---------- */
  var cop = document.querySelector('.cop');
  if (cop) {
    var log = cop.querySelector('.cop-log');
    var pipe = cop.querySelectorAll('.cop-pipe li');
    var jours = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
    var mois = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    var d = new Date();
    var today = jours[d.getDay()] + ' ' + d.getDate() + ' ' + mois[d.getMonth()] + ' ' + d.getFullYear();
    var QA = [
      { q: 'Quel jour sommes-nous ?', steps: ['ctx', 'llm'],
        a: 'Nous sommes ' + today + '. La date m\'est donnée à chaque message : un modèle seul ne connaît pas le jour qu\'il est.' },
      { q: 'Quoi de neuf sur Tauri ?', steps: ['ctx', 'web', 'llm'],
        a: 'Je lance une recherche web, je lis les résultats et je vous en fais la synthèse. Ici, la réponse serait construite à partir de pages trouvées à l\'instant.' },
      { q: 'Où vont mes données ?', steps: ['ctx', 'llm'],
        a: 'Nulle part, monsieur. Le modèle tourne sur votre ordinateur et l\'historique reste dans une base SQLite locale. Rien ne part dans le cloud.' }
    ];
    var setPipe = function (on, all) {
      Array.prototype.forEach.call(pipe, function (li) {
        var k = li.getAttribute('data-p');
        li.classList.toggle('is-on', k === on);
        li.classList.toggle('is-skip', !!all && all.indexOf(k) === -1);
      });
    };
    var add = function (cls, text) {
      var m = document.createElement('p');
      m.className = 'msg ' + cls;
      m.textContent = text;
      log.appendChild(m);
      while (log.children.length > 6) log.removeChild(log.firstChild);
      log.scrollTop = log.scrollHeight;
      return m;
    };
    var type = function (el, text, done) {
      if (reduce) { el.textContent = text; done(); return; }
      var i = 0, cur = document.createElement('span');
      cur.className = 'cursor'; cur.innerHTML = '&nbsp;';
      var tick = function () {
        i += 2;
        el.textContent = text.slice(0, i);
        el.appendChild(cur);
        log.scrollTop = log.scrollHeight;
        if (i < text.length) setTimeout(tick, 18); else { cur.remove(); done(); }
      };
      tick();
    };
    var ask = function (n) {
      if (cop.getAttribute('data-busy') === 'true') return;
      cop.setAttribute('data-busy', 'true');
      var qa = QA[n];
      add('msg-me', qa.q);
      var i = 0;
      var next = function () {
        if (i < qa.steps.length) { setPipe(qa.steps[i], qa.steps); i++; setTimeout(next, reduce ? 0 : 550); return; }
        var m = add('msg-ai', '');
        type(m, qa.a, function () { setPipe(null, null); cop.setAttribute('data-busy', 'false'); });
      };
      next();
    };
    Array.prototype.forEach.call(cop.querySelectorAll('[data-q]'), function (b) {
      b.addEventListener('click', function () { ask(+b.getAttribute('data-q')); });
    });
    add('msg-ai', 'Bonjour. Posez-moi une question, je vous montre comment je la traite.');
  }

  /* Rosëlys : pages du vrai site et themes */
  var rTabs = document.querySelector('.ros-tabs');
  var rScreen = document.querySelector('.ros-screen');
  if (rTabs && rScreen) {
    var selectRos = tabs(rTabs, function (btn) { swap(rScreen, btn.getAttribute('data-src'), btn.getAttribute('data-alt')); });
    var tBtns = document.querySelectorAll('.ros-theme-btns button');
    Array.prototype.forEach.call(tBtns, function (b) {
      b.addEventListener('click', function () {
        Array.prototype.forEach.call(tBtns, function (x) { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
        selectRos(0, false);
        swap(rScreen, b.getAttribute('data-src'), 'Accueil de Rosëlys avec le thème ' + b.textContent);
      });
    });
    window.addEventListener('load', function () { preload(rTabs.querySelectorAll('[data-src]'), 'data-src'); preload(tBtns, 'data-src'); });
  }

  /* Rosëlys : diapositives */
  var dTabs = document.querySelector('.p-ros .deck-tabs');
  var dScreen = document.querySelector('.p-ros .deck-screen');
  if (dTabs && dScreen) {
    tabs(dTabs, function (btn) { swap(dScreen, btn.getAttribute('data-src'), btn.getAttribute('data-alt')); });
    window.addEventListener('load', function () { preload(dTabs.querySelectorAll('[data-src]'), 'data-src'); });
  }

  /* Copilite : assistant / compagnon */
  var cSwitch = document.querySelector('.cop-switch');
  if (cSwitch) {
    var views = document.querySelectorAll('.p-cop [data-view]:not(button)');
    tabs(cSwitch, function (btn) {
      var v = btn.getAttribute('data-view');
      Array.prototype.forEach.call(views, function (el) { el.hidden = el.getAttribute('data-view') !== v; });
    });
  }
  var buddy = document.querySelector('.buddy');
  if (buddy) {
    var bubble = buddy.querySelector('.buddy-bubble');
    var LINES = ['Une recherche à lancer ? Je m\'en occupe.', 'Tout reste sur cet ordinateur, rien ne part dans le cloud.', 'Appuyez sur votre touche, je vous écoute.', 'Mes yeux changent de couleur, essayez.'];
    var li = 0, timer;
    var mood = function (cls, ms) {
      buddy.classList.add(cls);
      setTimeout(function () { buddy.classList.remove(cls); }, ms);
    };
    Array.prototype.forEach.call(buddy.querySelectorAll('.buddy-colors button'), function (b, k, all) {
      b.addEventListener('click', function () {
        Array.prototype.forEach.call(all, function (x) { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
        buddy.style.setProperty('--eye', b.getAttribute('data-c'));
        mood('is-happy', 700);
      });
    });
    buddy.querySelector('[data-act="talk"]').addEventListener('click', function () {
      bubble.textContent = LINES[li++ % LINES.length];
      mood('is-talking', 2000);
    });
    buddy.querySelector('[data-act="wave"]').addEventListener('click', function () {
      bubble.textContent = 'Bonjour à vous !';
      mood('is-waving', 1500); mood('is-happy', 1500);
    });
  }

  /* ---------- 04 blouBot : commandes ---------- */
  var bot = document.querySelector('.bot');
  if (bot) {
    var blog = bot.querySelector('.bot-log');
    var mk = function (html) {
      var w = document.createElement('div'); w.innerHTML = html.trim();
      var n = w.firstChild; blog.appendChild(n);
      while (blog.children.length > 6) blog.removeChild(blog.firstChild);
      blog.scrollTop = blog.scrollHeight;
    };
    var me = function (cmd) {
      mk('<div class="bmsg"><span class="bav bav-me" aria-hidden="true">M</span><div><p class="bname">Membre</p><p class="btext"><span class="bcmd">' + esc(cmd) + '</span></p></div></div>');
    };
    var reply = function (body) {
      mk('<div class="bmsg"><span class="bav bav-bot" aria-hidden="true">b</span><div><p class="bname">blouBot<span class="tag">BOT</span></p>' + body + '</div></div>');
    };
    var CMDS = [
      { c: '/watchlist ajouter film: Dune', r: '<div class="embed"><p class="embed-t">Ajouté à la watchlist du serveur</p><dl class="embed-f"><div><dt>Film</dt><dd>Dune</dd></div><div><dt>Source</dt><dd>Fiche TMDB</dd></div><div><dt>Proposé par</dt><dd>Membre</dd></div><div><dt>Films en attente</dt><dd>7</dd></div></dl></div>' },
      { c: '/ticket ouvrir sujet: problème de rôle', r: '<div class="embed"><p class="embed-t">Ticket ouvert</p><p class="btext">Un salon privé vient d\'être créé avec l\'équipe de modération. Décris ton problème là-bas.</p><span class="embed-b">Aller au ticket</span></div>' },
      { c: '/valorant profil joueur: Exemple#EUW', r: '<div class="embed"><p class="embed-t">Exemple#EUW</p><dl class="embed-f"><div><dt>Rang</dt><dd>Platine 2</dd></div><div><dt>Niveau</dt><dd>142</dd></div><div><dt>Dernière partie</dt><dd>Victoire 13-9</dd></div><div><dt>Agent</dt><dd>Sova</dd></div></dl></div>' }
    ];
    Array.prototype.forEach.call(bot.querySelectorAll('[data-c]'), function (b) {
      b.addEventListener('click', function () {
        var x = CMDS[+b.getAttribute('data-c')];
        me(x.c);
        setTimeout(function () { reply(x.r); }, reduce ? 0 : 450);
      });
    });
    reply('<p class="btext">Tape une commande pour voir ce que je sais faire.</p>');
  }

  /* Au-dela du code : photos et reporting */
  var gThumbs = document.querySelector('.gal-thumbs');
  var gMain = document.querySelector('.gal-main');
  if (gThumbs && gMain) tabs(gThumbs, function (btn) { swap(gMain, btn.getAttribute('data-src'), btn.getAttribute('data-alt')); });
  var repTabs = document.querySelector('.rep-tabs');
  var repScreen = document.querySelector('.rep-screen');
  if (repTabs && repScreen) {
    tabs(repTabs, function (btn) { swap(repScreen, btn.getAttribute('data-src'), btn.getAttribute('data-alt')); });
    window.addEventListener('load', function () { preload(repTabs.querySelectorAll('[data-src]'), 'data-src'); });
  }

  /* ---------- 05 Rimbauche : pistes du logo ---------- */
  var pistes = document.querySelector('.rim-pistes');
  var big = document.querySelector('.rim-big');
  if (pistes && big) {
    var cap = document.querySelector('.rim-cap');
    tabs(pistes, function (btn) {
      swap(big, btn.getAttribute('data-big'), btn.getAttribute('data-alt'));
      var retenu = btn.querySelector('em');
      cap.innerHTML = (retenu ? 'Piste retenue' : 'Piste proposée') + '&nbsp;: <b>' + btn.getAttribute('data-name') + '</b>';
    });
    window.addEventListener('load', function () { preload(pistes.querySelectorAll('[data-big]'), 'data-big'); });
  }
})();
