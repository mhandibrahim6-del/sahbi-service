// Interface de Sahbi Service : navigation, recherche, réservations, avis et assistant.

const STEPS = ["En attente", "Confirmée", "En route", "Terminée"];
const STATUS_LABELS = { disponible: "Disponible", occupe: "Occupé", bientot: "Bientôt disponible" };

// ---------- Stockage local (protégé : certains navigateurs le bloquent) ----------
const store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem("sahbi_" + key);
      return v ? JSON.parse(v) : fallback;
    } catch (e) {
      return fallback;
    }
  },
  set(key, value) {
    try { localStorage.setItem("sahbi_" + key, JSON.stringify(value)); } catch (e) { /* mode privé */ }
  },
};

const state = {
  city: store.get("city", "Oujda"),
  bookings: store.get("bookings", []),
  ratings: store.get("ratings", {}), // { providerId: { rating, reviews } }
};

function providers() {
  return PROVIDERS.map((p) => (state.ratings[p.id] ? { ...p, ...state.ratings[p.id] } : p));
}
function providerById(id) { return providers().find((p) => p.id === id); }
function categoryById(id) { return CATEGORIES.find((c) => c.id === id); }

// ---------- Utilitaires ----------
const $ = (sel) => document.querySelector(sel);

function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function initials(name) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}

let toastTimer;
function toast(message) {
  const t = $("#toast");
  t.textContent = message;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), 3000);
}

function formatDate(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function todayISO(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

// ---------- Navigation ----------
function showView(name) {
  document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === "view-" + name));
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === name));
  if (name === "bookings") renderBookings();
  if (name === "providers") renderProviderList();
  if (name === "chat") setTimeout(() => $("#chatText").focus(), 50);
  window.scrollTo(0, 0);
}

document.querySelectorAll(".nav-btn").forEach((b) => b.addEventListener("click", () => showView(b.dataset.view)));
document.addEventListener("click", (e) => {
  const go = e.target.closest("[data-goto]");
  if (go) showView(go.dataset.goto);
});

// ---------- Cartes prestataires ----------
function providerCard(p, { compact = false } = {}) {
  const cat = categoryById(p.category);
  return `
    <article class="provider">
      <div class="pic" style="background:${cat.color}">${initials(p.name)}</div>
      <div class="info">
        <div class="name">${esc(p.name)}</div>
        <div class="meta"><i class="fa-solid ${cat.icon}"></i> ${cat.label} · ${esc(p.city)}</div>
        <div class="meta"><i class="fa-solid fa-star"></i> ${p.rating.toFixed(1)} (${p.reviews}) · ${p.distance.toFixed(1)} km</div>
        <span class="status ${p.status}">${STATUS_LABELS[p.status]}</span>
      </div>
      <div class="actions">
        <span class="price">${p.price} DH</span>
        ${compact ? "" : `<button class="btn btn-outline btn-sm" data-profile="${p.id}">Voir</button>`}
        <button class="btn btn-primary btn-sm" data-book="${p.id}">Réserver</button>
      </div>
    </article>`;
}

document.addEventListener("click", (e) => {
  const prof = e.target.closest("[data-profile]");
  if (prof) openProfile(Number(prof.dataset.profile));
  const book = e.target.closest("[data-book]");
  if (book) openBooking(Number(book.dataset.book), book.dataset.desc || "");
});

// ---------- Accueil ----------
function renderHome() {
  $("#categoryGrid").innerHTML = CATEGORIES.map((c) => `
    <div class="category" data-cat="${c.id}" role="button" tabindex="0">
      <i class="fa-solid ${c.icon}" style="color:${c.color}"></i>${c.label}
    </div>`).join("");

  const top = providers()
    .filter((p) => p.city === state.city)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 4);
  $("#topProviders").innerHTML = top.length
    ? top.map((p) => providerCard(p)).join("")
    : `<p class="muted">Pas encore de prestataire à ${esc(state.city)}.</p>`;
}

$("#categoryGrid").addEventListener("click", (e) => {
  const c = e.target.closest("[data-cat]");
  if (!c) return;
  $("#filterCategory").value = c.dataset.cat;
  $("#providerSearch").value = "";
  showView("providers");
});

$("#homeSearch").addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  $("#providerSearch").value = e.target.value;
  $("#filterCategory").value = "";
  showView("providers");
});

// ---------- Liste des prestataires ----------
function renderProviderList() {
  const q = normalize($("#providerSearch").value).trim();
  const cat = $("#filterCategory").value;
  const sort = $("#filterSort").value;
  const onlyAvailable = $("#filterAvailable").checked;

  let list = providers().filter((p) => p.city === state.city || !state.city);
  if (cat) list = list.filter((p) => p.category === cat);
  if (onlyAvailable) list = list.filter((p) => p.status === "disponible");
  if (q) {
    list = list.filter((p) => {
      const hay = normalize([p.name, categoryById(p.category).label, p.bio, ...p.skills].join(" "));
      return q.split(" ").every((w) => hay.includes(w));
    });
  }
  const sorters = {
    rating: (a, b) => b.rating - a.rating,
    distance: (a, b) => a.distance - b.distance,
    price: (a, b) => a.price - b.price,
  };
  list.sort(sorters[sort]);

  $("#resultCount").textContent = `${list.length} prestataire${list.length > 1 ? "s" : ""} à ${state.city}`;
  $("#providerList").innerHTML = list.length
    ? list.map((p) => providerCard(p)).join("")
    : `<div class="empty"><i class="fa-solid fa-user-slash"></i>Aucun prestataire ne correspond. Essaie une autre ville ou demande à Sahbi.</div>`;
}

["#providerSearch", "#filterCategory", "#filterSort", "#filterAvailable"].forEach((sel) =>
  $(sel).addEventListener("input", renderProviderList));

// ---------- Fenêtre modale ----------
function openModal(html) {
  $("#modalBody").innerHTML = html;
  $("#modal").hidden = false;
}
function closeModal() { $("#modal").hidden = true; }
$("#modal").addEventListener("click", (e) => {
  if (e.target.id === "modal" || e.target.closest(".modal-close")) closeModal();
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

function openProfile(id) {
  const p = providerById(id);
  const cat = categoryById(p.category);
  openModal(`
    <div class="profile-head">
      <div class="provider" style="box-shadow:none;padding:0"><div class="pic" style="background:${cat.color}">${initials(p.name)}</div></div>
      <div>
        <h3>${esc(p.name)}</h3>
        <div class="muted">${cat.label} · ${esc(p.city)} · ${p.experience} ans d'expérience</div>
        <span class="status ${p.status}">${STATUS_LABELS[p.status]}</span>
      </div>
    </div>
    <p>${esc(p.bio)}</p>
    <div class="muted"><i class="fa-solid fa-star" style="color:var(--accent)"></i> ${p.rating.toFixed(1)} sur 5 (${p.reviews} avis) · ${p.distance.toFixed(1)} km · à partir de ${p.price} DH</div>
    <div class="chips">${p.skills.map((s) => `<span class="chip">${esc(s)}</span>`).join("")}</div>
    <button class="btn btn-primary btn-block" data-book="${p.id}">Réserver ${esc(p.name.split(" ")[0])}</button>
  `);
}

// ---------- Réservation ----------
function openBooking(id, description) {
  const p = providerById(id);
  const cat = categoryById(p.category);
  const busyNote = p.status === "occupe"
    ? `<p class="muted"><i class="fa-solid fa-circle-info"></i> ${esc(p.name.split(" ")[0])} est occupé aujourd'hui : choisis plutôt une date à partir de demain.</p>`
    : "";
  openModal(`
    <h3>Réserver ${esc(p.name)}</h3>
    <div class="muted">${cat.label} · ${esc(p.city)}</div>
    ${busyNote}
    <form id="bookingForm" class="form">
      <div class="row">
        <div><label for="bDate">Date</label><input id="bDate" type="date" required min="${todayISO()}" value="${todayISO(p.status === "occupe" ? 1 : 0)}"></div>
        <div><label for="bTime">Heure</label><input id="bTime" type="time" required value="10:00"></div>
      </div>
      <label for="bAddress">Adresse (quartier, rue)</label>
      <input id="bAddress" type="text" required placeholder="Ex. Hay Al Qods, rue 12, ${esc(p.city)}">
      <label for="bDesc">Description du besoin</label>
      <textarea id="bDesc" required placeholder="Décris le problème…">${esc(description)}</textarea>
      <div class="estimate"><i class="fa-solid fa-coins"></i> Prix de départ : <strong>${p.price} DH</strong> (déplacement et diagnostic). Le prix final est fixé sur place avec le prestataire.</div>
      <button type="submit" class="btn btn-primary btn-block"><i class="fa-solid fa-check"></i> Confirmer la demande</button>
    </form>
  `);

  $("#bookingForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const booking = {
      id: Date.now(),
      providerId: p.id,
      date: $("#bDate").value,
      time: $("#bTime").value,
      address: $("#bAddress").value.trim(),
      description: $("#bDesc").value.trim(),
      step: 0,
      cancelled: false,
      rated: 0,
      createdAt: new Date().toISOString(),
    };
    state.bookings.unshift(booking);
    saveBookings();
    closeModal();
    toast(`Demande envoyée à ${p.name}.`);
    showView("bookings");
    // Simulation : le prestataire accepte la demande quelques secondes plus tard.
    setTimeout(() => {
      const b = state.bookings.find((x) => x.id === booking.id);
      if (b && !b.cancelled && b.step === 0) {
        b.step = 1;
        saveBookings();
        renderBookings();
        toast(`${p.name} a confirmé ta réservation.`);
      }
    }, 3000);
  });
}

function saveBookings() {
  store.set("bookings", state.bookings);
  updateBadge();
}

function updateBadge() {
  const active = state.bookings.filter((b) => !b.cancelled && b.step < 3).length;
  const badge = $("#bookingBadge");
  badge.textContent = active;
  badge.hidden = active === 0;
}

function renderBookings() {
  if (state.bookings.length === 0) {
    $("#bookingList").innerHTML = `<div class="empty"><i class="fa-regular fa-calendar"></i>Aucune réservation pour l'instant.<br><br><button class="btn btn-primary" data-goto="chat">Demander à Sahbi</button></div>`;
    return;
  }
  $("#bookingList").innerHTML = state.bookings.map((b) => {
    const p = providerById(b.providerId);
    const cat = categoryById(p.category);
    const tag = b.cancelled ? `<span class="tag annulee">Annulée</span>` : `<span class="tag">${STEPS[b.step]}</span>`;
    let actions = "";
    if (!b.cancelled && b.step === 1) actions = `<button class="btn btn-outline btn-sm" data-advance="${b.id}"><i class="fa-solid fa-truck-fast"></i> Prestataire en route</button>`;
    if (!b.cancelled && b.step === 2) actions = `<button class="btn btn-primary btn-sm" data-advance="${b.id}"><i class="fa-solid fa-flag-checkered"></i> Intervention terminée</button>`;
    if (!b.cancelled && b.step < 2) actions += `<button class="btn btn-danger btn-sm" data-cancel="${b.id}">Annuler</button>`;
    if (!b.cancelled && b.step === 3 && !b.rated) actions = `<button class="btn btn-primary btn-sm" data-rate="${b.id}"><i class="fa-solid fa-star"></i> Évaluer ${esc(p.name.split(" ")[0])}</button>`;
    if (b.rated) actions = `<span class="muted">Ta note : ${"★".repeat(b.rated)}${"☆".repeat(5 - b.rated)}</span>`;
    const steps = b.cancelled ? "" : `
      <div class="steps">${STEPS.map((_, i) => `<span class="${i <= b.step ? "on" : ""}"></span>`).join("")}</div>
      <div class="step-labels">${STEPS.map((s) => `<span>${s}</span>`).join("")}</div>`;
    return `
      <div class="booking">
        <div class="booking-head"><strong>${esc(p.name)}</strong>${tag}</div>
        <p class="muted"><i class="fa-solid ${cat.icon}"></i> ${cat.label} · ${formatDate(b.date)} à ${esc(b.time)}</p>
        <p><i class="fa-solid fa-location-dot"></i> ${esc(b.address)}</p>
        <p>${esc(b.description)}</p>
        ${steps}
        <div class="actions">${actions}</div>
      </div>`;
  }).join("");
}

$("#bookingList").addEventListener("click", (e) => {
  const adv = e.target.closest("[data-advance]");
  const cancel = e.target.closest("[data-cancel]");
  const rate = e.target.closest("[data-rate]");
  if (adv) {
    const b = state.bookings.find((x) => x.id === Number(adv.dataset.advance));
    b.step = Math.min(b.step + 1, 3);
    saveBookings();
    renderBookings();
    if (b.step === 3) toast("Intervention terminée. N'oublie pas d'évaluer le prestataire !");
  }
  if (cancel) {
    const b = state.bookings.find((x) => x.id === Number(cancel.dataset.cancel));
    b.cancelled = true;
    saveBookings();
    renderBookings();
    toast("Réservation annulée.");
  }
  if (rate) openRating(Number(rate.dataset.rate));
});

// ---------- Avis ----------
function openRating(bookingId) {
  const b = state.bookings.find((x) => x.id === bookingId);
  const p = providerById(b.providerId);
  let stars = 5;
  openModal(`
    <h3>Comment s'est passée l'intervention ?</h3>
    <div class="muted">${esc(p.name)}</div>
    <div class="stars">${[1, 2, 3, 4, 5].map((n) => `<button data-star="${n}" class="on" aria-label="${n} étoile${n > 1 ? "s" : ""}">★</button>`).join("")}</div>
    <button id="sendRating" class="btn btn-primary btn-block">Envoyer ma note</button>
  `);
  const paint = () => document.querySelectorAll("[data-star]").forEach((s) => s.classList.toggle("on", Number(s.dataset.star) <= stars));
  document.querySelectorAll("[data-star]").forEach((s) => s.addEventListener("click", () => { stars = Number(s.dataset.star); paint(); }));
  $("#sendRating").addEventListener("click", () => {
    const total = p.rating * p.reviews + stars;
    state.ratings[p.id] = { rating: Math.round((total / (p.reviews + 1)) * 100) / 100, reviews: p.reviews + 1 };
    store.set("ratings", state.ratings);
    b.rated = stars;
    saveBookings();
    closeModal();
    renderBookings();
    renderHome();
    toast("Merci pour ton avis !");
  });
}

// ---------- Assistant Sahbi ----------
const bot = new SahbiBot(providers);

function addMessage(msg, from = "bot") {
  const box = $("#chatMessages");
  const div = document.createElement("div");
  div.className = `msg ${from}${msg.danger ? " danger" : ""}`;
  div.textContent = msg.text;
  box.appendChild(div);

  if (msg.providers) {
    const wrap = document.createElement("div");
    wrap.className = "chat-providers";
    wrap.innerHTML = msg.providers.map((p) => providerCard(p)).join("");
    wrap.querySelectorAll("[data-book]").forEach((btn) => (btn.dataset.desc = bot.state.description));
    box.appendChild(wrap);
  }
  if (msg.quick && msg.quick.length) {
    const q = document.createElement("div");
    q.className = "quick";
    msg.quick.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = opt.label;
      btn.addEventListener("click", () => {
        q.remove();
        send(opt.value, opt.label);
      });
      q.appendChild(btn);
    });
    box.appendChild(q);
  }
  box.scrollTop = box.scrollHeight;
}

function send(value, shownText) {
  $("#chatMessages").querySelectorAll(".quick").forEach((q) => q.remove());
  addMessage({ text: shownText || value }, "user");
  const typing = document.createElement("div");
  typing.className = "typing";
  typing.textContent = "Sahbi écrit…";
  $("#chatMessages").appendChild(typing);
  const replies = bot.reply(value);
  setTimeout(() => {
    typing.remove();
    replies.forEach((m) => addMessage(m));
  }, 450);
}

function startChat() {
  bot.reset();
  $("#chatMessages").innerHTML = "";
  bot.greeting().forEach((m) => addMessage(m));
}

$("#chatForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const text = $("#chatText").value.trim();
  if (!text) return;
  $("#chatText").value = "";
  send(text);
});
$("#chatReset").addEventListener("click", startChat);

// ---------- Ville ----------
function initCity() {
  $("#citySelect").innerHTML = CITIES.map((c) => `<option ${c === state.city ? "selected" : ""}>${c}</option>`).join("");
  $("#citySelect").addEventListener("change", (e) => {
    state.city = e.target.value;
    store.set("city", state.city);
    renderHome();
    renderProviderList();
  });
  $("#filterCategory").innerHTML = `<option value="">Toutes les catégories</option>` +
    CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join("");
}

// ---------- Démarrage ----------
initCity();
renderHome();
renderProviderList();
updateBadge();
startChat();
