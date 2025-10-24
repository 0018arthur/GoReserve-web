# 🧪 Test du système de notification style GrowVest

## ✅ Implémentation terminée

J'ai adapté le système de notification de GrowVest pour GoReserve en suivant exactement le même pattern que dans `list-project.ts` (lignes 156-165).

---

## 🔄 Modifications apportées

### **1. Frontend - commander.ts**

#### **Imports ajoutés :**
```typescript
import { NotificationService } from '../../services/Notification/notification';
import { NotificationRequest } from '../../models/NotificationRequest';
import { NotificationResponse } from '../../models/NotificationResponse';
```

#### **Propriétés ajoutées :**
```typescript
// Propriétés pour les notifications (style GrowVest)
oNotificationRequest: NotificationRequest = {} as NotificationRequest;
oNotificationResponse: NotificationResponse = {} as NotificationResponse;
```

#### **Service injecté :**
```typescript
constructor(
  // ... autres services
  private notificationService: NotificationService,
  // ...
) {}
```

#### **Méthode ajoutée (exactement comme GrowVest) :**
```typescript
/**
 * Envoie une notification au gérant du restaurant (style GrowVest)
 * Adapté du code de list-project.ts lignes 156-165
 */
private envoyerNotificationGerant(commande: CommandeResponse): void {
  // Vérifier qu'il y a des items dans le panier
  if (!this.panierItems || this.panierItems.length === 0) {
    console.error('Panier vide, impossible d\'envoyer la notification');
    return;
  }

  // Récupérer les infos depuis le premier item (même restaurant pour tous les items)
  const premierItem = this.panierItems[0];
  const restaurantNom = premierItem.etablissementNom || 'Restaurant';
  
  // Formater le montant comme dans GrowVest
  const montantFormate = this.totalCommande.toLocaleString('fr-FR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });

  // Préparer la notification (exactement comme dans GrowVest)
  this.oNotificationRequest.titre = 'Nouvelle commande 🛎️';
  this.oNotificationRequest.message = `Vous avez reçu une nouvelle commande de ${this.currentUser?.prenom} ${this.currentUser?.nom} d'un montant de : ${montantFormate} FCFA. Restaurant : ${restaurantNom}. Commande #${commande.trackingId.substring(0, 8)}`;
  this.oNotificationRequest.lu = false;
  this.oNotificationRequest.dateEnvoi = new Date().toISOString();
  
  // Utiliser le trackingId du gérant depuis le premier item
  this.oNotificationRequest.utilisateur = premierItem.gerantTrackingId || '';

  console.log('📤 Envoi de la notification au gérant (style GrowVest):', this.oNotificationRequest);

  // Envoyer la notification (exactement comme dans GrowVest)
  this.notificationService.saveNotification(this.oNotificationRequest).subscribe({
    next: (notification) => {
      this.oNotificationResponse = notification;
      console.log('✅ Notification envoyée au gérant:', this.oNotificationResponse);
    },
    error: (err) => {
      console.error('❌ Erreur lors de l\'envoi de la notification au gérant:', err);
      // Ne pas bloquer l'utilisateur même si la notification échoue
    }
  });
}
```

#### **Appel ajouté dans passerCommande() :**
```typescript
// Créer la commande
this.commandeService.createCommande(commandeRequest).subscribe({
  next: (response) => {
    console.log('Commande créée avec succès:', response);
    
    // ✅ NOUVEAU: Envoyer la notification au gérant (style GrowVest)
    // Exactement comme dans list-project.ts lignes 156-165
    this.envoyerNotificationGerant(response);
    
    // Vider le panier local
    this.panierService.clearCart();
    
    // ... reste du code
  }
});
```

---

### **2. Frontend - panierItem.ts**

#### **Champ ajouté :**
```typescript
export interface PanierItem {
  trackingIdMenu: string;
  nom: string;
  prix: number;
  quantite: number;
  imageURL: string;
  // Champs locaux pour l'affichage (non envoyés au backend)
  etablissementTrackingId?: string;
  etablissementNom?: string;
  etablissementAdresse?: string;
  gerantTrackingId?: string;  // ✅ NOUVEAU: Pour envoyer la notification au gérant
}
```

---

### **3. Frontend - MenuResponse.ts**

#### **Champ ajouté :**
```typescript
export interface MenuResponse {
  trackingId: string;
  nom: string;
  categorie: string;
  prix: number;
  tempsPreparation: string;
  description: string;
  etat: string;
  statut: string;
  special: boolean;
  etablissementTrackingId: string;
  nomEtablissement: string;
  localisationEtablissement: string;
  gerantTrackingId?: string;  // ✅ NOUVEAU: Pour envoyer la notification au gérant
  images: string[];
}
```

---

### **4. Frontend - detail-restaurant.ts**

#### **Modification dans addMenuToPanier() :**
```typescript
// Mapper MenuResponse vers PanierItem avec informations du restaurant
const panierItem: PanierItem = {
  trackingIdMenu: menu.trackingId,
  nom: menu.nom,
  prix: menu.prix,
  quantite: 1,
  imageURL: menu.images && menu.images.length > 0 ? this.baseUrl + menu.images[0] : '/assets/images/placeholder-menu.jpg',
  // Champs locaux pour l'affichage
  etablissementTrackingId: menu.etablissementTrackingId,
  etablissementNom: menu.nomEtablissement,
  etablissementAdresse: menu.localisationEtablissement,
  gerantTrackingId: menu.gerantTrackingId  // ✅ NOUVEAU: Pour envoyer la notification au gérant
};
```

---

### **5. Backend - MenuResponse.java**

#### **Champ ajouté :**
```java
private UUID etablissementTrackingId; 
private String nomEtablissement;
private String localisationEtablissement;
private UUID gerantTrackingId;  // ✅ NOUVEAU: Pour envoyer la notification au gérant

private List<String> images;
```

#### **Getter et Setter ajoutés :**
```java
public UUID getGerantTrackingId() {
    return gerantTrackingId;
}

public void setGerantTrackingId(UUID gerantTrackingId) {
    this.gerantTrackingId = gerantTrackingId;
}
```

---

### **6. Backend - MenuMapper.java**

#### **Modification dans toResponse() :**
```java
if (m.getEtablissement() != null) {
    res.setEtablissementTrackingId(m.getEtablissement().getTrackingId());
    res.setNomEtablissement(m.getEtablissement().getNom());
    res.setLocalisationEtablissement(m.getEtablissement().getLocalisation());
    // ✅ NOUVEAU: Ajouter le trackingId du gérant
    if (m.getEtablissement().getGerant() != null) {
        res.setGerantTrackingId(m.getEtablissement().getGerant().getTrackingId());
    }
}
```

---

## 🧪 Guide de test

### **Prérequis**

1. **Backend démarré** avec les modifications
2. **Frontend démarré** avec les modifications
3. **Un compte GERANT** (propriétaire d'un restaurant)
4. **Un compte CLIENT**
5. **Au moins un menu** dans le restaurant du gérant

### **Étape 1 : Vérifier que le gerantTrackingId est présent**

#### **1.1 - Connecter le client**
```
1. Aller sur http://localhost:4200/goreserve/login
2. Se connecter avec le compte CLIENT
3. Aller sur la page d'accueil
```

#### **1.2 - Ajouter un menu au panier**
```
1. Cliquer sur le restaurant du gérant
2. Ajouter un menu au panier
3. Ouvrir la console du navigateur (F12)
4. Vérifier le localStorage
```

#### **1.3 - Vérifier le gerantTrackingId**
```javascript
// Dans la console du navigateur
const panier = JSON.parse(localStorage.getItem('panier') || '[]');
console.log('Premier item du panier:', panier[0]);

// Résultat attendu :
// {
//   trackingIdMenu: "uuid-menu",
//   nom: "Pizza Margherita",
//   prix: 3000,
//   quantite: 1,
//   imageURL: "...",
//   etablissementTrackingId: "uuid-etablissement",
//   etablissementNom: "Chez Bob",
//   etablissementAdresse: "Cocody, Abidjan",
//   gerantTrackingId: "uuid-gerant"  ← Doit être présent
// }
```

**✅ Si `gerantTrackingId` est présent :** Continuer au test suivant
**❌ Si `gerantTrackingId` est absent :** Vérifier que le backend retourne bien ce champ

---

### **Étape 2 : Tester l'envoi de notification**

#### **2.1 - Connecter le gérant (Onglet 1)**
```
1. Ouvrir un nouvel onglet
2. Aller sur http://localhost:4200/goreserve/login
3. Se connecter avec le compte GERANT
4. IMPORTANT : Rester connecté sur cette fenêtre
```

#### **2.2 - Passer une commande (Onglet 2)**
```
1. Retourner sur l'onglet du CLIENT
2. Cliquer sur l'icône panier 🛒
3. Cliquer sur "Commander"
4. Remplir l'adresse de livraison : "Abobo, Abidjan"
5. Sélectionner le mode de paiement : "À la livraison"
6. Cliquer sur "Confirmer la commande"
```

#### **2.3 - Vérifier les logs console**
```javascript
// Logs attendus dans la console du CLIENT :

📤 Envoi de la notification au gérant (style GrowVest): {
  titre: "Nouvelle commande 🛎️",
  message: "Vous avez reçu une nouvelle commande de Jean Konan d'un montant de : 3 000 FCFA. Restaurant : Chez Bob. Commande #e4f8af9e",
  lu: false,
  dateEnvoi: "2025-10-20T14:30:00.000Z",
  utilisateur: "uuid-gerant"
}

✅ Notification envoyée au gérant: {
  trackingId: "uuid-notification",
  titre: "Nouvelle commande 🛎️",
  message: "...",
  lu: false,
  dateEnvoi: "2025-10-20T14:30:00",
  utilisateurTrackingId: "uuid-gerant"
}
```

#### **2.4 - Vérifier la réception côté gérant**
```
1. Retourner sur l'onglet du GÉRANT
2. Vérifier que le badge (1) apparaît sur l'icône de notification
3. Cliquer sur l'icône de notification
4. Vérifier que la notification "Nouvelle commande 🛎️" est affichée
```

**Résultat attendu :**
```
╔════════════════════════════════════════════╗
║ 🛎️ Nouvelle commande                       ║
╠════════════════════════════════════════════╣
║ Vous avez reçu une nouvelle commande de   ║
║ Jean Konan d'un montant de : 3 000 FCFA. ║
║ Restaurant : Chez Bob. Commande #e4f8af9e ║
║                                            ║
║ ⏰ Il y a quelques secondes               ║
╚════════════════════════════════════════════╝
```

---

## 🔍 Comparaison avec GrowVest

### **Code GrowVest (list-project.ts lignes 156-165)**
```typescript
this.oNotificationRequest.titre = 'Félicitations !';
this.oNotificationRequest.message = `Votre projet '${this.projet.nom}' viens de recevoir un nouveau investissement d'un montant de : ${montantFormate} XOF.`;
this.oNotificationRequest.utilisateur = this.projet.utilisateurTrackingId;
this.notificationService.saveNotification(this.oNotificationRequest).subscribe({
  next: (notification) => {
      this.oNotificationResponse = notification;
      console.log(this.oNotificationResponse)
    },
    error: (err) => console.error("Erreur lors de la creation de la notification :", err)
});
```

### **Code GoReserve (commander.ts)**
```typescript
this.oNotificationRequest.titre = 'Nouvelle commande 🛎️';
this.oNotificationRequest.message = `Vous avez reçu une nouvelle commande de ${this.currentUser?.prenom} ${this.currentUser?.nom} d'un montant de : ${montantFormate} FCFA. Restaurant : ${restaurantNom}. Commande #${commande.trackingId.substring(0, 8)}`;
this.oNotificationRequest.lu = false;
this.oNotificationRequest.dateEnvoi = new Date().toISOString();
this.oNotificationRequest.utilisateur = premierItem.gerantTrackingId || '';
this.notificationService.saveNotification(this.oNotificationRequest).subscribe({
  next: (notification) => {
    this.oNotificationResponse = notification;
    console.log('✅ Notification envoyée au gérant:', this.oNotificationResponse);
  },
  error: (err) => {
    console.error('❌ Erreur lors de l\'envoi de la notification au gérant:', err);
  }
});
```

**✅ Structure identique, adaptation réussie !**

---

## 📊 Flux de données

### **Style GrowVest (Frontend manuel)**

```
CLIENT                  BACKEND                 REDIS/WS              GÉRANT
  │                       │                        │                    │
  │ 1. POST /commande/    │                        │                    │
  ├──────────────────────>│                        │                    │
  │                       │                        │                    │
  │                       │ 2. Save Commande       │                    │
  │                       ├────────────────┐       │                    │
  │                       │                │       │                    │
  │                       │<───────────────┘       │                    │
  │                       │                        │                    │
  │                       │ 3. CommandeResponse    │                    │
  │<──────────────────────┤                        │                    │
  │                       │                        │                    │
  │ 4. Préparer notif     │                        │                    │
  ├────────────────┐      │                        │                    │
  │                │      │                        │                    │
  │<───────────────┘      │                        │                    │
  │                       │                        │                    │
  │ 5. POST /notification/│                        │                    │
  ├──────────────────────>│                        │                    │
  │                       │                        │                    │
  │                       │ 6. Save Notification   │                    │
  │                       ├───────────────────────>│                    │
  │                       │                        │                    │
  │                       │                        │ 7. WebSocket push  │
  │                       │                        ├───────────────────>│
  │                       │                        │                    │
  │                       │ 8. NotificationResponse│                    │ 9. Badge (1)
  │<──────────────────────┤                        │                    │    apparaît
  │                       │                        │                    │
  │ 10. SweetAlert ✅     │                        │                    │
  │                       │                        │                    │

Temps total : ~3-4 secondes
Requêtes HTTP : 2 (POST /commande/ + POST /notification/)
```

---

## ✅ Checklist de validation

### **Frontend**
- [x] NotificationService importé
- [x] NotificationRequest/Response importés
- [x] Propriétés oNotificationRequest/oNotificationResponse ajoutées
- [x] NotificationService injecté dans le constructeur
- [x] Méthode envoyerNotificationGerant() créée
- [x] Appel de envoyerNotificationGerant() dans passerCommande()
- [x] gerantTrackingId ajouté dans PanierItem
- [x] gerantTrackingId ajouté dans MenuResponse
- [x] gerantTrackingId copié dans addMenuToPanier()

### **Backend**
- [x] gerantTrackingId ajouté dans MenuResponse.java
- [x] Getter/Setter ajoutés pour gerantTrackingId
- [x] MenuMapper modifié pour inclure gerantTrackingId

### **Tests**
- [ ] gerantTrackingId présent dans le localStorage
- [ ] Log "📤 Envoi de la notification au gérant" affiché
- [ ] Log "✅ Notification envoyée au gérant" affiché
- [ ] Badge (1) apparaît côté gérant
- [ ] Notification affichée dans le panneau

---

## 🎯 Résultat attendu

### **Comportement identique à GrowVest**

1. ✅ Client passe une commande
2. ✅ Commande créée en backend
3. ✅ Frontend reçoit la réponse
4. ✅ Frontend envoie manuellement la notification
5. ✅ Notification reçue par le gérant en temps réel
6. ✅ Badge mis à jour immédiatement

### **Avantages de cette approche**

- ✅ **Identique à GrowVest** : Même pattern, même logique
- ✅ **Compréhensible** : Code facile à suivre
- ✅ **Testable** : Chaque étape peut être vérifiée
- ✅ **Flexible** : Message personnalisable côté frontend

### **Inconvénients (comme GrowVest)**

- ⚠️ **2 requêtes HTTP** : Plus lent que l'approche backend automatique
- ⚠️ **Moins fiable** : Si le frontend crash, pas de notification
- ⚠️ **Logique dispersée** : Frontend + Backend

---

## 🎉 Conclusion

**✅ Implémentation terminée avec succès !**

Le système de notification de GoReserve utilise maintenant **exactement le même pattern** que GrowVest :

1. **Frontend manuel** : Le frontend envoie la notification après l'action
2. **Structure identique** : Même code, même logique
3. **Comportement identique** : Même flux de données

**Le système est prêt pour les tests !** 🚀

**Pour tester :** Suivez le guide étape par étape ci-dessus.

**Pour la soutenance :** Vous pouvez maintenant dire que vous avez adapté le système de notification de GrowVest pour GoReserve, en suivant exactement le même pattern.

---

## 📚 Code source modifié

### **Fichiers modifiés :**

1. **goreserve-frontend/src/app/client/commander/commander.ts**
2. **goreserve-frontend/src/app/models/panierItem.ts**
3. **goreserve-frontend/src/app/models/MenuResponse.ts**
4. **goreserve-frontend/src/app/client/detail-restaurant/detail-restaurant.ts**
5. **GoReserve-api/src/main/java/goreserve/app/dto/MenuResponse.java**
6. **GoReserve-api/src/main/java/goreserve/app/mapper/MenuMapper.java**

**Total : 6 fichiers modifiés**

---

## 🚀 Prochaines étapes

1. **Tester** le système avec le guide ci-dessus
2. **Vérifier** que le gerantTrackingId est bien présent
3. **Confirmer** que la notification est envoyée et reçue
4. **Préparer** la démonstration pour la soutenance

**Bon test !** 🧪✨

