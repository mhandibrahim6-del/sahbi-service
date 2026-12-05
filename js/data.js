// Données de démonstration : catégories, villes, prestataires et base de connaissances du chatbot.
// Les prestataires sont fictifs.

const CITIES = ["Oujda", "Nador", "Berkane", "Taourirt"];

const CATEGORIES = [
  { id: "plomberie", label: "Plomberie", icon: "fa-faucet-drip", color: "#2f80ed" },
  { id: "electricite", label: "Électricité", icon: "fa-bolt", color: "#f2a900" },
  { id: "climatisation", label: "Climatisation", icon: "fa-snowflake", color: "#00a3a3" },
  { id: "electromenager", label: "Électroménager", icon: "fa-blender", color: "#8e44ad" },
  { id: "menage", label: "Ménage", icon: "fa-broom", color: "#27ae60" },
  { id: "peinture", label: "Peinture", icon: "fa-paint-roller", color: "#e67e22" },
  { id: "menuiserie", label: "Menuiserie", icon: "fa-hammer", color: "#a0522d" },
  { id: "coiffure", label: "Coiffure à domicile", icon: "fa-scissors", color: "#e84393" },
  { id: "cours", label: "Cours particuliers", icon: "fa-book-open", color: "#3d5afe" },
];

// statut : "disponible" | "occupe" | "bientot"
const PROVIDERS = [
  { id: 1, name: "Youssef El Amrani", category: "plomberie", city: "Oujda", rating: 4.8, reviews: 126, price: 150, distance: 1.2, status: "disponible", experience: 9, skills: ["fuites", "chauffe-eau", "canalisations bouchées", "sanitaires"], bio: "Plombier depuis 9 ans, interventions rapides sur fuites et chauffe-eau." },
  { id: 2, name: "Karim Bouziane", category: "plomberie", city: "Oujda", rating: 4.5, reviews: 74, price: 120, distance: 3.4, status: "bientot", experience: 5, skills: ["robinetterie", "fuites", "WC"], bio: "Réparation et remplacement de robinets, chasses d'eau et joints." },
  { id: 3, name: "Hamid Ouali", category: "plomberie", city: "Nador", rating: 4.7, reviews: 88, price: 140, distance: 2.1, status: "disponible", experience: 12, skills: ["canalisations bouchées", "chauffe-eau", "installation"], bio: "Débouchage et installation sanitaire complète." },
  { id: 4, name: "Rachid Tahiri", category: "electricite", city: "Oujda", rating: 4.9, reviews: 152, price: 180, distance: 2.0, status: "disponible", experience: 14, skills: ["tableau électrique", "pannes", "prises", "éclairage"], bio: "Électricien agréé, diagnostic de pannes et mise aux normes." },
  { id: 5, name: "Said Mernissi", category: "electricite", city: "Nador", rating: 4.4, reviews: 41, price: 150, distance: 4.5, status: "occupe", experience: 6, skills: ["prises", "éclairage", "interphone"], bio: "Installation d'éclairage, prises et interphones." },
  { id: 6, name: "Imane Lahlou", category: "electricite", city: "Berkane", rating: 4.6, reviews: 37, price: 160, distance: 1.8, status: "disponible", experience: 7, skills: ["pannes", "disjoncteurs", "câblage"], bio: "Recherche de pannes et remplacement de disjoncteurs." },
  { id: 7, name: "Omar Fassi", category: "climatisation", city: "Oujda", rating: 4.7, reviews: 63, price: 250, distance: 3.0, status: "disponible", experience: 8, skills: ["recharge gaz", "nettoyage", "installation"], bio: "Installation, entretien et recharge de climatiseurs toutes marques." },
  { id: 8, name: "Nabil Chraibi", category: "climatisation", city: "Nador", rating: 4.3, reviews: 29, price: 220, distance: 5.2, status: "bientot", experience: 4, skills: ["nettoyage", "dépannage"], bio: "Nettoyage et dépannage de climatiseurs split." },
  { id: 9, name: "Mustapha Idrissi", category: "electromenager", city: "Oujda", rating: 4.6, reviews: 95, price: 160, distance: 2.6, status: "disponible", experience: 11, skills: ["machine à laver", "réfrigérateur", "four"], bio: "Réparation de machines à laver, frigos et fours." },
  { id: 10, name: "Adil Benjelloun", category: "electromenager", city: "Berkane", rating: 4.2, reviews: 22, price: 140, distance: 3.9, status: "disponible", experience: 3, skills: ["machine à laver", "lave-vaisselle"], bio: "Diagnostic gratuit pour machines à laver et lave-vaisselle." },
  { id: 11, name: "Fatima Zahra Alaoui", category: "menage", city: "Oujda", rating: 4.9, reviews: 210, price: 100, distance: 1.5, status: "disponible", experience: 10, skills: ["ménage complet", "repassage", "grand nettoyage"], bio: "Ménage régulier ou grand nettoyage, matériel fourni." },
  { id: 12, name: "Khadija Ennaji", category: "menage", city: "Nador", rating: 4.7, reviews: 89, price: 90, distance: 2.4, status: "occupe", experience: 6, skills: ["ménage complet", "vitres"], bio: "Ménage et nettoyage de vitres." },
  { id: 13, name: "Hassan Ait Lahcen", category: "peinture", city: "Oujda", rating: 4.5, reviews: 48, price: 200, distance: 4.0, status: "disponible", experience: 15, skills: ["peinture intérieure", "enduit", "humidité"], bio: "Peinture intérieure et traitement des murs humides." },
  { id: 14, name: "Abdelali Saidi", category: "menuiserie", city: "Taourirt", rating: 4.6, reviews: 31, price: 180, distance: 2.2, status: "disponible", experience: 13, skills: ["portes", "serrures", "meubles"], bio: "Réparation de portes, serrures et montage de meubles." },
  { id: 15, name: "Salma Berrada", category: "coiffure", city: "Oujda", rating: 4.8, reviews: 140, price: 120, distance: 1.1, status: "disponible", experience: 8, skills: ["coupe", "brushing", "coiffure de fête"], bio: "Coiffure à domicile pour femmes et enfants." },
  { id: 16, name: "Mehdi Kettani", category: "coiffure", city: "Nador", rating: 4.4, reviews: 52, price: 80, distance: 2.9, status: "bientot", experience: 5, skills: ["coupe homme", "barbe"], bio: "Barbier à domicile." },
  { id: 17, name: "Sara Benali", category: "cours", city: "Oujda", rating: 4.9, reviews: 67, price: 100, distance: 2.3, status: "disponible", experience: 6, skills: ["maths", "physique", "bac"], bio: "Cours de maths et physique, préparation au bac." },
  { id: 18, name: "Yassine Haddad", category: "cours", city: "Berkane", rating: 4.5, reviews: 19, price: 80, distance: 1.7, status: "disponible", experience: 3, skills: ["français", "anglais"], bio: "Cours de langues, collège et lycée." },
];

// Base de connaissances du chatbot.
// Chaque problème : mots-clés (FR, darija en lettres latines, arabe), conseils immédiats, et éventuellement un danger.
const KNOWLEDGE = [
  {
    category: "plomberie",
    keywords: ["plomb", "eau", "robinet", "lavabo", "evier", "douche", "wc", "toilette", "chasse", "tuyau", "lma", "l'ma", "robini", "bitlma", "ماء", "الما", "روبيني", "بلومبي"],
    issues: [
      { id: "fuite", label: "Fuite d'eau", keywords: ["fuite", "fuit", "coule", "goutte", "inond", "kaycoule", "kaysil", "kayqter", "تسرب", "كيسيل"], tips: ["Fermez le robinet d'arrêt général (souvent près du compteur ou sous l'évier).", "Coupez l'électricité de la pièce si l'eau approche des prises.", "Épongez et placez un seau sous la fuite en attendant le plombier."], urgentByDefault: true },
      { id: "bouchon", label: "Canalisation bouchée", keywords: ["bouch", "evacu", "mbloki", "msdod", "مسدود", "ne s'ecoule", "stagne"], tips: ["Évitez les produits chimiques agressifs : ils abîment les tuyaux.", "Essayez une ventouse ou de l'eau très chaude avec du bicarbonate et du vinaigre.", "Si plusieurs évacuations sont bouchées en même temps, le problème est sur la conduite principale : appelez un plombier."] },
      { id: "chauffe-eau", label: "Chauffe-eau / pas d'eau chaude", keywords: ["chauffe", "eau chaude", "chauffage", "chofo", "سخان", "skhoun", "l'ma skhoun", "chaude"], tips: ["Vérifiez que le gaz (bouteille) ou l'électricité arrive bien au chauffe-eau.", "Pour un chauffe-eau à gaz : si vous sentez une odeur de gaz, ne l'allumez pas et aérez.", "Notez la marque et le modèle : le plombier pourra prévoir la pièce."] },
      { id: "gaz", label: "Odeur de gaz / installation gaz", keywords: ["gaz", "bouta", "butane", "بوطا"], tips: ["Ne rallumez rien tant que l'odeur n'a pas disparu.", "Faites vérifier le tuyau, le détendeur et le raccord de la bouteille avant de réutiliser l'appareil."], danger: true, urgentByDefault: true },
    ],
  },
  {
    category: "electricite",
    keywords: ["electri", "courant", "lumiere", "lampe", "prise", "disjonct", "tableau", "fusible", "trisinti", "triciti", "do", "ضو", "الضو", "كهرباء", "بريز"],
    issues: [
      { id: "danger-elec", label: "Odeur de brûlé, étincelles ou fils à nu", keywords: ["brul", "fumee", "etincel", "fil nu", "fils nus", "electrocut", "kaychal", "داخان", "عافية", "شرارة", "ريحة"], tips: ["Coupez immédiatement le disjoncteur général.", "Ne touchez à rien et éloignez les enfants.", "En cas de feu ou de fumée importante, sortez et appelez la Protection civile au 15."], danger: true, urgentByDefault: true },
      { id: "panne", label: "Panne de courant", keywords: ["panne", "coupure", "plus de courant", "pas de courant", "tfa", "mafihch do", "ماكاينش الضو", "طفا"], tips: ["Regardez si vos voisins ont aussi une coupure : si oui, c'est le réseau, appelez votre fournisseur d'électricité.", "Sinon, vérifiez le disjoncteur général et remettez-le en position haute.", "S'il saute de nouveau, débranchez tous les appareils puis réarmez : l'appareil qui le fait sauter est souvent en cause."], urgentByDefault: true },
      { id: "disjoncteur", label: "Le disjoncteur saute / prise qui ne marche pas", keywords: ["saute", "prise", "disjonct", "kaytih", "kayqta3", "بريز"], tips: ["Débranchez les appareils de la prise ou du circuit concerné.", "Réarmez le disjoncteur. S'il saute encore sans appareil branché, le défaut est dans l'installation.", "N'ouvrez pas une prise sans avoir coupé le courant."] },
    ],
  },
  {
    category: "climatisation",
    keywords: ["clim", "climatiseur", "climatisation", "split", "kilmatizor", "مكيف", "كليم"],
    issues: [
      { id: "froid", label: "Ne refroidit plus", keywords: ["refroid", "froid", "chaud", "ne fait", "mabqach", "سخون", "gaz", "recharge"], tips: ["Nettoyez les filtres (sous le capot de l'unité intérieure) : un filtre sale réduit beaucoup le froid.", "Vérifiez que le mode est bien sur « Froid » et la température réglée plus bas que la pièce.", "Si l'unité extérieure ne tourne pas ou si de la glace se forme, il peut manquer du gaz : appelez un technicien."] },
      { id: "fuite-clim", label: "Fuite d'eau de la clim", keywords: ["fuite", "coule", "goutte", "eau"], tips: ["Éteignez la clim et protégez le mur et le sol.", "La cause la plus fréquente est un tuyau d'évacuation bouché ou des filtres sales.", "Un technicien peut nettoyer l'évacuation en une intervention courte."] },
    ],
  },
  {
    category: "electromenager",
    keywords: ["machine a laver", "machine", "frigo", "refrigerateur", "four", "lave-vaisselle", "lave vaisselle", "congelateur", "tallaja", "telaja", "تلاجة", "ماكينة", "صابون"],
    issues: [
      { id: "machine", label: "Machine à laver en panne", keywords: ["machine", "laver", "vidange", "essor", "tambour", "ماكينة"], tips: ["Vérifiez la prise, le robinet d'arrivée d'eau et que la porte est bien fermée.", "Si elle ne vidange pas, nettoyez le filtre de vidange (trappe en bas à l'avant) avec une serviette en dessous.", "Notez le code erreur affiché : il aide le réparateur."] },
      { id: "frigo", label: "Réfrigérateur ne refroidit plus", keywords: ["frigo", "refrig", "congel", "tallaja", "telaja", "تلاجة"], tips: ["Vérifiez le thermostat et que la porte ferme bien (joint).", "Laissez de l'espace derrière le frigo pour l'aération.", "Mettez les aliments sensibles au frais ailleurs si la panne dure plus de quelques heures."] },
    ],
  },
  {
    category: "menage",
    keywords: ["menage", "nettoy", "propre", "repassage", "vitre", "tanqiya", "تنقية", "نقاوة", "خدامة"],
    issues: [
      { id: "menage", label: "Ménage ou grand nettoyage", keywords: ["menage", "nettoy", "grand", "vitre", "repassage"], tips: ["Indiquez la surface approximative et le nombre de pièces pour un devis plus juste.", "Précisez si le matériel et les produits doivent être fournis."] },
    ],
  },
  {
    category: "peinture",
    keywords: ["peint", "mur", "humidit", "moisi", "enduit", "sbagha", "صباغة", "رطوبة"],
    issues: [
      { id: "peinture", label: "Peinture ou mur abîmé", keywords: ["peint", "mur", "humidit", "moisi", "fissure"], tips: ["En cas de taches d'humidité, il faut d'abord traiter la cause (fuite, infiltration) avant de repeindre.", "Mesurez la surface des murs à peindre pour faciliter le devis."] },
    ],
  },
  {
    category: "menuiserie",
    keywords: ["porte", "serrure", "cle", "meuble", "placard", "fenetre", "bois", "nejjar", "نجار", "باب", "ساروت"],
    issues: [
      { id: "serrure", label: "Porte ou serrure bloquée", keywords: ["porte", "serrure", "cle", "bloque", "ساروت", "باب"], tips: ["Si vous êtes enfermé dehors, ne forcez pas la serrure : vous risquez de l'abîmer davantage.", "Un peu de lubrifiant (ou de graphite) peut débloquer une serrure dure."], urgentByDefault: true },
      { id: "meuble", label: "Meuble à monter ou réparer", keywords: ["meuble", "placard", "montage", "monter", "armoire"], tips: ["Gardez la notice et vérifiez que toutes les pièces sont là avant le rendez-vous."] },
    ],
  },
  {
    category: "coiffure",
    keywords: ["coiff", "cheveux", "coupe", "barbe", "brushing", "mariage", "hfafa", "حلاق", "حفافة", "شعر"],
    issues: [
      { id: "coiffure", label: "Coiffure à domicile", keywords: ["coupe", "barbe", "brushing", "mariage", "fete"], tips: ["Précisez s'il s'agit d'une coupe, d'une coiffure de fête ou d'un soin, et pour combien de personnes."] },
    ],
  },
  {
    category: "cours",
    keywords: ["cours", "prof", "math", "physique", "francais", "anglais", "bac", "devoir", "soutien", "examen", "ostad", "استاذ", "دروس", "الباك"],
    issues: [
      { id: "cours", label: "Cours de soutien", keywords: ["math", "physique", "francais", "anglais", "bac", "examen"], tips: ["Indiquez le niveau (collège, lycée, bac) et la matière.", "Précisez la fréquence souhaitée (une fois, chaque semaine…)."] },
    ],
  },
];

// Urgences : détectées avant tout le reste.
const EMERGENCIES = [
  { id: "gaz", keywords: ["odeur de gaz", "sent le gaz", "fuite de gaz", "fuite gaz", "ri7at", "ri7a dial", "ريحة البوطا", "ريحة الغاز"], message: "Si vous sentez une odeur de gaz : fermez la bouteille ou l'arrivée de gaz, n'allumez ni lumière ni flamme, n'utilisez pas d'interrupteur, ouvrez les fenêtres et sortez. Appelez la Protection civile au 15 depuis l'extérieur.", category: "plomberie", issueId: "gaz" },
  { id: "feu", keywords: ["feu", "incendie", "en flammes", "عافية", "حريق"], message: "En cas de feu : sortez tout le monde et appelez immédiatement la Protection civile au 15. Ne restez pas dans le logement pour attendre un prestataire.", category: "electricite", issueId: "danger-elec" },
];
