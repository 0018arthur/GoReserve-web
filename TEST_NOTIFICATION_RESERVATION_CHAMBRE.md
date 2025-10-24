# Test de Notification Frontend - Client vers Gérant (Réservation Chambre)

## 🎯 Objectif
Tester que le gérant reçoit une notification côté frontend lorsque le client effectue une réservation de chambre depuis la page de détail de l'hôtel.

## 🔧 Implémentation
- **Fichier modifié** : `goreserve-frontend/src/app/client/detail-hotel/detail-hotel.ts`
- **Méthodes** : `processReservation()` + `envoyerNotificationGerantReservation()`
- **Déclencheur** : Quand le client confirme une réservation de chambre

## 📋 Étapes de Test

### 1. Accéder à la page de détail d'un hôtel
1. Se connecter en tant que client
2. Aller sur la page de liste des hôtels (`/goreserve/liste-hotel`)
3. Cliquer sur un hôtel pour voir ses détails
4. Vérifier que la page de détail s'affiche correctement

### 2. Effectuer une réservation de chambre
1. Sur la page de détail de l'hôtel, chercher les chambres disponibles
2. Cliquer sur une chambre pour voir ses détails
3. Cliquer sur "Réserver" pour ouvrir le modal de réservation
4. Remplir le formulaire de réservation :
   - **Date d'arrivée** : Sélectionner une date future
   - **Date de départ** : Sélectionner une date après l'arrivée
   - **Heure d'arrivée** : Sélectionner une heure (ex: 14:00)
   - **Heure de départ** : Sélectionner une heure (ex: 12:00)
   - **Nombre d'adultes** : Entrer un nombre (ex: 2)
   - **Nombre d'enfants** : Entrer un nombre (ex: 1)
   - **Nom complet** : Remplir le nom
   - **Email** : Remplir l'email
   - **Téléphone** : Remplir le téléphone
   - **Services** : Optionnel, sélectionner des services
   - **Commentaires** : Optionnel
5. Cliquer sur "Confirmer la réservation"

### 3. Effectuer le paiement
1. Dans le modal de paiement, choisir un mode de paiement :
   - **Espèces** : Cliquer sur "Payer à l'arrivée"
   - **Carte bancaire** : Remplir les informations de carte
   - **Mobile Money** : Remplir les informations mobile money
2. Confirmer le paiement

### 4. Vérifier la notification du gérant
1. Se connecter en tant que gérant de l'hôtel
2. Aller sur la page des notifications du gérant
3. Vérifier qu'une nouvelle notification apparaît :
   - **Titre** : "Nouvelle réservation de chambre 🏨"
   - **Message** : "Nouvelle réservation de chambre [numéro] du [date arrivée] au [date départ]. Client: [Nom] ([téléphone]). [X] adulte(s), [Y] enfant(s)."

## 🔍 Logs à surveiller

### Frontend (Console du navigateur)
```
=== ENVOI NOTIFICATION AU GÉRANT (RÉSERVATION CHAMBRE) ===
Gérant: [gerantTrackingId]
Hôtel: [nom de l'hôtel]
Réservation: [trackingId de la réservation]
Chambre: [numéro de chambre]
Client: [nom du client]
Dates: [date arrivée] au [date départ]
Invités: [X] adulte(s), [Y] enfant(s)
========================================================
Notification de réservation de chambre envoyée au gérant: [objet notification]
```

### Backend (Logs du serveur)
```
=== Données reçues ===
Titre : Nouvelle réservation de chambre 🏨
Message : Nouvelle réservation de chambre [numéro] du [date arrivée] au [date départ]. Client: [Nom] ([téléphone]). [X] adulte(s), [Y] enfant(s).
Lu : false
Date envoi : [timestamp ISO]
Utilisateur : [gerantTrackingId]
=======================
```

## ✅ Critères de succès
- [ ] Le client peut effectuer une réservation de chambre
- [ ] Le modal de réservation s'affiche correctement
- [ ] Le formulaire est pré-rempli avec les informations du client
- [ ] La réservation est créée en base de données
- [ ] **Une notification est envoyée au gérant** de l'hôtel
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
- **Déclencheur spécifique** : La notification est envoyée lors de la confirmation de réservation
- **Message détaillé** : La notification contient tous les détails de la réservation
- **Non-bloquant** : Les erreurs de notification n'empêchent pas la création de réservation

## 🔄 Flux complet
1. **Client** accède à la page de détail de l'hôtel
2. **Client** clique sur une chambre et "Réserver"
3. **Client** remplit le formulaire de réservation
4. **Client** confirme la réservation
5. **Client** effectue le paiement
6. **Système** crée la réservation en base de données
7. **Système** envoie une notification au gérant de l'hôtel
8. **Client** voit le message de confirmation avec indication de notification
9. **Gérant** reçoit la notification de réservation

## 🧪 Scénarios de test
- ✅ Réservation normale → Notification envoyée au gérant
- ✅ Réservation avec services → Notification envoyée au gérant
- ✅ Erreur notification → Réservation créée quand même
- ✅ GerantTrackingId manquant → Log d'avertissement, réservation créée
- ✅ Formulaire invalide → Pas de réservation, pas de notification
- ✅ Erreur création réservation → Pas de notification

## 📊 Détails de la notification

| Champ | Valeur | Description |
|-------|--------|-------------|
| **Titre** | "Nouvelle réservation de chambre 🏨" | Titre de la notification |
| **Message** | "Nouvelle réservation de chambre [numéro] du [date arrivée] au [date départ]. Client: [Nom] ([téléphone]). [X] adulte(s), [Y] enfant(s)." | Détails de la réservation |
| **Destinataire** | `hotel.gerantTrackingId` | ID du gérant de l'hôtel |
| **Émoji** | 🏨 | Émoji pour identifier le type de notification |

## ⚠️ Prérequis
- L'hôtel doit avoir un `gerantTrackingId` valide
- Le client doit être connecté
- Le service `NotificationService` doit être fonctionnel
- Le service `ReservationChambreService` doit être fonctionnel

## 🔧 Configuration requise
- **Imports ajoutés** : `NotificationService`, `NotificationRequest`
- **Service injecté** : `NotificationService` dans le constructeur
- **Méthode ajoutée** : `envoyerNotificationGerantReservation()`
- **Modification** : `processReservation()` pour appeler la notification
- **Méthode ajoutée** : `formatDate()` pour formater les dates

## 📈 Améliorations possibles
- Ajouter une validation côté serveur pour les réservations
- Implémenter des notifications en temps réel (WebSocket)
- Ajouter des notifications de rappel avant la date d'arrivée
- Permettre au gérant de répondre directement à la réservation via notification
- Intégrer avec un système de gestion de chambres automatique

## 🔄 Cycle de vie des réservations d'hôtel

| Étape | Statut | Notification | Destinataire |
|-------|--------|--------------|--------------|
| **Création** | EN_ATTENTE | "Nouvelle réservation de chambre 🏨" | Gérant |
| **Confirmation** | CONFIRMEE | (À implémenter) | Client |
| **Annulation** | ANNULEE | (À implémenter) | Client |
| **Check-in** | EN_COURS | (À implémenter) | Client/Gérant |
| **Check-out** | TERMINEE | (À implémenter) | Client/Gérant |

## 🎯 Points d'attention
- **Ciblage précis** : La notification va au bon gérant (gerantTrackingId)
- **Message informatif** : Le gérant comprend qui a réservé et pour quand
- **Détails complets** : Numéro de chambre, dates, nombre d'invités inclus
- **Feedback client** : Le client sait que le gérant a été notifié
- **Robustesse** : Gestion d'erreurs sans blocage de la réservation

## 💡 Cas d'usage typiques
1. **Hôtel traditionnel** : Client réserve une chambre pour un séjour
2. **Résidence de vacances** : Réservation longue durée avec services
3. **Hôtel d'affaires** : Réservation rapide pour un voyage professionnel
4. **Hôtel de luxe** : Réservation avec services premium et équipements spéciaux

## 🔍 Différences avec les réservations de table
- **Durée** : Réservations de chambre sur plusieurs jours vs tables pour quelques heures
- **Services** : Possibilité d'ajouter des services supplémentaires pour les chambres
- **Paiement** : Options de paiement plus complexes (acompte, paiement à l'arrivée)
- **Gestion** : Besoin de gérer les dates d'arrivée/départ et les conflits de réservation
