# piYès — Frontend v1

Wallet mobile haïtien. Next.js 16 + Tailwind v4 + shadcn. Design premium, données mockées dans `/data` (miroir OpenAPI).

## Dev

```bash
npx tsc --noEmit   # vérification types
npm run build      # build production
npm run dev        # serveur dev (localhost:3000)
```

## Codes mock

| Quelque chose | Valeur |
|---|---|
| OTP | `123456` |
| PIN | `1234` |
| Échec garanti | Envoyer à `@steevens` |
| Modpas | ≥ 6 caractères |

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

---

## Hors périmètre (décidé)
- Marketplace / messagerie (exclu)
- Garde de routes authentifiée (à la fusion)
- Simulation Persona KYC complète (checklist statique conservée)
