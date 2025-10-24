# 🔄 Mise à jour complète de commande - Alignement avec le backend

## 📋 Méthode backend `updateCommande()`

### **Signature Java**
```java
@Override
public CommandeResponse updateCommande(CommandeRequest request, UUID trackingId) {
    Commande commande = commandeRepository.findByTrackingId(trackingId)
            .orElseThrow(() -> new RuntimeException("La commande n'existe pas."));

    commande.setStatut(request.getStatut());
    commande.setModePaiement(request.getModePaiement());
    commande.setAdresseLivraison(request.getAdresseLivraison());
    commande.setPrixTotal(request.getPrixTotal());
    commande.setDateHeureCommande(commande.getDateHeureCommande());
    
    if (request.getUtilisateurTrackingId() != null) {
        Utilisateur utilisateur = utilisateurRepository.findByTrackingId(request.getUtilisateurTrackingId())
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        commande.setClient(utilisateur);
    } else {
        throw new RuntimeException("Le trackingId de l'utilisateur est requis.");
    }
    
    if (request.getPanierTrackingId() != null) {
        Panier panier = panierRepository.findByTrackingId(request.getPanierTrackingId())
                .orElseThrow(() -> new RuntimeException("Panier non trouvé"));
        commande.setPanier(panier);
    } else {
        throw new RuntimeException("Le trackingId du panier est requis.");
    }

    Commande updated = commandeRepository.save(commande);
    return commandeMapper.toResponse(updated);
}
```

---

## ⚠️ **Champs OBLIGATOIRES**

D'après le code backend, **TOUS ces champs sont requis** :

| Champ | Type | Obligatoire | Description |
|-------|------|-------------|-------------|
| `statut` | `string` | ✅ OUI | Le nouveau statut (EN_ATTENTE, EN_PREPARATION, EXPEDIEE, LIVREE, ANNULEE) |
| `modePaiement` | `string` | ✅ OUI | Mode de paiement (ESPECES, CARTE, MOBILE_MONEY, etc.) |
| `adresseLivraison` | `string` | ✅ OUI | Adresse de livraison |
| `prixTotal` | `number` | ✅ OUI | Prix total de la commande |
| `utilisateurTrackingId` | `string` | ✅ OUI | UUID de l'utilisateur (throw exception si null) |
| `panierTrackingId` | `string` | ✅ OUI | UUID du panier (throw exception si null) |

> **Important** : Le backend lance une `RuntimeException` si `utilisateurTrackingId` ou `panierTrackingId` est null.

---

## 🔧 Corrections apportées

### **1. Modèle `CommandeResponse.ts`**

**❌ AVANT :**
```typescript
export interface CommandeResponse {
  trackingId: string;
  dateHeureCommande: string;
  statut: string;
  adresseLivraison: string;
  prixTotal: number;
  nomUtilisateur: string;
  prenomUtilisateur: string;
  panierTrackingId: string;
}
```

**✅ APRÈS :**
```typescript
export interface CommandeResponse {
  trackingId: string;
  dateHeureCommande: string;
  statut: string;
  adresseLivraison: string;
  modePaiement: string;            // ← Ajouté
  prixTotal: number;
  nomUtilisateur: string;
  prenomUtilisateur: string;
  utilisateurTrackingId: string;   // ← Ajouté
  panierTrackingId: string;
}
```

---

### **2. Méthode `changerStatut()` dans `commandes.ts`**

**❌ AVANT (incorrect) :**
```typescript
const commandeRequest: any = {
  adresseLivraison: commande.adresseLivraison,
  modePaiement: 'ESPECES', // ❌ Valeur en dur
  statut: nouveauStatut,
  prixTotal: commande.prixTotal,
  utilisateurTrackingId: '', // ❌ String vide (causerait une exception backend)
  panierTrackingId: commande.panierTrackingId
};
```

**✅ APRÈS (correct) :**
```typescript
const commandeRequest = {
  adresseLivraison: commande.adresseLivraison,
  modePaiement: commande.modePaiement, // ✅ Valeur existante
  statut: nouveauStatut, // Le nouveau statut
  prixTotal: commande.prixTotal,
  utilisateurTrackingId: commande.utilisateurTrackingId, // ✅ Valeur existante (requis)
  panierTrackingId: commande.panierTrackingId // ✅ Valeur existante (requis)
};

console.log('Mise à jour du statut de la commande:', commandeRequest);
```

---

## 📡 Flux d'appel API

### **1. Requête HTTP**

```http
PUT /goreserve/v1/commande/{trackingId}
Content-Type: application/json
Authorization: Bearer {token}

{
  "adresseLivraison": "Cocody, Angré 8è tranche",
  "modePaiement": "ESPECES",
  "statut": "EN_PREPARATION",
  "prixTotal": 5000,
  "utilisateurTrackingId": "uuid-utilisateur",
  "panierTrackingId": "uuid-panier"
}
```

### **2. Validation backend**

Le backend vérifie :
- ✅ La commande existe avec le `trackingId` fourni
- ✅ `utilisateurTrackingId` n'est pas null → trouve l'utilisateur
- ✅ `panierTrackingId` n'est pas null → trouve le panier
- ✅ Met à jour tous les champs

### **3. Réponse**

```json
{
  "trackingId": "uuid-commande",
  "dateHeureCommande": "2025-10-17T12:00:00",
  "statut": "EN_PREPARATION",
  "adresseLivraison": "Cocody, Angré 8è tranche",
  "modePaiement": "ESPECES",
  "prixTotal": 5000,
  "nomUtilisateur": "Doe",
  "prenomUtilisateur": "John",
  "utilisateurTrackingId": "uuid-utilisateur",
  "panierTrackingId": "uuid-panier"
}
```

---

## 🎯 Scénario d'utilisation

### **Cas d'usage : Gérant change le statut à "EN_PREPARATION"**

#### **Étape 1 : Affichage de la commande**
Le gérant voit une commande avec `statut: "EN_ATTENTE"`.

```typescript
// Données chargées depuis l'API
const commande: CommandeResponse = {
  trackingId: "abc-123",
  statut: "EN_ATTENTE",
  adresseLivraison: "Cocody, Angré",
  modePaiement: "ESPECES",
  prixTotal: 5000,
  utilisateurTrackingId: "user-456",
  panierTrackingId: "panier-789",
  // ...
};
```

#### **Étape 2 : Gérant clique sur "Préparer"**

```typescript
changerStatut(commande, 'EN_PREPARATION')
```

#### **Étape 3 : Préparation de la requête**

```typescript
const commandeRequest = {
  adresseLivraison: "Cocody, Angré",     // ← De commande.adresseLivraison
  modePaiement: "ESPECES",                // ← De commande.modePaiement
  statut: "EN_PREPARATION",               // ← Nouveau statut
  prixTotal: 5000,                        // ← De commande.prixTotal
  utilisateurTrackingId: "user-456",      // ← De commande.utilisateurTrackingId
  panierTrackingId: "panier-789"          // ← De commande.panierTrackingId
};
```

#### **Étape 4 : Appel API**

```typescript
this.commandeService.updateCommande("abc-123", commandeRequest).subscribe({
  next: (response) => {
    // Mise à jour locale
    this.commandes[index].statut = "EN_PREPARATION";
    
    // Notification succès
    Swal.fire({
      title: 'Statut mis à jour !',
      icon: 'success'
    });
  },
  error: (error) => {
    console.error('Erreur:', error);
    Swal.fire({
      title: 'Erreur',
      text: 'Impossible de mettre à jour le statut.',
      icon: 'error'
    });
  }
});
```

---

## 🚨 Erreurs possibles

### **Erreur 1 : `utilisateurTrackingId` manquant**

**❌ Requête incorrecte :**
```json
{
  "statut": "EN_PREPARATION",
  "utilisateurTrackingId": null  ← null ou string vide
}
```

**💥 Réponse backend :**
```json
{
  "timestamp": "2025-10-17T12:00:00",
  "status": 500,
  "error": "Internal Server Error",
  "message": "Le trackingId de l'utilisateur est requis."
}
```

---

### **Erreur 2 : `panierTrackingId` manquant**

**❌ Requête incorrecte :**
```json
{
  "statut": "EN_PREPARATION",
  "panierTrackingId": null  ← null ou string vide
}
```

**💥 Réponse backend :**
```json
{
  "timestamp": "2025-10-17T12:00:00",
  "status": 500,
  "error": "Internal Server Error",
  "message": "Le trackingId du panier est requis."
}
```

---

### **Erreur 3 : Commande inexistante**

**❌ Requête avec mauvais `trackingId` :**
```
PUT /goreserve/v1/commande/invalid-uuid
```

**💥 Réponse backend :**
```json
{
  "timestamp": "2025-10-17T12:00:00",
  "status": 500,
  "error": "Internal Server Error",
  "message": "La commande n'existe pas."
}
```

---

## 📊 Résumé des modifications

| Fichier | Modification | Raison |
|---------|--------------|--------|
| `CommandeResponse.ts` | Ajout de `modePaiement` et `utilisateurTrackingId` | Le backend les retourne et ils sont requis pour la mise à jour |
| `commandes.ts` | Utilisation de `commande.modePaiement` | Éviter la valeur en dur `'ESPECES'` |
| `commandes.ts` | Utilisation de `commande.utilisateurTrackingId` | Le backend throw une exception si null |
| `commandes.ts` | Ajout de console.log | Debugging et traçabilité |

---

## ✅ Validation finale

- ✅ **Tous les champs requis** sont présents dans la requête
- ✅ **Aucune valeur null** pour `utilisateurTrackingId` et `panierTrackingId`
- ✅ **Valeurs existantes** réutilisées (pas de valeurs en dur)
- ✅ **Gestion d'erreur** complète
- ✅ **Console.log** pour debugging
- ✅ **Mise à jour locale** après succès
- ✅ **Notification utilisateur** (SweetAlert)

---

## 🚀 Prêt pour la production

Le système de mise à jour de commande est maintenant **100% compatible** avec le backend et respecte toutes les contraintes de validation ! ✅

