# Test de Notification Frontend - Client vers Gérant (Paiement Facture)

## 🎯 Objectif
Tester que le gérant reçoit une notification côté frontend lorsque le client paye une facture de réservation de table depuis la page "Mes Réservations".

## 🔧 Implémentation
- **Fichier modifié** : `goreserve-frontend/src/app/client/mes-reservations/mes-reservations.ts`
- **Méthodes** : `payerFacture()` + `envoyerNotificationGerantPaiement()`
- **Déclencheur** : Quand le client paye une facture de réservation

## 📋 Étapes de Test

### 1. Créer une réservation de table (Client)
1. Se connecter en tant que client
2. Aller sur la page de détail d'un restaurant (`/goreserve/detail-restaurant/[id]`)
3. Cliquer sur "Réserver une table"
4. Remplir le formulaire de réservation
5. Soumettre la réservation (statut "EN_ATTENTE")

### 2. Confirmer la réservation (Gérant)
1. Se connecter en tant que gérant du restaurant
2. Aller sur la page des réservations du gérant (`/gerant/reservations`)
3. Trouver la réservation en attente
4. Cliquer sur "Confirmer" la réservation
5. Confirmer dans le SweetAlert (statut "CONFIRMEE")

### 3. Créer une facture (Gérant)
1. Sur la même réservation confirmée
2. Cliquer sur "Créer une facture"
3. Entrer un montant (ex: 25000 FCFA)
4. Confirmer la création de la facture

### 4. Payer la facture (Client)
1. Se connecter en tant que client
2. Aller sur la page "Mes Réservations" (`/goreserve/mes-reservations`)
3. Trouver la réservation avec le statut "CONFIRMEE"
4. Cliquer sur le bouton "Payer" de la facture
5. Sélectionner un mode de paiement (ex: "CARTE_BANCAIRE")
6. Confirmer le paiement

### 5. Vérifier la notification du gérant
1. Se connecter en tant que gérant
2. Aller sur la page des notifications du gérant
3. Vérifier qu'une nouvelle notification apparaît :
   - **Titre** : "Paiement de facture reçu ! 💰"
   - **Message** : "Le client [Nom] a payé la facture de [montant] FCFA pour sa réservation du [date] à [heure]. Mode de paiement: [mode]."

## 🔍 Logs à surveiller

### Frontend (Console du navigateur)
```
=== ENVOI NOTIFICATION AU GÉRANT (PAIEMENT FACTURE) ===
Gérant: [gerantTrackingId]
Établissement: [nom du restaurant]
Réservation: [trackingId de la réservation]
Client: [nom du client]
Montant: [montant] FCFA
Mode de paiement: [mode de paiement]
Date: [date de réservation]
Heure: [heure de réservation]
======================================================
Notification de paiement envoyée au gérant: [objet notification]
```

### Backend (Logs du serveur)
```
=== Données reçues ===
Titre : Paiement de facture reçu ! 💰
Message : Le client [Nom] a payé la facture de [montant] FCFA pour sa réservation du [date] à [heure]. Mode de paiement: [mode].
Lu : false
Date envoi : [timestamp ISO]
Utilisateur : [gerantTrackingId]
=======================
```

## ✅ Critères de succès
- [ ] Le client peut payer une facture de réservation
- [ ] Le statut de la réservation passe à "VALIDEE"
- [ ] **Une notification est envoyée au gérant** du restaurant
- [ ] Le SweetAlert du client indique que le gérant a été notifié
- [ ] Le gérant voit la notification dans sa liste de notifications
- [ ] Les logs montrent l'envoi correct de la notification
- [ ] La facture est marquée comme payée (estPaye = true)

## 🚨 Gestion d'erreurs
- Si l'envoi de la notification échoue : log d'erreur mais pas de blocage de l'interface
- Le paiement est traité même si la notification échoue
- Le SweetAlert du client s'affiche toujours avec succès
- Si `gerantTrackingId` est manquant : log d'avertissement
- Si l'établissement n'est pas trouvé : log d'erreur

## 📝 Notes importantes
- **Frontend uniquement** : Cette implémentation est côté frontend seulement
- **Déclencheur spécifique** : La notification est envoyée lors du paiement de facture
- **Message détaillé** : La notification contient tous les détails du paiement
- **Non-bloquant** : Les erreurs de notification n'empêchent pas le paiement

## 🔄 Flux complet
1. **Client** fait une réservation de table → Statut "EN_ATTENTE"
2. **Gérant** confirme la réservation → Statut "CONFIRMEE"
3. **Gérant** crée une facture pour la réservation
4. **Client** voit la facture dans "Mes Réservations"
5. **Client** paye la facture
6. **Système** met à jour le statut à "VALIDEE"
7. **Système** envoie une notification au gérant
8. **Client** voit le message de succès avec indication de notification
9. **Gérant** reçoit la notification de paiement

## 🧪 Scénarios de test
- ✅ Paiement normal → Notification envoyée au gérant
- ✅ Erreur notification → Paiement traité quand même
- ✅ GerantTrackingId manquant → Log d'avertissement, paiement traité
- ✅ Établissement non trouvé → Log d'erreur, paiement traité
- ✅ Erreur paiement → Pas de notification (pas de paiement)

## 📊 Détails de la notification

| Champ | Valeur | Description |
|-------|--------|-------------|
| **Titre** | "Paiement de facture reçu ! 💰" | Titre de la notification |
| **Message** | "Le client [Nom] a payé la facture de [montant] FCFA pour sa réservation du [date] à [heure]. Mode de paiement: [mode]." | Détails du paiement |
| **Destinataire** | `etablissement.gerantTrackingId` | ID du gérant du restaurant |
| **Émoji** | 💰 | Émoji pour identifier le type de notification |

## ⚠️ Prérequis
- La réservation doit être confirmée (statut "CONFIRMEE")
- Une facture doit exister pour la réservation
- L'établissement doit avoir un `gerantTrackingId` valide
- Le client doit être connecté
- Le service `NotificationService` doit être fonctionnel
- Le service `EtablissementService` doit être fonctionnel

## 🔧 Configuration requise
- **Imports ajoutés** : `NotificationService`, `NotificationRequest`, `EtablissementService`
- **Services injectés** : `NotificationService` et `EtablissementService` dans le constructeur
- **Méthode ajoutée** : `envoyerNotificationGerantPaiement()`
- **Modification** : `payerFacture()` pour appeler la notification

## 📈 Améliorations possibles
- Ajouter une validation côté serveur pour les paiements
- Implémenter des notifications en temps réel (WebSocket)
- Ajouter des notifications de rappel pour les factures impayées
- Permettre au gérant de répondre directement au paiement via notification
- Intégrer avec un système de comptabilité automatique

## 🔄 Cycle de vie des réservations et paiements

| Étape | Statut Réservation | Notification | Destinataire |
|-------|-------------------|--------------|--------------|
| **Création** | EN_ATTENTE | "Nouvelle réservation de table 🍽️" | Gérant |
| **Confirmation** | CONFIRMEE | "Réservation de table confirmée ! ✅" | Client |
| **Création facture** | CONFIRMEE | (Aucune) | - |
| **Paiement** | VALIDEE | "Paiement de facture reçu ! 💰" | Gérant |
| **Annulation** | ANNULEE | (À implémenter) | Client |

## 🎯 Points d'attention
- **Ciblage précis** : La notification va au bon gérant (gerantTrackingId)
- **Message informatif** : Le gérant comprend qui a payé et combien
- **Détails complets** : Date, heure, mode de paiement inclus
- **Feedback client** : Le client sait que le gérant a été notifié
- **Robustesse** : Gestion d'erreurs sans blocage du paiement

## 💡 Cas d'usage typiques
1. **Restaurant traditionnel** : Client réserve, gérant confirme, facture créée, client paye
2. **Service de livraison** : Client commande, gérant prépare, facture générée, paiement en ligne
3. **Événement spécial** : Réservation pour un événement, confirmation, paiement d'acompte
4. **Service premium** : Réservation avec services additionnels, facturation détaillée, paiement multiple
