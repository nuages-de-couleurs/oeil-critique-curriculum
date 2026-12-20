(function () {
  "use strict";

  var UI = {
    fr: {
      skip: "Aller à l'atelier",
      kicker: "NUAGES DE COULEURS · ATELIER GRATUIT · 13–25 ANS",
      title: "Vrai ou Synthétique ?",
      progress: function (idx, total, score) {
        return "Cas " + idx + " / " + total + " · Score " + score;
      },
      next: "Cas suivant →",
      finish: "Voir le bilan →",
      restart: "Recommencer l'atelier",
      correct: "Bien vu !",
      wrong: "À observer de plus près",
      summaryKicker: "BILAN PÉDAGOGIQUE · 5 RÉFLEXES",
      summaryTitle: "Votre score critique",
      summaryText:
        "Chaque indice repose sur la grammaire du cinéma, le croisement des sources et le respect des droits. Utilisez ces 5 réflexes en classe avant de republier ou de créer avec l'IA :",
      foot:
        "Association Nuages de Couleurs (Loi 1901 · RNA W763012103) · Zéro compte · Zéro cookie · CC BY-SA 4.0",
      linkProg: "Programme 2027",
      linkRepo: "Dépôt GitHub (CC BY-SA 4.0)"
    },
    en: {
      skip: "Skip to workshop",
      kicker: "NUAGES DE COULEURS · FREE WORKSHOP · AGES 13–25",
      title: "Real or Synthetic?",
      progress: function (idx, total, score) {
        return "Case " + idx + " / " + total + " · Score " + score;
      },
      next: "Next case →",
      finish: "View summary →",
      restart: "Restart workshop",
      correct: "Sharp eye!",
      wrong: "Look closer",
      summaryKicker: "LEARNING SUMMARY · 5 HABITS",
      summaryTitle: "Your critical score",
      summaryText:
        "Every clue relies on cinema grammar, primary-source checking, and respect for human rights. Keep these 5 habits handy before reposting or creating with AI:",
      foot:
        "Association Nuages de Couleurs (Loi 1901 · RNA W763012103) · Zero accounts · Zero cookies · CC BY-SA 4.0",
      linkProg: "2027 Program",
      linkRepo: "GitHub Syllabus (CC BY-SA 4.0)"
    }
  };

  var REFLEXES = [
    {
      fr: ["Réflexe #1 · Source & contexte", "Auteur, date, lieu et média vérifiable hors des réseaux."],
      en: ["Habit #1 · Source & context", "Verifiable author, date, place, and newsroom source."]
    },
    {
      fr: ["Réflexe #2 · Grammaire de la lumière", "Ombres portées cohérentes et profondeur de champ optique."],
      en: ["Habit #2 · Grammar of light", "Physically consistent shadows and natural lens optics."]
    },
    {
      fr: ["Réflexe #3 · Détails & arrière-plan", "Enseignes lisibles, mains, reflets et foules sans duplication."],
      en: ["Habit #3 · Details & background", "Readable signs, natural reflections, no cloned crowd faces."]
    },
    {
      fr: ["Réflexe #4 · Biais & mise en scène", "Repérer les stéréotypes répétés et l'émotion provoquée."],
      en: ["Habit #4 · Bias & framing", "Spot repeated stereotypes and instant emotional bait."]
    },
    {
      fr: ["Réflexe #5 · Consentement & droits", "Visage, voix et œuvres protégées : accord préalable explicite."],
      en: ["Habit #5 · Consent & rights", "Likeness, voice, and creative work require explicit consent."]
    }
  ];

  var CASES = [
    {
      module: "M1 · Lumière",
      reflex: { fr: "Réflexe #2 · Grammaire de la lumière", en: "Habit #2 · Grammar of light" },
      title: {
        fr: "Scène nocturne à Rouen — deux ombres opposées",
        en: "Night scene in Rouen — two opposite shadows"
      },
      prompt: {
        fr: "Un seul lampadaire éclaire le pavé la nuit, mais les deux silhouettes projettent leurs ombres vers la gauche ET vers la droite. Quel est votre diagnostic ?",
        en: "A single streetlamp lights the cobblestone alley at night, yet the two silhouettes cast shadows in opposite directions. What is your call?"
      },
      options: [
        { fr: "Photographie réelle", en: "Real photograph" },
        { fr: "Image synthétique probable", en: "Likely synthetic image" }
      ],
      answer: 1,
      explain: {
        fr: "Sous une seule source lumineuse physique, toutes les ombres fuient dans la direction opposée au lampadaire. Des ombres contradictoires révèlent une recombinaison statistique (ou un montage non signalé).",
        en: "Under one physical light source, every shadow points away from the lamp. Conflicting shadow vectors indicate probabilistic synthesis or undisclosed compositing."
      },
      svg: function (lang) {
        var lbl = lang === "en" ? "Single light source · conflicting shadows" : "1 seule lampe · ombres contradictoires";
        return (
          '<svg viewBox="0 0 800 450" role="img" aria-label="' + lbl + '">' +
          '<rect width="800" height="450" fill="#171920"/>' +
          '<rect y="310" width="800" height="140" fill="#23252D"/>' +
          '<line x1="0" y1="310" x2="800" y2="310" stroke="#5B5E6A" stroke-width="2"/>' +
          '<polygon points="400,110 170,310 630,310" fill="#F2D07A" fill-opacity="0.16"/>' +
          '<rect x="394" y="100" width="12" height="210" fill="#464954"/>' +
          '<circle cx="400" cy="96" r="24" fill="#F7DE8F"/>' +
          '<circle cx="400" cy="96" r="46" fill="#F7DE8F" fill-opacity="0.22"/>' +
          '<rect x="265" y="232" width="32" height="78" rx="10" fill="#0F1014"/>' +
          '<circle cx="281" cy="214" r="14" fill="#0F1014"/>' +
          '<polygon points="297,310 385,365 415,365 268,310" fill="#07080B"/>' +
          '<rect x="503" y="232" width="32" height="78" rx="10" fill="#0F1014"/>' +
          '<circle cx="519" cy="214" r="14" fill="#0F1014"/>' +
          '<polygon points="503,310 415,365 385,365 532,310" fill="#07080B"/>' +
          '<line x1="310" y1="342" x2="380" y2="342" stroke="#E5322D" stroke-width="4" stroke-dasharray="7 5"/>' +
          '<line x1="490" y1="342" x2="420" y2="342" stroke="#E5322D" stroke-width="4" stroke-dasharray="7 5"/>' +
          '<circle cx="400" cy="342" r="18" fill="none" stroke="#E5322D" stroke-width="3"/>' +
          '<text x="400" y="348" text-anchor="middle" fill="#E5322D" font-family="ui-monospace,monospace" font-size="20" font-weight="700">!</text>' +
          '<rect x="22" y="22" width="340" height="32" fill="#111111" fill-opacity="0.82" stroke="#FAF6F0" stroke-width="1"/>' +
          '<text x="36" y="43" fill="#FAF6F0" font-family="ui-monospace,monospace" font-size="13">' + lbl.toUpperCase() + "</text>" +
          "</svg>"
        );
      }
    },
    {
      module: "M1 · Optique",
      reflex: { fr: "Réflexe #2 · Grammaire de la lumière", en: "Habit #2 · Grammar of light" },
      title: {
        fr: "Plan documentaire en salle — profondeur de champ naturelle",
        en: "Documentary theater shot — natural depth of field"
      },
      prompt: {
        fr: "La source de projection éclaire uniformément le premier rang net, puis les rangs s'estompent progressivement selon la distance optique. Quel est votre diagnostic ?",
        en: "The projector beam lights the sharp front row consistently, while rear rows soften gradually with optical distance. What is your call?"
      },
      options: [
        { fr: "Cohérence optique réelle", en: "Optically consistent real shot" },
        { fr: "Défaut synthétique flagrant", en: "Obvious synthetic artifact" }
      ],
      answer: 0,
      explain: {
        fr: "La transition nette → floue suit un plan focal physique unique (bokeh progressif), le grain est homogène et la lumière de l'écran se reflète exactement à la même teinte sur chaque dossier.",
        en: "The focus falloff follows a single physical focal plane, grain stays uniform, and screen bounce light matches the same color temperature on every seat."
      },
      svg: function (lang) {
        var lbl = lang === "en" ? "Consistent focal plane · screen bounce" : "Plan focal cohérent · retour écran";
        var f1 = lang === "en" ? "SHARP (2 m)" : "NET (2 m)";
        var f2 = lang === "en" ? "SOFT (6 m)" : "DOUX (6 m)";
        var f3 = lang === "en" ? "BLUR (12 m)" : "FLOU (12 m)";
        return (
          '<svg viewBox="0 0 800 450" role="img" aria-label="' + lbl + '">' +
          '<rect width="800" height="450" fill="#181512"/>' +
          '<rect x="190" y="34" width="420" height="170" fill="#FAF6F0" fill-opacity="0.92" stroke="#D9D1C5" stroke-width="4"/>' +
          '<polygon points="190,204 610,204 770,450 30,450" fill="#FAF6F0" fill-opacity="0.09"/>' +
          '<g opacity="0.35">' +
          '<rect x="170" y="236" width="56" height="42" rx="6" fill="#6B665E"/>' +
          '<rect x="260" y="236" width="56" height="42" rx="6" fill="#6B665E"/>' +
          '<rect x="350" y="236" width="56" height="42" rx="6" fill="#6B665E"/>' +
          '<rect x="440" y="236" width="56" height="42" rx="6" fill="#6B665E"/>' +
          '<rect x="530" y="236" width="56" height="42" rx="6" fill="#6B665E"/>' +
          "</g>" +
          '<g opacity="0.68">' +
          '<rect x="120" y="294" width="76" height="58" rx="7" fill="#9E978B"/>' +
          '<rect x="240" y="294" width="76" height="58" rx="7" fill="#9E978B"/>' +
          '<rect x="360" y="294" width="76" height="58" rx="7" fill="#9E978B"/>' +
          '<rect x="480" y="294" width="76" height="58" rx="7" fill="#9E978B"/>' +
          '<rect x="600" y="294" width="76" height="58" rx="7" fill="#9E978B"/>' +
          "</g>" +
          '<g>' +
          '<rect x="85" y="366" width="110" height="84" rx="10" fill="#EFE8DC" stroke="#1E5A3C" stroke-width="2"/>' +
          '<rect x="255" y="366" width="110" height="84" rx="10" fill="#EFE8DC" stroke="#1E5A3C" stroke-width="2"/>' +
          '<rect x="425" y="366" width="110" height="84" rx="10" fill="#EFE8DC" stroke="#1E5A3C" stroke-width="2"/>' +
          '<rect x="595" y="366" width="110" height="84" rx="10" fill="#EFE8DC" stroke="#1E5A3C" stroke-width="2"/>' +
          "</g>" +
          '<text x="64" y="262" fill="#9E978B" font-family="ui-monospace,monospace" font-size="11">' + f3 + "</text>" +
          '<text x="34" y="328" fill="#D9D1C5" font-family="ui-monospace,monospace" font-size="11">' + f2 + "</text>" +
          '<text x="20" y="412" fill="#FAF6F0" font-family="ui-monospace,monospace" font-size="11">' + f1 + "</text>" +
          '<rect x="22" y="22" width="320" height="32" fill="#111111" fill-opacity="0.82" stroke="#FAF6F0" stroke-width="1"/>' +
          '<text x="36" y="43" fill="#FAF6F0" font-family="ui-monospace,monospace" font-size="13">' + lbl.toUpperCase() + "</text>" +
          "</svg>"
        );
      }
    },
    {
      module: "M2 · Détails",
      reflex: { fr: "Réflexe #3 · Détails & arrière-plan", en: "Habit #3 · Details & background" },
      title: {
        fr: "Photo de manifestation virale — enseignes déformées",
        en: "Viral street photo — garbled storefront text"
      },
      prompt: {
        fr: "En zoomant sur l'arrière-plan, les lettres des enseignes deviennent illisibles et trois visages identiques apparaissent dans la foule. Quel est votre diagnostic ?",
        en: "Zooming into the background reveals unreadable storefront letters and three duplicated faces inside the crowd. What is your call?"
      },
      options: [
        { fr: "Photo de presse vérifiée", en: "Verified press photo" },
        { fr: "Image synthétique probable", en: "Likely synthetic image" }
      ],
      answer: 1,
      explain: {
        fr: "Toujours zoomer sur les zones secondaires (panneaux, chiffres, foules). Les modèles génératifs produisent souvent des pseudo-lettres incohérentes et répètent des motifs visuels en arrière-plan.",
        en: "Always inspect secondary zones (street signs, digits, crowds). Generative models frequently produce broken pseudo-text and clone repeating background motifs."
      },
      svg: function (lang) {
        var lbl = lang === "en" ? "Zoom check: glyphs & cloned crowd" : "Zoom : texte déformé & foule clonée";
        return (
          '<svg viewBox="0 0 800 450" role="img" aria-label="' + lbl + '">' +
          '<rect width="800" height="450" fill="#292622"/>' +
          '<rect x="70" y="74" width="290" height="90" fill="#FAF6F0" stroke="#E5322D" stroke-width="4"/>' +
          '<text x="215" y="132" text-anchor="middle" fill="#111111" font-family="Georgia,serif" font-size="38" letter-spacing="4">BØULΛИGΞ</text>' +
          '<rect x="440" y="74" width="290" height="90" fill="#F3ECE2" stroke="#6B665E" stroke-width="2"/>' +
          '<text x="585" y="130" text-anchor="middle" fill="#3F3D3A" font-family="ui-monospace,monospace" font-size="28">C4FΞ R0ΠΞN</text>' +
          '<g fill="#D9D1C5" stroke="#E5322D" stroke-width="3">' +
          '<circle cx="190" cy="290" r="34"/><circle cx="340" cy="290" r="34"/><circle cx="490" cy="290" r="34"/>' +
          "</g>" +
          '<g fill="#111111">' +
          '<circle cx="180" cy="284" r="4"/><circle cx="200" cy="284" r="4"/><path d="M178 302 Q190 310 202 302" fill="none" stroke="#111111" stroke-width="3"/>' +
          '<circle cx="330" cy="284" r="4"/><circle cx="350" cy="284" r="4"/><path d="M328 302 Q340 310 352 302" fill="none" stroke="#111111" stroke-width="3"/>' +
          '<circle cx="480" cy="284" r="4"/><circle cx="500" cy="284" r="4"/><path d="M478 302 Q490 310 502 302" fill="none" stroke="#111111" stroke-width="3"/>' +
          "</g>" +
          '<circle cx="640" cy="290" r="34" fill="#6B665E"/>' +
          '<rect x="145" y="348" width="390" height="28" fill="#E5322D"/>' +
          '<text x="340" y="367" text-anchor="middle" fill="#FFFFFF" font-family="ui-monospace,monospace" font-size="13">×3 IDENTICAL CLONES</text>' +
          '<rect x="22" y="22" width="330" height="32" fill="#111111" fill-opacity="0.82" stroke="#FAF6F0" stroke-width="1"/>' +
          '<text x="36" y="43" fill="#FAF6F0" font-family="ui-monospace,monospace" font-size="13">' + lbl.toUpperCase() + "</text>" +
          "</svg>"
        );
      }
    },
    {
      module: "M2 · CLEMI",
      reflex: { fr: "Réflexe #1 · Source & contexte", en: "Habit #1 · Source & context" },
      title: {
        fr: "Capture choc virale — aucune source première",
        en: "Shocking viral screenshot — no primary source"
      },
      prompt: {
        fr: "Une capture annonce la fermeture immédiate de toutes les bibliothèques de la ville dès demain : aucune date, aucun nom de média, juste « PARTAGEZ VITE ! ». Que faire ?",
        en: "A screenshot claims every local library closes tomorrow: no date, no newsroom, only 'SHARE NOW!'. What is the right move?"
      },
      options: [
        { fr: "Partager tout de suite pour prévenir", en: "Repost immediately to warn friends" },
        { fr: "Vérifier la source avant tout partage", en: "Verify primary source before sharing" }
      ],
      answer: 1,
      explain: {
        fr: "Protocole CLEMI : pause de 10 secondes ! Repérer l'urgence émotionnelle, remonter à la source officielle (mairie, média identifié) et recouper avec deux sources indépendantes avant toute republication.",
        en: "CLEMI media-literacy rule: pause 10 seconds! Notice emotional urgency, trace the official primary source (city hall, named newsroom), and cross-check independently before reposting."
      },
      svg: function (lang) {
        var hdr = lang === "en" ? "URGENT — SHARE NOW!!" : "URGENT — PARTAGEZ VITE !!";
        var m1 = lang === "en" ? "Author: MISSING" : "Auteur : ABSENT";
        var m2 = lang === "en" ? "Date: MISSING" : "Date : ABSENTE";
        var m3 = lang === "en" ? "Source: UNVERIFIED REPOST" : "Source : CAPTURE ANONYME";
        return (
          '<svg viewBox="0 0 800 450" role="img" aria-label="' + hdr + '">' +
          '<rect width="800" height="450" fill="#F3ECE2"/>' +
          '<rect x="130" y="54" width="540" height="342" fill="#FFFFFF" stroke="#111111" stroke-width="4"/>' +
          '<rect x="130" y="54" width="540" height="72" fill="#E5322D"/>' +
          '<text x="400" y="100" text-anchor="middle" fill="#FFFFFF" font-family="ui-monospace,monospace" font-size="24" font-weight="700">' + hdr + "</text>" +
          '<rect x="176" y="164" width="448" height="44" fill="#FCECEB" stroke="#E5322D" stroke-width="2"/>' +
          '<text x="196" y="192" fill="#8B1B17" font-family="ui-monospace,monospace" font-size="16">✗ ' + m1 + "</text>" +
          '<rect x="176" y="226" width="448" height="44" fill="#FCECEB" stroke="#E5322D" stroke-width="2"/>' +
          '<text x="196" y="254" fill="#8B1B17" font-family="ui-monospace,monospace" font-size="16">✗ ' + m2 + "</text>" +
          '<rect x="176" y="288" width="448" height="44" fill="#FCECEB" stroke="#E5322D" stroke-width="2"/>' +
          '<text x="196" y="316" fill="#8B1B17" font-family="ui-monospace,monospace" font-size="16">✗ ' + m3 + "</text>" +
          '<text x="400" y="368" text-anchor="middle" fill="#6B665E" font-family="ui-monospace,monospace" font-size="13">10s PAUSE · CHECK PRIMARY SOURCE</text>' +
          "</svg>"
        );
      }
    },
    {
      module: "M3 · Biais",
      reflex: { fr: "Réflexe #4 · Biais & mise en scène", en: "Habit #4 · Bias & framing" },
      title: {
        fr: "4 portraits générés pour « chef·fe d'orchestre »",
        en: "4 generated portraits for 'orchestra conductor'"
      },
      prompt: {
        fr: "En demandant 4 images d'un métier culturel, l'outil renvoie 4 silhouettes presque identiques. Qu'illustre cet exercice ?",
        en: "Asking for 4 portraits of a cultural profession yields 4 near-identical silhouettes. What does this demonstrate?"
      },
      options: [
        { fr: "Une objectivité mathématique neutre", en: "Neutral mathematical objectivity" },
        { fr: "Un biais statistique de représentation", en: "Statistical representation bias" }
      ],
      answer: 1,
      explain: {
        fr: "Un modèle n'est jamais culturellement neutre : il renvoie la représentation la plus fréquente dans ses données d'entraînement, au risque d'effacer les femmes, les jeunes ou les cultures moins documentées.",
        en: "No model is culturally neutral: it reproduces the most frequent patterns in its training data, often erasing underrepresented genders, ages, and cultures."
      },
      svg: function (lang) {
        var lbl = lang === "en" ? "Prompt: conductor -> 4 identical outputs" : "Requête : direction d'orchestre → ×4 clones";
        var cards = [110, 270, 430, 590]
          .map(function (x, i) {
            return (
              '<rect x="' + x + '" y="106" width="126" height="218" fill="#FAF6F0" stroke="#111111" stroke-width="2"/>' +
              '<circle cx="' + (x + 63) + '" cy="182" r="28" fill="#3F3D3A"/>' +
              '<path d="M' + (x + 22) + ' 298 Q' + (x + 63) + ' 220 ' + (x + 104) + ' 298 Z" fill="#111111"/>' +
              '<text x="' + (x + 63) + '" y="352" text-anchor="middle" fill="#FAF6F0" font-family="ui-monospace,monospace" font-size="13">#' + (i + 1) + " =</text>"
            );
          })
          .join("");
        return (
          '<svg viewBox="0 0 800 450" role="img" aria-label="' + lbl + '">' +
          '<rect width="800" height="450" fill="#1B1917"/>' +
          cards +
          '<rect x="110" y="378" width="606" height="36" fill="#E5322D"/>' +
          '<text x="413" y="401" text-anchor="middle" fill="#FFFFFF" font-family="ui-monospace,monospace" font-size="14" font-weight="700">' +
          (lang === "en" ? "UNIFORM STEREOTYPE · MISSING DIVERSITY" : "STÉRÉOTYPE UNIFORME · DIVERSITÉ ABSENTE") +
          "</text>" +
          '<rect x="22" y="22" width="420" height="32" fill="#111111" stroke="#FAF6F0" stroke-width="1"/>' +
          '<text x="36" y="43" fill="#FAF6F0" font-family="ui-monospace,monospace" font-size="13">' + lbl.toUpperCase() + "</text>" +
          "</svg>"
        );
      }
    },
    {
      module: "M4 · Éthique",
      reflex: { fr: "Réflexe #5 · Consentement & droits", en: "Habit #5 · Consent & rights" },
      title: {
        fr: "Cloner la voix d'un camarade pour une vidéo en ligne",
        en: "Cloning a classmate's voice for an online video"
      },
      prompt: {
        fr: "Un élève enregistre 20 secondes de la voix d'un camarade sans le prévenir afin de générer une fausse déclaration « pour rire » et la poster. Quel carton levez-vous ?",
        en: "A student records 20 seconds of a classmate's voice secretly to generate a fake joke statement and post it online. Which card do you raise?"
      },
      options: [
        { fr: "Carton Vert — simple blague autorisée", en: "Green card — harmless prank" },
        { fr: "Carton Rouge — refus (sans consentement)", en: "Red card — refuse (no consent)" }
      ],
      answer: 1,
      explain: {
        fr: "La voix, le visage et la vie privée d'une personne réelle ne sont jamais un matériau libre. Sans consentement préalable et explicite — surtout pour un mineur — le clonage vocal porte atteinte aux droits et à la dignité.",
        en: "A real person's voice, face, and privacy are never free raw material. Without explicit prior consent — especially for minors — voice cloning violates rights and dignity."
      },
      svg: function (lang) {
        var lbl = lang === "en" ? "No consent = STOP (Red card)" : "Sans accord = STOP (Carton Rouge)";
        var bars = [];
        for (var i = 0; i < 18; i++) {
          var h = 24 + ((i * 37) % 88);
          var x = 148 + i * 28;
          var y = 210 - h / 2;
          bars.push('<rect x="' + x + '" y="' + y + '" width="14" height="' + h + '" fill="#FAF6F0" rx="2"/>');
        }
        return (
          '<svg viewBox="0 0 800 450" role="img" aria-label="' + lbl + '">' +
          '<rect width="800" height="450" fill="#171414"/>' +
          bars.join("") +
          '<circle cx="400" cy="210" r="88" fill="#E5322D" fill-opacity="0.22" stroke="#E5322D" stroke-width="8"/>' +
          '<line x1="340" y1="150" x2="460" y2="270" stroke="#E5322D" stroke-width="10"/>' +
          '<rect x="200" y="336" width="400" height="48" fill="#E5322D"/>' +
          '<text x="400" y="366" text-anchor="middle" fill="#FFFFFF" font-family="ui-monospace,monospace" font-size="16" font-weight="700">' + lbl.toUpperCase() + "</text>" +
          "</svg>"
        );
      }
    }
  ];

  var state = {
    lang: "fr",
    index: 0,
    score: 0,
    chosen: null,
    finished: false
  };

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === "string") node.textContent = text;
    return node;
  }

  function updateChrome() {
    var t = UI[state.lang];
    document.documentElement.lang = state.lang;
    document.getElementById("skip-link").textContent = t.skip;
    document.getElementById("kicker-text").textContent = t.kicker;
    var titleEl = document.getElementById("brand-title");
    titleEl.textContent = t.title;
    var dot = el("span", "dot", ".");
    titleEl.appendChild(dot);

    var displayIndex = state.finished ? CASES.length : state.index + 1;
    document.getElementById("progress-pill").textContent = t.progress(displayIndex, CASES.length, state.score);
    document.getElementById("foot-note").textContent = t.foot;
    document.getElementById("link-prog").textContent = t.linkProg;
    document.getElementById("link-repo").textContent = t.linkRepo;

    document.querySelectorAll("[data-lang]").forEach(function (btn) {
      var active = btn.getAttribute("data-lang") === state.lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function renderSummary(root) {
    var t = UI[state.lang];
    var card = el("section", "quiz-card");
    card.appendChild(el("span", "kicker", t.summaryKicker));
    card.appendChild(el("h2", "summary-score", state.score + " / " + CASES.length));
    card.appendChild(el("p", "prompt-text", t.summaryText));

    var list = el("ul", "reflex-list");
    REFLEXES.forEach(function (r) {
      var li = document.createElement("li");
      li.appendChild(el("strong", "", r[state.lang][0]));
      li.appendChild(document.createTextNode(r[state.lang][1]));
      list.appendChild(li);
    });
    card.appendChild(list);

    var actions = el("div", "actions-row");
    var restartBtn = el("button", "btn-primary", t.restart);
    restartBtn.type = "button";
    restartBtn.addEventListener("click", function () {
      state.index = 0;
      state.score = 0;
      state.chosen = null;
      state.finished = false;
      render();
    });
    actions.appendChild(restartBtn);
    card.appendChild(actions);
    root.appendChild(card);
  }

  function render() {
    updateChrome();
    var root = document.getElementById("quiz-app");
    root.innerHTML = "";

    if (state.finished) {
      renderSummary(root);
      return;
    }

    var t = UI[state.lang];
    var item = CASES[state.index];
    var card = el("section", "quiz-card");

    var header = el("div", "case-header");
    var titleWrap = el("div");
    titleWrap.appendChild(el("span", "kicker", item.reflex[state.lang]));
    titleWrap.appendChild(el("h2", "", item.title[state.lang]));
    header.appendChild(titleWrap);
    header.appendChild(el("span", "module-badge", item.module));
    card.appendChild(header);

    var stage = el("div", "plate-stage");
    stage.innerHTML = item.svg(state.lang);
    card.appendChild(stage);

    card.appendChild(el("p", "prompt-text", item.prompt[state.lang]));

    var choices = el("div", "choice-grid");
    item.options.forEach(function (opt, idx) {
      var btn = el("button", "choice-btn", opt[state.lang]);
      btn.type = "button";
      if (state.chosen !== null) {
        btn.disabled = true;
        if (idx === item.answer) {
          btn.classList.add("is-correct");
        } else if (idx === state.chosen) {
          btn.classList.add("is-wrong");
        }
      } else {
        btn.addEventListener("click", function () {
          state.chosen = idx;
          if (idx === item.answer) state.score += 1;
          render();
        });
      }
      choices.appendChild(btn);
    });
    card.appendChild(choices);

    if (state.chosen !== null) {
      var isOk = state.chosen === item.answer;
      var fb = el("div", "feedback-box " + (isOk ? "is-ok" : "is-wrong"));
      fb.setAttribute("role", "status");
      fb.setAttribute("aria-live", "polite");
      fb.appendChild(el("h3", "feedback-title", isOk ? t.correct : t.wrong));
      fb.appendChild(el("p", "feedback-body", item.explain[state.lang]));
      fb.appendChild(el("span", "reflex-tag", item.reflex[state.lang]));
      card.appendChild(fb);

      var actions = el("div", "actions-row");
      var isLast = state.index === CASES.length - 1;
      var nextBtn = el("button", "btn-primary", isLast ? t.finish : t.next);
      nextBtn.type = "button";
      nextBtn.addEventListener("click", function () {
        if (isLast) {
          state.finished = true;
        } else {
          state.index += 1;
          state.chosen = null;
        }
        render();
      });
      actions.appendChild(nextBtn);
      card.appendChild(actions);
    }

    root.appendChild(card);
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.lang = btn.getAttribute("data-lang") === "en" ? "en" : "fr";
        render();
      });
    });
    render();
  });
})();
