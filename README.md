# piYès — Frontend v1

Wallet mobile haïtien. Next.js 16 + Tailwind v4 + shadcn. Design premium, données mockées dans `/data` (miroir OpenAPI).

## Dev

```bash
npx tsc --noEmit   # vérification types
npm run build      # build production
npm run dev        # serveur dev (localhost:3000)
```

## Codes mock

| Quelque chose | Valeur                |
| ------------- | --------------------- |
| OTP           | `123456`              |
| PIN           | `1234`                |
| Échec garanti | Envoyer à `@steevens` |
| Modpas        | ≥ 6 caractères        |

---

# TODOs

## 🔴 TODO — Avant la fusion DB

### P0 — Incohérences store/UI

- [ ] **Add-bank** : le bouton « Konekte » fait seulement `back()` — doit ajouter le compte à `linkedAccounts` (mutation + persistance localStorage)
- [ ] **Paiements planifiés créés** : persistés en mémoire uniquement — ajouter localStorage (comme cartes/contacts/favoris)

### P1 — Robustesse

- [ ] **Error Boundary global** : composant React qui catch les crashes render (actuellement = cadre blanc)
- [ ] **États loading/empty génériques** : composants skeleton partagés, prêts pour les appels réseau réels
- [ ] **`alert()` restants** : remplacer par toasts (keys-management erreur IA)
- [ ] **Timeouts non nettoyés** : plusieurs `setTimeout` sans cleanup au démontage (send-amount, deposit, mobile-recharge)
- [ ] **Toasts aria-live** : ajouter `role="status"` au composant Toast

### P2 — Polish

- [ ] **Composant liste partagé** History/BankHistory (DRY — les deux divergent déjà)
- [ ] **Splash court en session connue** (1,6 s systématique même après première visite)

### Contrats backend attendus (à la fusion)

- [ ] Taux de change FX réels (actuellement codés dans `/data/international`)
- [ ] Code de retrait généré et signé **côté serveur** (actuellement `Math.random()` client)
- [ ] Matching serveur des demandes de paiement (actuellement polling de solde → faux positifs possibles)
- [ ] RedirectUrl bancaire : retour depuis la banque externe (interbank)
- [ ] MFA/TOTP : activation, QR secret, vérification (v0 avait, v1 pas encore)
- [ ] KYC Persona : simulation à remplacer par le SDK réel

### WITH BACKEND : LOCK / PIN AND DATA

```
5️⃣ Réflexions backend --- mon avis technique
-------------------------------------------

| Question | Ma reco |
| --- | --- |
| Faut-il signaler le lock au backend ? | Oui, mais pas immédiatement. Le lock local est une mesure UX. Le backend doit avoir sa propre expiration de session (JWT TTL court + refresh token). Le signal au backend est un plus, pas une nécessité. |
| Recharger les données à l'unlock ? | Oui, mais seulement les données sensibles (solde, transactions récentes). Les préférences (thème, langue) restent en local. |
| Lenteur ? | Avec un API bien conçu (1 appel `/user/sync` qui retourne tout), c'est < 500ms. Acceptable. |
| Cache chiffré ? | Non pour la v1. Complexité élevée (gestion des clés, IndexedDB chiffré) pour un gain marginal. Le refresh post-unlock est plus sûr et plus simple. À envisager en v2 si les perfs le justifient. |
| PIN pour confirmer une action ? | Oui, c'est déjà le cas (`SecurePinSheet`). La question est : faut-il un PIN pour chaque action ou seulement au-dessus d'un seuil ? La v0 avait `confirmSend` en toggle --- bonne idée à garder. |
```

---

- Page 'Èd ak sipò'

-modal 'Konvètisè devises' < kalkilatris

---

- ask him to do at the end : vérifie les IDs référencés par la recherche globale pour ne rien casser

---

## Hors périmètre (décidé)

- Marketplace / messagerie (exclu)
- Garde de routes authentifiée (à la fusion)
- Simulation Persona KYC complète (checklist statique conservée)

---

- capture caméra avatar (désactivé web), re-crop photo existante, viewer plein écran zoomable,
- identity-verification : choix type document, vraies captures recto/verso/selfie (V1 = taps simulés), ne bascule jamais `verified: true`
- forgot-password : canal SMS, OTP 6-box avec erreur réelle, auto-login token
- activity : filtres Dépôts/Retraits séparés, badge « Intl vérifié », spinner pending
