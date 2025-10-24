# Test de Notification Frontend - Gérant vers Client (Confirmation Réservation Table)

## 🎯 Objectif
Tester que le client reçoit une notification côté frontend lorsque le gérant confirme une réservation de table depuis la page des réservations du gérant.

## 🔧 Implémentation
- **Fichier modifié** : `goreserve-frontend/src/app/gerant/reservations/reservations.ts`
- **Méthodes** : `confirmReservationTable()` + `envoyerNotificationClientReservation()`
- **Déclencheur** : Quand le gérant confirme une réservation de table

## 📋 Étapes de Test

### 1. Créer une réservation de table (Client)
1. Se connecter en tant que client
2. Aller sur la page de détail d'un restaurant (`/goreserve/detail-restaurant/[id]`)
3. Cliquer sur "Réserver une table"
4. Remplir le formulaire de réservation :
   - **Date** : Sélectionner une date future
   - **Heure** : Sélectionner une heure (ex: 19:00)
   - **Nombre de personnes** : Entrer un nombre (ex: 4)
   - **Nom du client** : Remplir le nom
   - **Email** : Remplir l'email
   - **Téléphone** : Remplir le téléphone
5. Soumettre la réservation
6. Vérifier que la réservation est créée avec le statut "EN_ATTENTE"

### 2. Confirmer la réservation (Gérant)
1. Se connecter en tant que gérant du restaurant
2. Aller sur la page des réservations du gérant (`/gerant/reservations`)
3. Trouver la réservation de table en attente (statut "EN_ATTENTE")
4. Cliquer sur le bouton "Confirmer" de la réservation
5. Confirmer dans le SweetAlert

### 3. Vérifier la notification du client
1. Se connecter en tant que client
2. Aller sur la page des notifications du client
3. Vérifier qu'une nouvelle notification apparaît :
   - **Titre** : "Réservation de table confirmée ! ✅"
   - **Message** : "Votre réservation de table pour X personne(s) le [date] à [heure] a été confirmée par [nom du restaurant]. Vous recevrez bientôt une facture à payer."

## 🔍 Logs à surveiller

### Frontend (Console du navigateur)
```
=== ENVOI NOTIFICATION AU CLIENT (CONFIRMATION RÉSERVATION) ===
Client: [utilisateurTrackingId]
Réservation: [trackingId de la réservation]
Établissement: [nom du restaurant]
Date: [date de réservation]
Heure: [heure de réservation]
Personnes: [nombre de personnes]
=============================================================
Notification de confirmation de réservation envoyée au client: [objet notification]
```

### Backend (Logs du serveur)
```
=== Données reçues ===
Titre : Réservation de table confirmée ! ✅
Message : Votre réservation de table pour X personne(s) le [date] à [heure] a été confirmée par [nom du restaurant]. Vous recevrez bientôt une facture à payer.
Lu : false
Date envoi : [timestamp ISO]
Utilisateur : [utilisateurTrackingId]
=======================
```

## ✅ Critères de succès
- [ ] Le gérant peut confirmer une réservation de table
- [ ] Le SweetAlert du gérant indique que le client a été notifié
- [ ] **Une notification est envoyée au client** qui a fait la réservation
- [ ] Le client voit la notification dans sa liste de notifications
- [ ] La réservation passe au statut "CONFIRMEE"
- [ ] Les logs montrent l'envoi correct de la notification

## 🚨 Gestion d'erreurs
- Si l'envoi de la notification échoue : log d'erreur mais pas de blocage de l'interface
- La confirmation de réservation est mise à jour même si la notification échoue
- Le SweetAlert du gérant s'affiche toujours avec succès
- Si `utilisateurTrackingId` est manquant : la notification ne sera pas envoyée

## 📝 Notes importantes
- **Frontend uniquement** : Cette implémentation est côté frontend seulement
- **Déclencheur spécifique** : La notification est envoyée lors de la confirmation de réservation
- **Message informatif** : La notification contient tous les détails de la réservation confirmée
- **Non-bloquant** : Les erreurs de notification n'empêchent pas la confirmation

## 🔄 Flux complet
1. **Client** fait une réservation de table → Statut "EN_ATTENTE"
2. **Gérant** voit la réservation en attente dans sa liste
3. **Gérant** clique sur "Confirmer" la réservation
4. **Gérant** confirme dans le SweetAlert
5. **Système** met à jour le statut à "CONFIRMEE"
6. **Système** envoie une notification au client
7. **Gérant** voit le message de confirmation avec indication de notification
8. **Client** reçoit la notification de confirmation

## 🧪 Scénarios de test
- ✅ Confirmation normale → Notification envoyée au client
- ✅ Erreur notification → Réservation confirmée quand même
- ✅ UtilisateurTrackingId manquant → Pas de notification, réservation confirmée
- ✅ Erreur confirmation → Pas de notification (pas de confirmation)
- ✅ Interface gérant → Message indique que le client a été notifié

## 📊 Détails de la notification

| Champ | Valeur | Description |
|-------|--------|-------------|
| **Titre** | "Réservation de table confirmée ! ✅" | Titre de la notification |
| **Message** | "Votre réservation de table pour X personne(s) le [date] à [heure] a été confirmée par [restaurant]. Vous recevrez bientôt une facture à payer." | Détails de la confirmation |
| **Destinataire** | `reservation.utilisateurTrackingId` | ID du client qui a fait la réservation |
| **Émoji** | ✅ | Émoji pour identifier le type de notification |

## ⚠️ Prérequis
- La réservation doit avoir un `utilisateurTrackingId` valide
- Le gérant doit être connecté
- Le service `NotificationService` doit être fonctionnel
- Le service `ReservationTableService` doit être fonctionnel

## 🔧 Configuration requise
- **Imports ajoutés** : `NotificationService`, `NotificationRequest`
- **Service injecté** : `NotificationService` dans le constructeur
- **Méthode ajoutée** : `envoyerNotificationClientReservation()`
- **Modification** : `confirmReservationTable()` pour appeler la notification

## 📈 Améliorations possibles
- Ajouter une validation côté serveur pour les confirmations
- Implémenter des notifications en temps réel (WebSocket)
- Permettre au client de répondre à la confirmation
- Ajouter des notifications de rappel avant la date de réservation
- Intégrer avec le système de facturation automatique

## 🔄 Cycle de vie des réservations

| Étape | Statut | Notification | Destinataire |
|-------|--------|--------------|--------------|
| **Création** | EN_ATTENTE | "Nouvelle réservation de table 🍽️" | Gérant |
| **Confirmation** | CONFIRMEE | "Réservation de table confirmée ! ✅" | Client |
| **Paiement** | VALIDEE | (À implémenter) | Client/Gérant |
| **Annulation** | ANNULEE | (À implémenter) | Client |

## 🎯 Points d'attention
- **Ciblage précis** : La notification va au bon client (utilisateurTrackingId)
- **Message clair** : Le client comprend que sa réservation est confirmée
- **Prochaines étapes** : Le message indique qu'une facture va arriver
- **Feedback gérant** : Le gérant sait que le client a été notifié
