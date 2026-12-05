// Sahbi, l'assistant : comprend le problème, donne les premiers gestes,
// puis recommande les prestataires les plus adaptés.
// Le moteur (SahbiBot) ne touche pas au DOM : il est testable seul.

function normalize(text) {
  return (" " + text + " ")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ًͯ-ْ]/g, "") // accents latins et voyelles arabes
    .replace(/[’`]/g, "'")
    .replace(/[^a-z0-9؀-ۿ' -]/g, " ")
    .replace(/\s+/g, " ");
}

// Un mot-clé court (3 lettres ou moins) doit être un mot entier ; sinon on cherche une sous-chaîne.
function hasKeyword(norm, kw) {
  const k = normalize(kw).trim();
  if (!k) return false;
  if (k.length <= 3) return norm.includes(" " + k + " ");
  return norm.includes(k);
}

function countMatches(norm, keywords) {
  return keywords.reduce((n, kw) => n + (hasKeyword(norm, kw) ? 1 : 0), 0);
}

function detectEmergency(text) {
  const norm = normalize(text);
  return EMERGENCIES.find((e) => countMatches(norm, e.keywords) > 0) || null;
}

// Renvoie { category, issue } ou null. Les mots-clés de problème comptent double.
function detectProblem(text, restrictCategory) {
  const norm = normalize(text);
  let best = null;
  for (const cat of KNOWLEDGE) {
    if (restrictCategory && cat.category !== restrictCategory) continue;
    const catScore = countMatches(norm, cat.keywords);
    for (const issue of cat.issues) {
      const score = catScore + 2 * countMatches(norm, issue.keywords);
      if (score > 0 && (!best || score > best.score)) best = { category: cat.category, issue, score };
    }
  }
  if (!best && restrictCategory) {
    const cat = KNOWLEDGE.find((c) => c.category === restrictCategory);
    if (cat) best = { category: cat.category, issue: cat.issues[0], score: 0 };
  }
  return best;
}

function detectCity(text) {
  const norm = normalize(text);
  return CITIES.find((c) => norm.includes(normalize(c).trim())) || null;
}

function detectUrgency(text) {
  const norm = normalize(text);
  if (countMatches(norm, ["pas presse", "pas urgent", "rien ne presse", "n'importe quand", "machi daruri", "ماشي ضروري"]) > 0) return "flexible";
  if (countMatches(norm, ["urgent", "urgence", "tout de suite", "maintenant", "aujourd'hui", "daba", "daruri", "دابا", "ضروري", "vite", "immediat"]) > 0) return "urgent";
  if (countMatches(norm, ["semaine", "demain", "bientot", "ghda", "غدا"]) > 0) return "semaine";
  return null;
}

// Classement : même ville d'abord, puis disponibilité (prioritaire si urgent), note, distance.
function rankProviders(providers, category, city, urgency) {
  const statusWeight = { disponible: 2, bientot: 1, occupe: 0 };
  return providers
    .filter((p) => p.category === category)
    .map((p) => {
      let score = p.rating * 10 - p.distance;
      if (city && p.city === city) score += 40;
      score += statusWeight[p.status] * (urgency === "urgent" ? 15 : 5);
      return { provider: p, score };
    })
    .sort((a, b) => b.score - a.score)
    .map((x) => x.provider);
}

const URGENCY_LABELS = { urgent: "Urgent (aujourd'hui)", semaine: "Cette semaine", flexible: "Pas pressé" };

class SahbiBot {
  constructor(getProviders) {
    this.getProviders = getProviders;
    this.reset();
  }

  reset() {
    this.state = { step: "problem", category: null, issue: null, urgency: null, city: null, description: "" };
  }

  greeting() {
    return [{
      text: "Salam ! Je suis Sahbi, ton assistant. Décris-moi ton problème avec tes mots (français, darija ou arabe) : par exemple « l'eau coule sous l'évier » ou « le disjoncteur saute ». Je te dis quoi faire tout de suite et je te trouve le bon prestataire.",
      quick: CATEGORIES.slice(0, 6).map((c) => ({ label: c.label, value: "cat:" + c.id })),
    }];
  }

  // Point d'entrée : renvoie une liste de messages du bot.
  // Un message = { text, quick?: [{label, value}], providers?: [provider], danger?: bool }
  reply(input) {
    const text = String(input || "").trim();
    if (!text) return [];
    const norm = normalize(text);
    if (countMatches(norm, ["recommencer", "reset", "nouveau probleme", "autre probleme"]) > 0) {
      this.reset();
      return this.greeting();
    }

    const out = [];
    const s = this.state;

    // Choix d'une catégorie via bouton
    if (text.startsWith("cat:")) {
      const catId = text.slice(4);
      const cat = CATEGORIES.find((c) => c.id === catId);
      if (cat) {
        s.category = catId;
        const kb = KNOWLEDGE.find((k) => k.category === catId);
        if (kb && kb.issues.length > 1) {
          s.step = "issue";
          return [{ text: `${cat.label} : quel est le problème exactement ?`, quick: kb.issues.map((i) => ({ label: i.label, value: "issue:" + i.id })) }];
        }
        s.issue = kb ? kb.issues[0] : null;
        return this.afterIssue();
      }
    }

    if (text.startsWith("issue:")) {
      const kb = KNOWLEDGE.find((k) => k.category === s.category);
      const issue = kb && kb.issues.find((i) => i.id === text.slice(6));
      if (issue) {
        s.issue = issue;
        return this.afterIssue();
      }
    }

    if (text.startsWith("urg:")) {
      s.urgency = text.slice(4);
      return this.next();
    }

    if (text.startsWith("city:")) {
      s.city = text.slice(5);
      return this.next();
    }

    // Texte libre : on capte tout ce qu'on peut (urgence, problème, ville, urgence)
    const emergency = detectEmergency(text);
    if (emergency) {
      out.push({ text: "⚠️ " + emergency.message, danger: true });
      s.urgency = "urgent";
      if (!s.issue) {
        s.category = emergency.category;
        const kb = KNOWLEDGE.find((k) => k.category === emergency.category);
        s.issue = kb.issues.find((i) => i.id === emergency.issueId) || null;
      }
      s.description = s.description ? s.description + " / " + text : text;
      const c = detectCity(text);
      if (c) s.city = c;
      if (s.issue) {
        const cat = CATEGORIES.find((x) => x.id === s.category);
        out.push({ text: `Une fois en sécurité, je te trouve un ${cat.label.toLowerCase() === "plomberie" ? "plombier" : "électricien"} pour vérifier l'installation.` });
        return out.concat(this.next());
      }
    }

    s.description = s.description ? s.description + " / " + text : text;
    const city = detectCity(text);
    if (city) s.city = city;
    const urgency = detectUrgency(text);
    if (urgency) s.urgency = urgency;

    if (s.step === "problem" || s.step === "issue" || !s.issue) {
      const found = detectProblem(text, s.step === "issue" ? s.category : null);
      if (found) {
        s.category = found.category;
        s.issue = found.issue;
        return out.concat(this.afterIssue());
      }
      if (s.category) {
        // urgence détectée sans problème précis : on prend le premier problème de la catégorie
        const kb = KNOWLEDGE.find((k) => k.category === s.category);
        s.issue = kb.issues[0];
        return out.concat(this.afterIssue());
      }
      out.push({
        text: "Je n'ai pas bien compris le type de problème. Peux-tu préciser, ou choisir une catégorie ?",
        quick: CATEGORIES.map((c) => ({ label: c.label, value: "cat:" + c.id })),
      });
      return out;
    }

    return out.concat(this.next());
  }

  afterIssue() {
    const s = this.state;
    const out = [];
    const cat = CATEGORIES.find((c) => c.id === s.category);
    if (s.issue) {
      if (s.issue.urgentByDefault && !s.urgency) s.urgency = "urgent";
      out.push({
        text: `J'ai compris : ${cat.label.toLowerCase()}, « ${s.issue.label} ».\nEn attendant le prestataire :\n• ` + s.issue.tips.join("\n• "),
        danger: !!s.issue.danger,
      });
    }
    return out.concat(this.next());
  }

  // Pose la prochaine question manquante, ou recommande.
  next() {
    const s = this.state;
    if (!s.urgency) {
      s.step = "urgency";
      return [{ text: "C'est pour quand ?", quick: Object.entries(URGENCY_LABELS).map(([v, l]) => ({ label: l, value: "urg:" + v })) }];
    }
    if (!s.city) {
      s.step = "city";
      return [{ text: "Dans quelle ville ?", quick: CITIES.map((c) => ({ label: c, value: "city:" + c })) }];
    }
    return this.recommend();
  }

  recommend() {
    const s = this.state;
    s.step = "done";
    const ranked = rankProviders(this.getProviders(), s.category, s.city, s.urgency);
    const cat = CATEGORIES.find((c) => c.id === s.category);
    if (ranked.length === 0) {
      return [{ text: `Désolé, je n'ai pas encore de prestataire en ${cat.label.toLowerCase()}. Essaie une autre catégorie.`, quick: [{ label: "Recommencer", value: "recommencer" }] }];
    }
    const top = ranked.slice(0, 3);
    const local = top.filter((p) => p.city === s.city).length;
    let intro = `Voici les prestataires que je te conseille (${cat.label.toLowerCase()}, ${URGENCY_LABELS[s.urgency].toLowerCase()}, ${s.city}) :`;
    if (local === 0) intro = `Je n'ai personne à ${s.city} pour l'instant. Voici les plus proches disponibles :`;
    return [
      { text: intro, providers: top },
      { text: "Appuie sur « Réserver » : je remplis la demande avec ce que tu m'as décrit.", quick: [{ label: "Nouveau problème", value: "recommencer" }] },
    ];
  }
}

// Export pour les tests Node (ignoré dans le navigateur)
if (typeof module !== "undefined") {
  module.exports = { SahbiBot, normalize, detectProblem, detectEmergency, detectCity, detectUrgency, rankProviders };
}
