# Test de Notification Frontend - Client vers Gérant (Réservation de Table)

## 🎯 Objectif
Tester que le gérant reçoit une notification côté frontend lorsque le client effectue une réservation de table depuis la page de détail du restaurant.

## 🔧 Implémentation
- **Fichier modifié** : `goreserve-frontend/src/app/client/detail-restaurant/detail-restaurant.ts`
- **Méthodes** : `submitTableReservation()` + `envoyerNotificationGerantReservation()`
- **Déclencheur** : Quand le client soumet une réservation de table

## 📋 Étapes de Test

### 1. Accéder à la page de détail d'un restaurant
1. Se connecter en tant que client
2. Aller sur la page de liste des restaurants (`/goreserve/liste-restaurant`)
3. Cliquer sur un restaurant pour voir ses détails
4. Vérifier que la page de détail s'affiche correctement

### 2. Effectuer une réservation de table
1. Sur la page de détail du restaurant, chercher le bouton "Réserver une table"
2. Cliquer sur "Réserver une table" pour ouvrir le modal de réservation
3. Remplir le formulaire de réservation :
   - **Date** : Sélectionner une date future
   - **Heure** : Sélectionner une heure (ex: 19:00)
   - **Nombre de personnes** : Entrer un nombre (ex: 4)
   - **Nom du client** : Le nom sera pré-rempli
   - **Email** : L'email sera pré-rempli
   - **Téléphone** : Le téléphone sera pré-rempli
   - **Commentaires** : Optionnel
4. Cliquer sur "Confirmer la réservation"

### 3. Vérifier la notification au gérant
1. Se connecter en tant que gérant du restaurant
2. Aller sur la page des notifications du gérant
3. Vérifier qu'une nouvelle notification apparaît :
   - **Titre** : "Nouvelle réservation de table 🍽️"
   - **Message** : "Nouvelle réservation de table pour X personne(s) le [date] à [heure]. Client: [Nom] ([téléphone])."

## 🔍 Logs à surveiller

### Frontend (Console du navigateur)
```
=== ENVOI NOTIFICATION AU GÉRANT (RÉSERVATION TABLE) ===
Gérant: [gerantTrackingId]
Établissement: [nom du restaurant]
Réservation: [trackingId de la réservation]
Client: [nom du client]
Date: [date de réservation]
Heure: [heure de réservation]
Personnes: [nombre de personnes]
======================================================
Notification de réservation de table envoyée au gérant: [objet notification]
```

### Backend (Logs du serveur)
```
=== Données reçues ===
Titre : Nouvelle réservation de table 🍽️
Message : Nouvelle réservation de table pour X personne(s) le [date] à [heure]. Client: [Nom] ([téléphone]).
Lu : false
Date envoi : [timestamp ISO]
Utilisateur : [gerantTrackingId]
=======================
```

## ✅ Critères de succès
- [ ] Le client peut effectuer une réservation de table
- [ ] Le modal de réservation s'affiche correctement
- [ ] Le formulaire est pré-rempli avec les informations du client
- [ ] La réservation est créée en base de données
- [ ] **Une notification est envoyée au gérant** du restaurant
- [ ] Le SweetAlert du client indique que le gérant a été notifié
- [ ] Le gérant voit la notification dans sa liste de notifications
- [ ] Les logs montrent l'envoi correct de la notification

## 🚨 Gestion d'erreurs
- Si l'envoi de la notification échoue : log d'erreur mais pas de blocage de l'interface
- La réservation est créée même si la notification échoue
- Le SweetAlert du client s'affiche toujours avec succès
- Si `gerantTrackingId` est manquant : log d'avertissement

## 📝 Notes importantes
- **Frontend uniquement** : Cette implémentation est côté frontend seulement
- **Déclencheur spécifique** : La notification est envoyée lors de la soumission de réservation de table
- **Message personnalisé** : La notification contient tous les détails de la réservation
- **Non-bloquant** : Les erreurs de notification n'empêchent pas la création de réservation

## 🔄 Flux complet
1. **Client** accède à la page de détail du restaurant
2. **Client** clique sur "Réserver une table"
3. **Client** remplit le formulaire de réservation
4. **Client** soumet la réservation
5. **Système** crée la réservation en base de données
6. **Système** envoie une notification au gérant du restaurant
7. **Client** voit le message de confirmation avec indication de notification
8. **Gérant** reçoit la notification dans sa liste

## 🧪 Scénarios de test
- ✅ Réservation normale → Notification envoyée au gérant
- ✅ Erreur notification → Réservation créée quand même
- ✅ GérantTrackingId manquant → Log d'avertissement, réservation créée
- ✅ Formulaire invalide → Pas de réservation, pas de notification
- ✅ Erreur création réservation → Pas de notification

## 📊 Détails de la notification

| Champ | Valeur | Description |
|-------|--------|-------------|
| **Titre** | "Nouvelle réservation de table 🍽️" | Titre de la notification |
| **Message** | "Nouvelle réservation de table pour X personne(s) le [date] à [heure]. Client: [Nom] ([téléphone])." | Détails de la réservation |
| **Destinataire** | `restaurant.gerantTrackingId` | ID du gérant du restaurant |
| **Émoji** | 🍽️ | Émoji pour identifier le type de notification |

## ⚠️ Prérequis
- Le restaurant doit avoir un `gerantTrackingId` valide
- Le client doit être connecté
- Le service `NotificationService` doit être fonctionnel
- Le service `ReservationTableService` doit être fonctionnel

## 🔧 Configuration requise
- **Imports ajoutés** : `NotificationService`, `NotificationRequest`
- **Service injecté** : `NotificationService` dans le constructeur
- **Méthode ajoutée** : `envoyerNotificationGerantReservation()`
- **Modification** : `submitTableReservation()` pour appeler la notification

## 📈 Améliorations possibles
- Ajouter une validation côté serveur pour les réservations
- Implémenter des notifications en temps réel (WebSocket)
- Ajouter des notifications de rappel avant la date de réservation
- Permettre au gérant de répondre directement à la réservation via notification
