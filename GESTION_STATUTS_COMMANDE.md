# 📋 Gestion des Statuts de Commande

## 🔄 Cycle de vie d'une commande

### **Flux complet**

```
┌─────────────────┐
│   EN_ATTENTE    │  ← Commande créée par le client
│   (Reçue)       │
└────────┬────────┘
         │ Gérant clique sur "Préparer"
         ▼
┌─────────────────┐
│ EN_PREPARATION  │  ← Restaurant prépare la commande
│ (En préparation)│
└────────┬────────┘
         │ Gérant clique sur "Envoyer en livraison"
         ▼
┌─────────────────┐
│    EXPEDIEE     │  ← Livreur en route
│   (En route)    │
└────────┬────────┘
         │ Gérant/Livreur clique sur "Marquer comme livrée"
         ▼
┌─────────────────┐
│     LIVREE      │  ← Commande terminée
│    (Livrée)     │
└─────────────────┘
```

---

## 📊 Statuts disponibles

| Statut | Code | Description | Badge | Icône |
|--------|------|-------------|-------|-------|
| **Reçue** | `EN_ATTENTE` | Commande reçue, en attente de traitement | 🟡 Jaune | `bi-clock-history` |
| **En préparation** | `EN_PREPARATION` | Restaurant prépare la commande | 🔵 Bleu Info | `bi-basket2` |
| **En route** | `EXPEDIEE` | Livreur en cours de livraison | 🔵 Bleu | `bi-truck` |
| **Livrée** | `LIVREE` | Commande livrée au client | 🟢 Vert | `bi-check-circle` |
| **Annulée** | `ANNULEE` | Commande annulée | 🔴 Rouge | `bi-x-circle` |

---

## 🎯 Actions par statut (Gérant)

### **1. Commande EN_ATTENTE**
**Actions disponibles :**
- ✅ **Préparer** → Change le statut à `EN_PREPARATION`

**Bouton HTML :**
```html
<button 
  *ngIf="commande.statut === 'EN_ATTENTE'"
  class="btn btn-info btn-sm"
  (click)="changerStatut(commande, 'EN_PREPARATION')">
  <i class="bi bi-basket2 me-1"></i>Préparer
</button>
```

---

### **2. Commande EN_PREPARATION**
**Actions disponibles :**
- 🚚 **Envoyer en livraison** → Change le statut à `EXPEDIEE`

**Bouton HTML :**
```html
<button 
  *ngIf="commande.statut === 'EN_PREPARATION'"
  class="btn btn-primary btn-sm"
  (click)="changerStatut(commande, 'EXPEDIEE')">
  <i class="bi bi-truck me-1"></i>Envoyer en livraison
</button>
```

---

### **3. Commande EXPEDIEE**
**Actions disponibles :**
- ✅ **Marquer comme livrée** → Change le statut à `LIVREE`

**Bouton HTML :**
```html
<button 
  *ngIf="commande.statut === 'EXPEDIEE'"
  class="btn btn-success btn-sm"
  (click)="changerStatut(commande, 'LIVREE')">
  <i class="bi bi-check-circle me-1"></i>Marquer comme livrée
</button>
```

---

### **4. Commande LIVREE**
**Actions disponibles :**
- Aucune action (état final)
- Possibilité d'évaluation par le client

---

### **5. Commande ANNULEE**
**Actions disponibles :**
- Aucune action (état final)

---

## 🔧 Implémentation technique

### **Méthode `changerStatut()`**

```typescript
changerStatut(commande: CommandeResponse, nouveauStatut: string): void {
  // 1. Confirmation de l'utilisateur
  Swal.fire({
    title: 'Changer le statut ?',
    text: `Voulez-vous changer le statut en "${this.getStatutTexte(nouveauStatut)}" ?`,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Oui, changer',
    cancelButtonText: 'Annuler'
  }).then((result) => {
    if (result.isConfirmed) {
      // 2. Préparer la requête de mise à jour
      const commandeRequest = {
        adresseLivraison: commande.adresseLivraison,
        modePaiement: 'ESPECES',
        statut: nouveauStatut,  // ← Nouveau statut
        prixTotal: commande.prixTotal,
        utilisateurTrackingId: '',
        panierTrackingId: commande.panierTrackingId
      };

      // 3. Appel API pour mise à jour
      this.commandeService.updateCommande(commande.trackingId, commandeRequest).subscribe({
        next: (response) => {
          // 4. Mise à jour locale
          const index = this.commandes.findIndex(c => c.trackingId === commande.trackingId);
          if (index !== -1) {
            this.commandes[index].statut = nouveauStatut;
          }
          this.appliquerFiltres();

          // 5. Notification de succès
          Swal.fire({
            title: 'Statut mis à jour !',
            icon: 'success',
            timer: 3000
          });
        },
        error: (error) => {
          // 6. Gestion d'erreur
          Swal.fire({
            title: 'Erreur',
            text: 'Impossible de mettre à jour le statut.',
            icon: 'error'
          });
        }
      });
    }
  });
}
```

---

## 📡 API Backend

### **Endpoint de mise à jour**
```
PUT /goreserve/v1/commande/{trackingId}
```

### **Body de la requête**
```json
{
  "adresseLivraison": "Cocody, Angré...",
  "modePaiement": "ESPECES",
  "statut": "EN_PREPARATION",  ← Nouveau statut
  "prixTotal": 5000,
  "utilisateurTrackingId": "uuid-user",
  "panierTrackingId": "uuid-panier"
}
```

### **Réponse**
```json
{
  "trackingId": "uuid-commande",
  "dateHeureCommande": "2025-10-17T12:00:00",
  "statut": "EN_PREPARATION",  ← Statut mis à jour
  "adresseLivraison": "Cocody, Angré...",
  "prixTotal": 5000,
  "nomUtilisateur": "Doe",
  "prenomUtilisateur": "John",
  "panierTrackingId": "uuid-panier"
}
```

---

## 🎨 Affichage visuel

### **Timeline de progression**

La timeline visuelle affiche 4 étapes :

1. **Reçue** (EN_ATTENTE) - 🟡
2. **Préparation** (EN_PREPARATION) - 🔵
3. **En route** (EXPEDIEE) - 🚚
4. **Livrée** (LIVREE) - ✅

**Code HTML de la timeline :**
```html
<div class="d-flex justify-content-between align-items-center small">
  <!-- Étape 1 : Reçue -->
  <div class="text-center" 
       [class.text-success]="commande.statut === 'EN_ATTENTE' || ..."
       [class.text-muted]="commande.statut === 'ANNULEE'">
    <i class="bi bi-clock-history fs-4"></i>
    <p class="mb-0">Reçue</p>
  </div>
  
  <!-- Ligne de progression -->
  <div class="flex-grow-1 mx-2">
    <hr [class.border-success]="commande.statut === 'EN_PREPARATION' || ..."
        [class.border-muted]="commande.statut === 'EN_ATTENTE' || ...">
  </div>
  
  <!-- Étape 2 : Préparation -->
  <div class="text-center"
       [class.text-success]="commande.statut === 'EN_PREPARATION' || ..."
       [class.text-muted]="commande.statut === 'EN_ATTENTE' || ...">
    <i class="bi bi-basket2 fs-4"></i>
    <p class="mb-0">Préparation</p>
  </div>
  
  <!-- ... autres étapes ... -->
</div>
```

---

## 📊 Statistiques par statut

### **Cartes de statistiques**

```html
<div class="row g-3 mb-4">
  <!-- En attente -->
  <div class="col-md-3">
    <div class="card bg-warning text-dark shadow-sm">
      <div class="card-body">
        <h5 class="card-title">
          <i class="bi bi-clock-history me-2"></i>En attente
        </h5>
        <h2 class="mb-0">{{ getNombreParStatut('EN_ATTENTE') }}</h2>
      </div>
    </div>
  </div>
  
  <!-- En préparation -->
  <div class="col-md-3">
    <div class="card bg-info text-white shadow-sm">
      <div class="card-body">
        <h5 class="card-title">
          <i class="bi bi-basket2 me-2"></i>En préparation
        </h5>
        <h2 class="mb-0">{{ getNombreParStatut('EN_PREPARATION') }}</h2>
      </div>
    </div>
  </div>
  
  <!-- En route -->
  <div class="col-md-3">
    <div class="card bg-primary text-white shadow-sm">
      <div class="card-body">
        <h5 class="card-title">
          <i class="bi bi-truck me-2"></i>En route
        </h5>
        <h2 class="mb-0">{{ getNombreParStatut('EXPEDIEE') }}</h2>
      </div>
    </div>
  </div>
  
  <!-- Livrées -->
  <div class="col-md-3">
    <div class="card bg-success text-white shadow-sm">
      <div class="card-body">
        <h5 class="card-title">
          <i class="bi bi-check-circle me-2"></i>Livrées
        </h5>
        <h2 class="mb-0">{{ getNombreParStatut('LIVREE') }}</h2>
      </div>
    </div>
  </div>
</div>
```

### **Méthode TypeScript**
```typescript
getNombreParStatut(statut: string): number {
  if (statut === 'TOUS') {
    return this.commandes.length;
  }
  return this.commandes.filter(cmd => cmd.statut === statut).length;
}
```

---

## 🔔 Notifications (À implémenter)

### **Notifications client**

Le client devrait recevoir des notifications à chaque changement de statut :

1. **EN_PREPARATION** : "Votre commande est en cours de préparation"
2. **EXPEDIEE** : "Votre commande est en route !"
3. **LIVREE** : "Votre commande a été livrée. Bon appétit !"

### **Implémentation suggérée**
```typescript
// Dans changerStatut(), après mise à jour réussie
this.notifierClient(commande.trackingId, nouveauStatut);
```

---

## ✅ Résumé

- ✅ **4 étapes** : Reçue → Préparation → En route → Livrée
- ✅ **Actions contextuelles** selon le statut
- ✅ **Mise à jour en temps réel** via API
- ✅ **Interface intuitive** avec badges colorés
- ✅ **Timeline visuelle** de progression
- ✅ **Statistiques** en temps réel
- ✅ **Confirmation** avant chaque action

Le système est maintenant complet et fonctionnel ! 🚀

