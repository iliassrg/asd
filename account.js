"use strict";

/* =========================================================
   account.js – Διαχείριση λογαριασμού, μενού, σύνδεση & εγγραφή
   Φορτώνεται σε όλες τις σελίδες πριν από το app.js.
   Ό,τι έρχεται από τον server μπαίνει με textContent, ποτέ innerHTML.
   ========================================================= */

// Καλεί μία φορά το GET /api/me και κρατά Promise με τον χρήστη ή null.
const currentUser = (async () => {
  try {
    const apantisi = await fetch("api/me");
    const eidos = apantisi.headers.get("Content-Type") || "";
    if (!apantisi.ok || !eidos.includes("application/json")) return null;
    return await apantisi.json();
  } catch (e) {
    return null;
  }
})();

// Επιστρέφει σύνδεσμο προς login.html με παράμετρο next την τρέχουσα σελίδα.
function loginLink() {
  const arxeio = location.pathname.split("/").pop() || "index.html";
  if (arxeio === "login.html" || arxeio === "register.html") {
    const existingNext = new URLSearchParams(location.search).get("next");
    return existingNext
      ? "login.html?" + new URLSearchParams({ next: existingNext }).toString()
      : "login.html";
  }
  const trexousa = arxeio + location.search;
  return "login.html?" + new URLSearchParams({ next: trexousa }).toString();
}

// Ελέγχει ότι η παράμετρος next οδηγεί σε σελίδα του ίδιου site (όχι εξωτερικό URL).
function asfalesNext() {
  const next = new URLSearchParams(location.search).get("next");
  if (!next) return "index.html";
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(next) || next.startsWith("//") || next.startsWith("\\")) {
    return "index.html";
  }
  try {
    const url = new URL(next, location.href);
    if (url.origin !== location.origin) return "index.html";
    if (url.pathname.endsWith("/login.html") || url.pathname.endsWith("/register.html")) {
      return "index.html";
    }
    return url.pathname + url.search + url.hash;
  } catch (e) {
    return "index.html";
  }
}

// Ενημερώνει το <li id="account"> στο μενού κάθε σελίδας.
async function enimerosiMenouLogariasmou() {
  const li = document.getElementById("account");
  if (!li) return;

  const user = await currentUser;
  li.textContent = "";

  if (!user) {
    const link = document.createElement("a");
    link.href = loginLink();
    link.textContent = "Σύνδεση";
    if (document.body.dataset.page === "login") {
      link.setAttribute("aria-current", "page");
    }
    li.appendChild(link);
    return;
  }

  const onoma = document.createElement("span");
  onoma.textContent = user.name;

  const koumpi = document.createElement("button");
  koumpi.type = "button";
  koumpi.textContent = "Αποσύνδεση";
  koumpi.style.cssText =
    "background: transparent; color: inherit; border: 1px solid currentColor; " +
    "border-radius: 6px; padding: 0.25rem 0.65rem; margin-left: 0.6rem; " +
    "font: inherit; cursor: pointer;";

  koumpi.addEventListener("click", async () => {
    try {
      await fetch("api/logout", { method: "POST" });
    } catch (e) {
      // Αγνοούμε σφάλμα δικτύου και ανακατευθύνουμε
    }
    location.href = "index.html";
  });

  li.append(onoma, koumpi);
}

// Διατηρεί την παράμετρο next στους συνδέσμους μεταξύ login.html και register.html.
function diatirisiNextStousSyndesmos() {
  const next = new URLSearchParams(location.search).get("next");
  if (!next) return;
  const query = "?" + new URLSearchParams({ next }).toString();

  const linkEgrafi = document.getElementById("link-egrafi");
  if (linkEgrafi) linkEgrafi.href = "register.html" + query;

  const linkSyndesi = document.getElementById("link-syndesi");
  if (linkSyndesi) linkSyndesi.href = "login.html" + query;
}

// Σελίδα σύνδεσης (login.html)
function selidaSyndesis() {
  const forma = document.getElementById("forma-login");
  if (!forma) return;

  const minima = document.getElementById("minima-login");

  forma.addEventListener("submit", async (e) => {
    e.preventDefault();
    minima.textContent = "";
    minima.classList.remove("lathos");

    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    if (!email || !password) {
      minima.textContent = "Συμπληρώστε email και κωδικό.";
      minima.classList.add("lathos");
      return;
    }

    try {
      const apantisi = await fetch("api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const eidos = apantisi.headers.get("Content-Type") || "";
      const data = eidos.includes("application/json") ? await apantisi.json() : {};

      if (apantisi.ok) {
        location.href = asfalesNext();
        return;
      }

      minima.textContent = data.error || "Λάθος email ή κωδικός.";
      minima.classList.add("lathos");
    } catch (err) {
      minima.textContent = "Ο server δεν απαντά. Δοκιμάστε ξανά σε λίγο.";
      minima.classList.add("lathos");
    }
  });
}

// Σελίδα εγγραφής (register.html)
function selidaEgrafis() {
  const forma = document.getElementById("forma-register");
  if (!forma) return;

  const minima = document.getElementById("minima-register");

  forma.addEventListener("submit", async (e) => {
    e.preventDefault();
    minima.textContent = "";
    minima.classList.remove("lathos");

    const name = document.getElementById("reg-name").value.trim();
    const email = document.getElementById("reg-email").value.trim();
    const password = document.getElementById("reg-password").value;

    if (!name) {
      minima.textContent = "Συμπληρώστε ονοματεπώνυμο.";
      minima.classList.add("lathos");
      return;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      minima.textContent = "Συμπληρώστε έγκυρο email.";
      minima.classList.add("lathos");
      return;
    }
    if (password.length < 8) {
      minima.textContent = "Ο κωδικός πρέπει να έχει τουλάχιστον 8 χαρακτήρες.";
      minima.classList.add("lathos");
      return;
    }

    try {
      const apantisi = await fetch("api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
      });
      const eidos = apantisi.headers.get("Content-Type") || "";
      const data = eidos.includes("application/json") ? await apantisi.json() : {};

      if (apantisi.ok) {
        location.href = asfalesNext();
        return;
      }

      minima.textContent = data.error || "Η εγγραφή απέτυχε.";
      minima.classList.add("lathos");
    } catch (err) {
      minima.textContent = "Ο server δεν απαντά. Δοκιμάστε ξανά σε λίγο.";
      minima.classList.add("lathos");
    }
  });
}

enimerosiMenouLogariasmou();
diatirisiNextStousSyndesmos();
if (document.body.dataset.page === "login") selidaSyndesis();
if (document.body.dataset.page === "register") selidaEgrafis();