# 🧪 Tests - Changement de statut de commande

## 📋 Scénarios de test

### **Test 1 : EN_ATTENTE → EN_PREPARATION**

#### **Données initiales**
```json
{
  "trackingId": "cmd-001",
  "statut": "EN_ATTENTE",
  "adresseLivraison": "Cocody, Angré 8è tranche",
  "modePaiement": "ESPECES",
  "prixTotal": 5000,
  "utilisateurTrackingId": "user-123",
  "panierTrackingId": "panier-456",
  "nomUtilisateur": "Konan",
  "prenomUtilisateur": "Jean",
  "dateHeureCommande": "2025-10-17T10:30:00"
}
```

#### **Action**
Gérant clique sur **"Préparer"**

#### **Requête envoyée**
```http
PUT /goreserve/v1/commande/cmd-001
Content-Type: application/json

{
  "adresseLivraison": "Cocody, Angré 8è tranche",
  "modePaiement": "ESPECES",
  "statut": "EN_PREPARATION",
  "prixTotal": 5000,
  "utilisateurTrackingId": "user-123",
  "panierTrackingId": "panier-456"
}
```

#### **Réponse attendue**
```json
{
  "trackingId": "cmd-001",
  "statut": "EN_PREPARATION",  ← Changé
  "adresseLivraison": "Cocody, Angré 8è tranche",
  "modePaiement": "ESPECES",
  "prixTotal": 5000,
  "utilisateurTrackingId": "user-123",
  "panierTrackingId": "panier-456",
  "nomUtilisateur": "Konan",
  "prenomUtilisateur": "Jean",
  "dateHeureCommande": "2025-10-17T10:30:00"
}
```

#### **UI après mise à jour**
- ✅ Badge passe de 🟡 Jaune (`EN_ATTENTE`) à 🔵 Bleu (`EN_PREPARATION`)
- ✅ Bouton "Préparer" disparaît
- ✅ Bouton "Envoyer en livraison" apparaît
- ✅ SweetAlert de succès affiché
- ✅ Compteur "En préparation" incrémenté de 1
- ✅ Compteur "En attente" décrémenté de 1

---

### **Test 2 : EN_PREPARATION → EXPEDIEE**

#### **Données initiales**
```json
{
  "trackingId": "cmd-002",
  "statut": "EN_PREPARATION",
  "adresseLivraison": "Plateau, Rue du Commerce",
  "modePaiement": "CARTE",
  "prixTotal": 8500,
  "utilisateurTrackingId": "user-789",
  "panierTrackingId": "panier-012",
  "nomUtilisateur": "Yao",
  "prenomUtilisateur": "Marie",
  "dateHeureCommande": "2025-10-17T11:15:00"
}
```

#### **Action**
Gérant clique sur **"Envoyer en livraison"**

#### **Requête envoyée**
```http
PUT /goreserve/v1/commande/cmd-002
Content-Type: application/json

{
  "adresseLivraison": "Plateau, Rue du Commerce",
  "modePaiement": "CARTE",
  "statut": "EXPEDIEE",
  "prixTotal": 8500,
  "utilisateurTrackingId": "user-789",
  "panierTrackingId": "panier-012"
}
```

#### **Réponse attendue**
```json
{
  "trackingId": "cmd-002",
  "statut": "EXPEDIEE",  ← Changé
  "adresseLivraison": "Plateau, Rue du Commerce",
  "modePaiement": "CARTE",
  "prixTotal": 8500,
  "utilisateurTrackingId": "user-789",
  "panierTrackingId": "panier-012",
  "nomUtilisateur": "Yao",
  "prenomUtilisateur": "Marie",
  "dateHeureCommande": "2025-10-17T11:15:00"
}
```

#### **UI après mise à jour**
- ✅ Badge passe de 🔵 Bleu Info (`EN_PREPARATION`) à 🔵 Bleu (`EXPEDIEE`)
- ✅ Texte badge passe de "En préparation" à "En route"
- ✅ Icône passe de `bi-basket2` à `bi-truck`
- ✅ Bouton "Envoyer en livraison" disparaît
- ✅ Bouton "Marquer comme livrée" apparaît
- ✅ Compteur "En route" incrémenté de 1
- ✅ Compteur "En préparation" décrémenté de 1

---

### **Test 3 : EXPEDIEE → LIVREE**

#### **Données initiales**
```json
{
  "trackingId": "cmd-003",
  "statut": "EXPEDIEE",
  "adresseLivraison": "Yopougon, Zone 4",
  "modePaiement": "MOBILE_MONEY",
  "prixTotal": 12000,
  "utilisateurTrackingId": "user-345",
  "panierTrackingId": "panier-678",
  "nomUtilisateur": "Bamba",
  "prenomUtilisateur": "Ahmed",
  "dateHeureCommande": "2025-10-17T09:45:00"
}
```

#### **Action**
Gérant clique sur **"Marquer comme livrée"**

#### **Requête envoyée**
```http
PUT /goreserve/v1/commande/cmd-003
Content-Type: application/json

{
  "adresseLivraison": "Yopougon, Zone 4",
  "modePaiement": "MOBILE_MONEY",
  "statut": "LIVREE",
  "prixTotal": 12000,
  "utilisateurTrackingId": "user-345",
  "panierTrackingId": "panier-678"
}
```

#### **Réponse attendue**
```json
{
  "trackingId": "cmd-003",
  "statut": "LIVREE",  ← Changé
  "adresseLivraison": "Yopougon, Zone 4",
  "modePaiement": "MOBILE_MONEY",
  "prixTotal": 12000,
  "utilisateurTrackingId": "user-345",
  "panierTrackingId": "panier-678",
  "nomUtilisateur": "Bamba",
  "prenomUtilisateur": "Ahmed",
  "dateHeureCommande": "2025-10-17T09:45:00"
}
```

#### **UI après mise à jour**
- ✅ Badge passe de 🔵 Bleu (`EXPEDIEE`) à 🟢 Vert (`LIVREE`)
- ✅ Icône passe de `bi-truck` à `bi-check-circle`
- ✅ Tous les boutons d'action disparaissent (état final)
- ✅ Compteur "Livrées" incrémenté de 1
- ✅ Compteur "En route" décrémenté de 1
- ✅ Timeline du client passe au vert complet

---

## 🧪 Tests d'erreur

### **Test Erreur 1 : utilisateurTrackingId manquant**

#### **Scénario**
Le backend retourne une commande sans `utilisateurTrackingId` (bug backend ou données legacy).

#### **Données initiales (incorrectes)**
```json
{
  "trackingId": "cmd-004",
  "statut": "EN_ATTENTE",
  "utilisateurTrackingId": null,  ← Manquant
  "panierTrackingId": "panier-999",
  ...
}
```

#### **Action**
Gérant clique sur "Préparer"

#### **Requête envoyée**
```json
{
  "statut": "EN_PREPARATION",
  "utilisateurTrackingId": null,  ← Provoquera une erreur backend
  ...
}
```

#### **Réponse backend**
```json
{
  "timestamp": "2025-10-17T12:00:00",
  "status": 500,
  "error": "Internal Server Error",
  "message": "Le trackingId de l'utilisateur est requis."
}
```

#### **UI attendue**
- ✅ SweetAlert d'erreur affiché
- ✅ Message : "Impossible de mettre à jour le statut de la commande."
- ✅ Statut de la commande reste inchangé
- ✅ Console.error avec les détails

---

### **Test Erreur 2 : panierTrackingId manquant**

#### **Scénario similaire**
Même logique que l'erreur 1, mais pour `panierTrackingId`.

#### **Message backend attendu**
```
"Le trackingId du panier est requis."
```

---

### **Test Erreur 3 : Commande inexistante**

#### **Action**
Tentative de mise à jour d'une commande déjà supprimée.

#### **Requête**
```
PUT /goreserve/v1/commande/cmd-deleted
```

#### **Réponse backend**
```json
{
  "status": 500,
  "message": "La commande n'existe pas."
}
```

---

### **Test Erreur 4 : Token expiré**

#### **Réponse backend**
```json
{
  "status": 401,
  "message": "Unauthorized"
}
```

#### **UI attendue**
- ✅ SweetAlert d'erreur
- ✅ Message : "Non autorisé. Vérifiez vos informations de connexion."

---

## 📊 Tests de performance

### **Test Perf 1 : Mise à jour simultanée de 10 commandes**

#### **Objectif**
Vérifier que les mises à jour multiples n'interfèrent pas entre elles.

#### **Procédure**
1. Charger 10 commandes en `EN_ATTENTE`
2. Cliquer rapidement sur "Préparer" pour chacune
3. Vérifier que toutes passent à `EN_PREPARATION`

#### **Résultat attendu**
- ✅ 10 appels API indépendants
- ✅ Toutes les commandes mises à jour
- ✅ Compteurs corrects
- ✅ Aucune perte de données

---

### **Test Perf 2 : Rafraîchissement après mise à jour**

#### **Objectif**
S'assurer que la mise à jour locale est synchronisée avec le backend.

#### **Procédure**
1. Gérant 1 change le statut à `EN_PREPARATION`
2. Gérant 2 rafraîchit la page
3. Vérifier que Gérant 2 voit le nouveau statut

#### **Résultat attendu**
- ✅ Statut à jour pour tous les utilisateurs
- ✅ Pas de cache obsolète

---

## 🔄 Tests de régression

### **Test Régression 1 : Filtre après mise à jour**

#### **Procédure**
1. Appliquer filtre "EN_ATTENTE"
2. Changer une commande à "EN_PREPARATION"
3. Vérifier qu'elle disparaît de la liste filtrée

#### **Résultat attendu**
- ✅ La méthode `appliquerFiltres()` est appelée
- ✅ La commande n'apparaît plus dans la liste `EN_ATTENTE`
- ✅ Elle apparaît dans le filtre `EN_PREPARATION`

---

### **Test Régression 2 : Timeline client**

#### **Procédure**
1. Client consulte sa commande (statut `EN_ATTENTE`)
2. Gérant la passe à `EN_PREPARATION`
3. Client rafraîchit sa page

#### **Résultat attendu**
- ✅ Timeline du client mise à jour
- ✅ Étape "Préparation" passe au vert
- ✅ Badge de statut mis à jour

---

## ✅ Checklist complète

### **Avant chaque test**
- [ ] Base de données avec commandes de test
- [ ] Utilisateurs et paniers valides
- [ ] Token d'authentification valide
- [ ] Console navigateur ouverte pour logs

### **Pendant le test**
- [ ] Vérifier la requête HTTP dans Network
- [ ] Vérifier les logs console
- [ ] Observer les changements UI en temps réel
- [ ] Tester les filtres

### **Après le test**
- [ ] Vérifier les compteurs
- [ ] Vérifier la base de données
- [ ] Tester le rechargement de page
- [ ] Vérifier les autres utilisateurs

---

## 🎯 Résultats attendus

| Aspect | Critère de succès |
|--------|-------------------|
| **API** | Toutes les requêtes retournent 200 OK |
| **UI** | Badges, icônes et boutons corrects |
| **Données** | Base de données synchronisée |
| **Performance** | < 500ms par mise à jour |
| **Erreurs** | Messages clairs et actions appropriées |
| **Multi-utilisateur** | Données cohérentes entre gérants |

---

## 🚀 Tests de production

### **À tester en pré-prod**
1. ✅ Changement de statut avec vraies commandes
2. ✅ Notifications client (si implémentées)
3. ✅ Logs backend pour audit
4. ✅ Performance sous charge
5. ✅ Rollback en cas d'erreur

Tous les tests sont conçus pour garantir la **fiabilité** et la **stabilité** du système de gestion des commandes ! 🎉

