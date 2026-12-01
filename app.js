import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  onAuthStateChanged, signOut
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {
  getFirestore, doc, setDoc, collection, query, where, getDocs, limit,
  orderBy, onSnapshot, runTransaction, addDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDLE4c97hUC7G6IhiL4vG_RSD3KXphW_QM",
  authDomain: "bank1-358ea.firebaseapp.com",
  projectId: "bank1-358ea",
  storageBucket: "bank1-358ea.firebasestorage.app",
  messagingSenderId: "325246055971",
  appId: "1:325246055971:web:4b8f50c997ebdc7c862396"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Tous les pays d'Afrique (54) et d'Europe (46)
const COUNTRIES = [
  // AFRIQUE
  { name: "Afrique du Sud", region: "Afrique", currency: "ZAR" },
  { name: "Algérie", region: "Afrique", currency: "DZD" },
  { name: "Angola", region: "Afrique", currency: "AOA" },
  { name: "Bénin", region: "Afrique", currency: "FCFA" },
  { name: "Botswana", region: "Afrique", currency: "BWP" },
  { name: "Burkina Faso", region: "Afrique", currency: "FCFA" },
  { name: "Burundi", region: "Afrique", currency: "BIF" },
  { name: "Cabo Verde", region: "Afrique", currency: "CVE" },
  { name: "Cameroun", region: "Afrique", currency: "FCFA" },
  { name: "République centrafricaine", region: "Afrique", currency: "FCFA" },
  { name: "Comores", region: "Afrique", currency: "KMF" },
  { name: "Congo-Brazzaville", region: "Afrique", currency: "FCFA" },
  { name: "RD Congo", region: "Afrique", currency: "CDF" },
  { name: "Côte d'Ivoire", region: "Afrique", currency: "FCFA" },
  { name: "Djibouti", region: "Afrique", currency: "DJF" },
  { name: "Égypte", region: "Afrique", currency: "EGP" },
  { name: "Érythrée", region: "Afrique", currency: "ERN" },
  { name: "Eswatini", region: "Afrique", currency: "SZL" },
  { name: "Éthiopie", region: "Afrique", currency: "ETB" },
  { name: "Gabon", region: "Afrique", currency: "FCFA" },
  { name: "Gambie", region: "Afrique", currency: "GMD" },
  { name: "Ghana", region: "Afrique", currency: "GHS" },
  { name: "Guinée", region: "Afrique", currency: "GNF" },
  { name: "Guinée-Bissau", region: "Afrique", currency: "FCFA" },
  { name: "Guinée équatoriale", region: "Afrique", currency: "FCFA" },
  { name: "Kenya", region: "Afrique", currency: "KES" },
  { name: "Lesotho", region: "Afrique", currency: "LSL" },
  { name: "Liberia", region: "Afrique", currency: "LRD" },
  { name: "Libye", region: "Afrique", currency: "LYD" },
  { name: "Madagascar", region: "Afrique", currency: "MGA" },
  { name: "Malawi", region: "Afrique", currency: "MWK" },
  { name: "Mali", region: "Afrique", currency: "FCFA" },
  { name: "Maroc", region: "Afrique", currency: "MAD" },
  { name: "Maurice", region: "Afrique", currency: "MUR" },
  { name: "Mauritanie", region: "Afrique", currency: "MRU" },
  { name: "Mozambique", region: "Afrique", currency: "MZN" },
  { name: "Namibie", region: "Afrique", currency: "NAD" },
  { name: "Niger", region: "Afrique", currency: "FCFA" },
  { name: "Nigeria", region: "Afrique", currency: "NGN" },
  { name: "Ouganda", region: "Afrique", currency: "UGX" },
  { name: "Rwanda", region: "Afrique", currency: "RWF" },
  { name: "Sao Tomé-et-Principe", region: "Afrique", currency: "STN" },
  { name: "Sénégal", region: "Afrique", currency: "FCFA" },
  { name: "Seychelles", region: "Afrique", currency: "SCR" },
  { name: "Sierra Leone", region: "Afrique", currency: "SLE" },
  { name: "Somalie", region: "Afrique", currency: "SOS" },
  { name: "Soudan", region: "Afrique", currency: "SDG" },
  { name: "Soudan du Sud", region: "Afrique", currency: "SSP" },
  { name: "Tanzanie", region: "Afrique", currency: "TZS" },
  { name: "Tchad", region: "Afrique", currency: "FCFA" },
  { name: "Togo", region: "Afrique", currency: "FCFA" },
  { name: "Tunisie", region: "Afrique", currency: "TND" },
  { name: "Zambie", region: "Afrique", currency: "ZMW" },
  { name: "Zimbabwe", region: "Afrique", currency: "ZWL" },

  // EUROPE
  { name: "Albanie", region: "Europe", currency: "ALL" },
  { name: "Allemagne", region: "Europe", currency: "EUR" },
  { name: "Andorre", region: "Europe", currency: "EUR" },
  { name: "Autriche", region: "Europe", currency: "EUR" },
  { name: "Belgique", region: "Europe", currency: "EUR" },
  { name: "Biélorussie", region: "Europe", currency: "BYN" },
  { name: "Bosnie-Herzégovine", region: "Europe", currency: "BAM" },
  { name: "Bulgarie", region: "Europe", currency: "BGN" },
  { name: "Chypre", region: "Europe", currency: "EUR" },
  { name: "Croatie", region: "Europe", currency: "EUR" },
  { name: "Danemark", region: "Europe", currency: "DKK" },
  { name: "Espagne", region: "Europe", currency: "EUR" },
  { name: "Estonie", region: "Europe", currency: "EUR" },
  { name: "Finlande", region: "Europe", currency: "EUR" },
  { name: "France", region: "Europe", currency: "EUR" },
  { name: "Grèce", region: "Europe", currency: "EUR" },
  { name: "Hongrie", region: "Europe", currency: "HUF" },
  { name: "Irlande", region: "Europe", currency: "EUR" },
  { name: "Islande", region: "Europe", currency: "ISK" },
  { name: "Italie", region: "Europe", currency: "EUR" },
  { name: "Kosovo", region: "Europe", currency: "EUR" },
  { name: "Lettonie", region: "Europe", currency: "EUR" },
  { name: "Liechtenstein", region: "Europe", currency: "CHF" },
  { name: "Lituanie", region: "Europe", currency: "EUR" },
  { name: "Luxembourg", region: "Europe", currency: "EUR" },
  { name: "Macédoine du Nord", region: "Europe", currency: "MKD" },
  { name: "Malte", region: "Europe", currency: "EUR" },
  { name: "Moldavie", region: "Europe", currency: "MDL" },
  { name: "Monaco", region: "Europe", currency: "EUR" },
  { name: "Monténégro", region: "Europe", currency: "EUR" },
  { name: "Norvège", region: "Europe", currency: "NOK" },
  { name: "Pays-Bas", region: "Europe", currency: "EUR" },
  { name: "Pologne", region: "Europe", currency: "PLN" },
  { name: "Portugal", region: "Europe", currency: "EUR" },
  { name: "République tchèque", region: "Europe", currency: "CZK" },
  { name: "Roumanie", region: "Europe", currency: "RON" },
  { name: "Royaume-Uni", region: "Europe", currency: "GBP" },
  { name: "Russie", region: "Europe", currency: "RUB" },
  { name: "Saint-Marin", region: "Europe", currency: "EUR" },
  { name: "Serbie", region: "Europe", currency: "RSD" },
  { name: "Slovaquie", region: "Europe", currency: "EUR" },
  { name: "Slovénie", region: "Europe", currency: "EUR" },
  { name: "Suède", region: "Europe", currency: "SEK" },
  { name: "Suisse", region: "Europe", currency: "CHF" },
  { name: "Ukraine", region: "Europe", currency: "UAH" },
  { name: "Vatican", region: "Europe", currency: "EUR" }
];

// Remplir le menu déroulant des pays
const countrySelect = document.getElementById("country");
COUNTRIES.forEach((c) => {
  const opt = document.createElement("option");
  opt.value = c.name;
  opt.textContent = `${c.name} (${c.region})`;
  countrySelect.appendChild(opt);
});

let isRegisterMode = false;
let currentUserData = null;
let unsubscribeUser = null;
let unsubscribeTx = null;
let unsubscribeAdminUsers = null;
let unsubscribeAdminPayouts = null;

const authSection = document.getElementById("auth-section");
const dashboardSection = document.getElementById("dashboard-section");
const adminSection = document.getElementById("admin-section");
const adminUsersList = document.getElementById("admin-users-list");
const adminPayoutsList = document.getElementById("admin-payouts-list");
const adminFeedback = document.getElementById("admin-feedback");
const authForm = document.getElementById("auth-form");
const authToggleBtn = document.getElementById("auth-toggle-btn");
const registerFields = document.getElementById("register-fields");
const authError = document.getElementById("auth-error");

function translateAuthError(code) {
  switch (code) {
    case "auth/email-already-in-use":
      return "Cette adresse e-mail est déjà utilisée.";
    case "auth/invalid-email":
      return "Adresse e-mail invalide.";
    case "auth/weak-password":
      return "Le mot de passe doit contenir au moins 6 caractères.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "E-mail ou mot de passe incorrect.";
    default:
      return "Erreur d'authentification. Veuillez réessayer.";
  }
}

function showAdminFeedback(message, isError = false) {
  adminFeedback.textContent = message;
  adminFeedback.className = `text-xs font-medium ${isError ? "text-rose-400" : "text-emerald-400"}`;
  adminFeedback.classList.remove("hidden");
}

authToggleBtn.addEventListener("click", () => {
  isRegisterMode = !isRegisterMode;
  registerFields.classList.toggle("hidden", !isRegisterMode);
  document.getElementById("auth-submit-btn").textContent = isRegisterMode ? "Créer mon compte" : "Se connecter";
  document.getElementById("auth-toggle-text").textContent = isRegisterMode ? "Déjà client ?" : "Pas encore de compte ?";
  authToggleBtn.textContent = isRegisterMode ? "Se connecter" : "Ouvrir un compte";
  authError.classList.add("hidden");
});

authForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("email").value.trim().toLowerCase();
  const password = document.getElementById("password").value;
  authError.classList.add("hidden");

  try {
    if (isRegisterMode) {
      const fullname = document.getElementById("fullname").value.trim();
      const selectedCountryName = countrySelect.value;
      const countryObj = COUNTRIES.find((c) => c.name === selectedCountryName);

      if (!fullname) throw new Error("Veuillez entrer votre nom complet.");
      if (!countryObj) throw new Error("Veuillez sélectionner un pays d'Afrique ou d'Europe.");

      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const accountNumber = (countryObj.region === "Europe" ? "EU-" : "AF-") + Math.floor(10000000 + Math.random() * 90000000);
      const initialBalance = 0;

      await setDoc(doc(db, "users", cred.user.uid), {
        uid: cred.user.uid,
        fullname,
        email,
        role: "user",
        country: countryObj.name,
        region: countryObj.region,
        currency: countryObj.currency,
        accountNumber,
        balance: initialBalance,
        createdAt: serverTimestamp()
      });
    } else {
      await signInWithEmailAndPassword(auth, email, password);
    }
  } catch (err) {
    authError.textContent = err.code ? translateAuthError(err.code) : err.message;
    authError.classList.remove("hidden");
  }
});

document.getElementById("logout-btn").addEventListener("click", () => signOut(auth));

function stopAdminListeners() {
  if (unsubscribeAdminUsers) {
    unsubscribeAdminUsers();
    unsubscribeAdminUsers = null;
  }
  if (unsubscribeAdminPayouts) {
    unsubscribeAdminPayouts();
    unsubscribeAdminPayouts = null;
  }
}

onAuthStateChanged(auth, (user) => {
  if (unsubscribeUser) {
    unsubscribeUser();
    unsubscribeUser = null;
  }
  if (unsubscribeTx) {
    unsubscribeTx();
    unsubscribeTx = null;
  }
  stopAdminListeners();

  if (user) {
    authSection.classList.add("hidden");
    dashboardSection.classList.remove("hidden");
    loadUserDashboard(user.uid);
  } else {
    currentUserData = null;
    adminSection.classList.add("hidden");
    authSection.classList.remove("hidden");
    dashboardSection.classList.add("hidden");
  }
});

function configurePayoutUI(region) {
  const momoFields = document.getElementById("momo-fields");
  const bankFields = document.getElementById("bank-fields");
  const title = document.getElementById("payout-title");
  const subtitle = document.getElementById("payout-subtitle");
  const btn = document.getElementById("payout-submit-btn");

  const momoPhone = document.getElementById("momo-phone");
  const bankIban = document.getElementById("bank-iban");
  const bankBic = document.getElementById("bank-bic");

  if (region === "Europe") {
    momoFields.classList.add("hidden");
    bankFields.classList.remove("hidden");
    momoPhone.required = false;
    bankIban.required = true;
    bankBic.required = true;
    title.textContent = "Virement vers banque européenne";
    subtitle.textContent = "Renseignez l'IBAN et le BIC/SWIFT de votre compte bancaire réel.";
    btn.textContent = "Envoyer le virement bancaire";
  } else {
    bankFields.classList.add("hidden");
    momoFields.classList.remove("hidden");
    bankIban.required = false;
    bankBic.required = false;
    momoPhone.required = true;
    title.textContent = "Retrait vers numéro MoMo";
    subtitle.textContent = "Sélectionnez votre opérateur Mobile Money et votre numéro en Afrique.";
    btn.textContent = "Demander le retrait MoMo";
  }
}

function toggleAdminPanel(userData) {
  const isAdmin = userData && userData.role === "admin";
  adminSection.classList.toggle("hidden", !isAdmin);

  if (isAdmin && !unsubscribeAdminUsers && !unsubscribeAdminPayouts) {
    loadAdminUsers();
    loadAdminPayouts();
  } else if (!isAdmin) {
    stopAdminListeners();
  }
}

function loadUserDashboard(uid) {
  unsubscribeUser = onSnapshot(doc(db, "users", uid), (docSnap) => {
    if (!docSnap.exists()) return;
    currentUserData = docSnap.data();

    document.getElementById("user-name").textContent = currentUserData.fullname;
    document.getElementById("user-country-badge").textContent = `${currentUserData.country} (${currentUserData.region})`;
    document.getElementById("user-balance").textContent = Number(currentUserData.balance).toLocaleString("fr-FR");
    document.getElementById("user-currency").textContent = currentUserData.currency;
    document.getElementById("user-account-num").textContent = currentUserData.accountNumber;
    document.getElementById("user-region").textContent = currentUserData.region;

    configurePayoutUI(currentUserData.region);
    toggleAdminPanel(currentUserData);
  });

  const q = query(
    collection(db, "transactions"),
    where("userId", "==", uid),
    orderBy("createdAt", "desc")
  );

  unsubscribeTx = onSnapshot(q, (snapshot) => {
    const list = document.getElementById("transactions-list");
    if (snapshot.empty) {
      list.innerHTML = `<p class="text-sm text-slate-400">Aucune opération récente.</p>`;
      return;
    }

    list.innerHTML = "";
    snapshot.forEach((docItem) => {
      const tx = docItem.data();
      const isCredit = tx.type === "credit";
      list.innerHTML += `
        <div class="flex justify-between items-center p-3 bg-slate-700/50 rounded-xl border border-slate-700">
          <div>
            <p class="text-sm font-medium text-white">${tx.label}</p>
            <p class="text-xs text-slate-400">
              ${tx.status ? `Statut : ${tx.status} • ` : ""}
              ${tx.createdAt ? new Date(tx.createdAt.toDate()).toLocaleString("fr-FR") : "À l'instant"}
            </p>
          </div>
          <span class="font-bold text-sm ${isCredit ? "text-emerald-400" : "text-rose-400"}">
            ${isCredit ? "+" : "-"}${Number(tx.amount).toLocaleString("fr-FR")} ${tx.currency || ""}
          </span>
        </div>
      `;
    });
  });
}

// Traitement du retrait MoMo (Afrique) ou virement bancaire (Europe)
document.getElementById("payout-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!currentUserData) return;

  const amount = parseFloat(document.getElementById("payout-amount").value);
  const msgEl = document.getElementById("payout-msg");
  msgEl.classList.remove("hidden", "text-emerald-400", "text-red-400");

  try {
    if (isNaN(amount) || amount <= 0) throw new Error("Montant invalide.");
    if (amount > currentUserData.balance) throw new Error("Solde insuffisant.");

    let details = {};
    let label = "";

    if (currentUserData.region === "Europe") {
      const iban = document.getElementById("bank-iban").value.trim().toUpperCase().replace(/\s+/g, "");
      const bic = document.getElementById("bank-bic").value.trim().toUpperCase();
      if (iban.length < 14 || bic.length < 8) {
        throw new Error("Veuillez saisir un IBAN et un BIC valides.");
      }
      details = { method: "bank_transfer", iban, bic };
      label = `Virement bancaire IBAN ${iban.slice(0, 6)}...${iban.slice(-4)}`;
    } else {
      const operator = document.getElementById("momo-operator").value;
      const phone = document.getElementById("momo-phone").value.trim();
      if (phone.length < 7) {
        throw new Error("Veuillez saisir un numéro Mobile Money valide.");
      }
      details = { method: "momo_withdrawal", operator, phone };
      label = `Retrait ${operator} vers ${phone}`;
    }

    // Débit atomique du solde
    await runTransaction(db, async (transaction) => {
      const userRef = doc(db, "users", currentUserData.uid);
      const snap = await transaction.get(userRef);
      const currentBal = Number(snap.data().balance);
      if (amount > currentBal) throw new Error("Solde insuffisant.");
      transaction.update(userRef, { balance: currentBal - amount });
    });

    // Enregistrement de la demande de retrait / virement
    await addDoc(collection(db, "payout_requests"), {
      userId: currentUserData.uid,
      fullname: currentUserData.fullname,
      email: currentUserData.email,
      country: currentUserData.country,
      region: currentUserData.region,
      currency: currentUserData.currency,
      amount,
      status: "en_attente",
      ...details,
      createdAt: serverTimestamp()
    });

    await addDoc(collection(db, "transactions"), {
      userId: currentUserData.uid,
      type: "debit",
      amount,
      currency: currentUserData.currency,
      label,
      status: "en_attente",
      createdAt: serverTimestamp()
    });

    msgEl.textContent = currentUserData.region === "Europe"
      ? "Demande de virement bancaire enregistrée !"
      : "Demande de retrait MoMo enregistrée !";
    msgEl.classList.add("text-emerald-400");
    document.getElementById("payout-form").reset();
  } catch (err) {
    msgEl.textContent = err.message;
    msgEl.classList.add("text-red-400");
  }
});

// Fonction partagée pour créditer un compte client par son UID
async function creditUserById(targetUserId, amount) {
  if (isNaN(amount) || amount <= 0) throw new Error("Montant invalide.");

  let creditedFullname = "";
  let creditedCurrency = "";

  await runTransaction(db, async (transaction) => {
    const userRef = doc(db, "users", targetUserId);
    const userSnap = await transaction.get(userRef);
    if (!userSnap.exists()) throw new Error("Compte client introuvable.");

    const targetData = userSnap.data();
    creditedFullname = targetData.fullname || targetData.email || targetUserId;
    creditedCurrency = targetData.currency || "";
    const currentBal = Number(targetData.balance || 0);

    transaction.update(userRef, { balance: currentBal + amount });

    const txRef = doc(collection(db, "transactions"));
    transaction.set(txRef, {
      userId: targetUserId,
      type: "credit",
      amount,
      currency: creditedCurrency,
      label: "Crédit effectué par l'administration",
      status: "validé",
      createdAt: serverTimestamp()
    });
  });

  return { fullname: creditedFullname, currency: creditedCurrency };
}

// ADMIN : Liste en temps réel des comptes clients
function loadAdminUsers() {
  const q = query(collection(db, "users"), limit(100));

  unsubscribeAdminUsers = onSnapshot(q, (snapshot) => {
    if (snapshot.empty) {
      adminUsersList.innerHTML = `<p class="text-sm text-slate-400">Aucun compte client trouvé.</p>`;
      return;
    }

    adminUsersList.innerHTML = "";
    snapshot.forEach((docSnap) => {
      const u = docSnap.data();
      const uid = docSnap.id;

      adminUsersList.innerHTML += `
        <div class="p-4 bg-slate-900/70 rounded-xl border border-slate-700 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-semibold text-white text-sm">${u.fullname || "Sans nom"}</span>
              <span class="text-xs text-slate-400">(${u.email || "-"})</span>
              <span class="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-emerald-300 border border-slate-700">
                ${u.accountNumber || uid}
              </span>
              ${u.role === "admin" ? `<span class="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-semibold">admin</span>` : ""}
            </div>
            <p class="text-xs text-slate-400 mt-1">
              ${u.country || "-"} (${u.region || "-"}) • Solde actuel :
              <strong class="text-emerald-400 text-sm">${Number(u.balance || 0).toLocaleString("fr-FR")} ${u.currency || ""}</strong>
            </p>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <input
              type="number"
              min="1"
              step="any"
              placeholder="Montant"
              id="quick-credit-amount-${uid}"
              class="w-32 p-2 rounded-lg bg-slate-800 border border-slate-600 text-sm"
            >
            <button
              type="button"
              data-uid="${uid}"
              class="quick-credit-btn px-3 py-2 rounded-lg text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-slate-900 transition"
            >
              Créditer
            </button>
          </div>
        </div>
      `;
    });
  });
}

// ADMIN : Crédit rapide depuis la liste des clients
adminUsersList.addEventListener("click", async (e) => {
  const btn = e.target.closest(".quick-credit-btn");
  if (!btn) return;

  const uid = btn.dataset.uid;
  const input = document.getElementById(`quick-credit-amount-${uid}`);
  const amount = parseFloat(input?.value);

  try {
    const res = await creditUserById(uid, amount);
    input.value = "";
    showAdminFeedback(`Compte de ${res.fullname} crédité de ${amount.toLocaleString("fr-FR")} ${res.currency}.`);
  } catch (err) {
    showAdminFeedback(err.message, true);
  }
});

// ADMIN : Créditer manuellement un client par e-mail
document.getElementById("admin-credit-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const clientEmail = document.getElementById("admin-client-email").value.trim().toLowerCase();
  const amount = parseFloat(document.getElementById("admin-credit-amount").value);

  try {
    if (isNaN(amount) || amount <= 0) throw new Error("Montant invalide.");

    const q = query(collection(db, "users"), where("email", "==", clientEmail), limit(1));
    const snap = await getDocs(q);
    if (snap.empty) throw new Error("Aucun client trouvé avec cet e-mail.");

    const targetDoc = snap.docs[0];
    const res = await creditUserById(targetDoc.id, amount);

    showAdminFeedback(`Compte de ${res.fullname} crédité de ${amount.toLocaleString("fr-FR")} ${res.currency}.`);
    document.getElementById("admin-credit-form").reset();
  } catch (err) {
    showAdminFeedback(err.message, true);
  }
});

// ADMIN : Chargement des demandes de retrait / virement
function loadAdminPayouts() {
  const q = query(
    collection(db, "payout_requests"),
    orderBy("createdAt", "desc"),
    limit(50)
  );

  unsubscribeAdminPayouts = onSnapshot(q, (snapshot) => {
    if (snapshot.empty) {
      adminPayoutsList.innerHTML = `<p class="text-sm text-slate-400">Aucune demande de retrait ou de virement.</p>`;
      return;
    }

    adminPayoutsList.innerHTML = "";
    snapshot.forEach((docSnap) => {
      const req = docSnap.data();
      const id = docSnap.id;
      const isPending = req.status === "en_attente";

      const destinationHtml = req.region === "Europe"
        ? `<p class="text-xs text-slate-300 mt-1"><strong>IBAN :</strong> ${req.iban || "-"} • <strong>BIC :</strong> ${req.bic || "-"}</p>`
        : `<p class="text-xs text-slate-300 mt-1"><strong>Opérateur :</strong> ${req.operator || "-"} • <strong>N° MoMo :</strong> ${req.phone || "-"}</p>`;

      const badgeClass =
        req.status === "payé"
          ? "bg-emerald-500/20 text-emerald-300"
          : req.status === "rejeté"
          ? "bg-rose-500/20 text-rose-300"
          : "bg-amber-500/20 text-amber-300";

      adminPayoutsList.innerHTML += `
        <div class="p-4 bg-slate-900/70 rounded-xl border border-slate-700 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-semibold text-white text-sm">${req.fullname}</span>
              <span class="text-xs text-slate-400">(${req.email} • ${req.country})</span>
              <span class="text-xs px-2 py-0.5 rounded-full font-medium ${badgeClass}">${req.status}</span>
            </div>
            <p class="text-sm font-bold text-emerald-400 mt-1">
              Montant : ${Number(req.amount).toLocaleString("fr-FR")} ${req.currency || ""}
            </p>
            ${destinationHtml}
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <button
              data-action="approve"
              data-id="${id}"
              ${!isPending ? "disabled" : ""}
              class="admin-action-btn px-3 py-2 rounded-lg text-xs font-bold bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed text-slate-900 transition"
            >
              Marquer payé
            </button>
            <button
              data-action="reject"
              data-id="${id}"
              ${!isPending ? "disabled" : ""}
              class="admin-action-btn px-3 py-2 rounded-lg text-xs font-bold bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 disabled:opacity-40 disabled:cursor-not-allowed text-rose-300 transition"
            >
              Rejeter & rembourser
            </button>
          </div>
        </div>
      `;
    });
  });
}

// ADMIN : Validation ou rejet d'une demande
adminPayoutsList.addEventListener("click", async (e) => {
  const btn = e.target.closest(".admin-action-btn");
  if (!btn) return;

  const requestId = btn.dataset.id;
  const action = btn.dataset.action;

  try {
    await runTransaction(db, async (transaction) => {
      const reqRef = doc(db, "payout_requests", requestId);
      const reqSnap = await transaction.get(reqRef);
      if (!reqSnap.exists()) throw new Error("Demande introuvable.");

      const reqData = reqSnap.data();
      if (reqData.status !== "en_attente") {
        throw new Error("Cette demande a déjà été traitée.");
      }

      if (action === "approve") {
        transaction.update(reqRef, {
          status: "payé",
          processedAt: serverTimestamp()
        });
      } else if (action === "reject") {
        const userRef = doc(db, "users", reqData.userId);
        const userSnap = await transaction.get(userRef);
        if (!userSnap.exists()) throw new Error("Compte utilisateur introuvable.");

        const currentBal = Number(userSnap.data().balance || 0);
        const refundAmount = Number(reqData.amount || 0);

        transaction.update(userRef, {
          balance: currentBal + refundAmount
        });
        transaction.update(reqRef, {
          status: "rejeté",
          processedAt: serverTimestamp()
        });

        const txRef = doc(collection(db, "transactions"));
        transaction.set(txRef, {
          userId: reqData.userId,
          type: "credit",
          amount: refundAmount,
          currency: reqData.currency || "",
          label: `Remboursement suite au rejet de la demande (${reqData.country})`,
          status: "validé",
          createdAt: serverTimestamp()
        });
      }
    });

    showAdminFeedback(
      action === "approve"
        ? "Demande marquée comme payée."
        : "Demande rejetée et solde remboursé au client."
    );
  } catch (err) {
    showAdminFeedback(err.message, true);
  }
});
