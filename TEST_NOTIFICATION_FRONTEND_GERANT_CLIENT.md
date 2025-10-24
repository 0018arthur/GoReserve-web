# Test de Notification Frontend - Gérant vers Client

## 🎯 Objectif
Tester que le client reçoit une notification côté frontend lorsque le gérant change le statut de sa commande à "EN_PREPARATION".

## 🔧 Implémentation
- **Fichier modifié** : `goreserve-frontend/src/app/gerant/commandes/commandes.ts`
- **Méthode** : `changerStatut()` + `envoyerNotificationClient()`
- **Déclencheur** : Quand le gérant change le statut à "EN_PREPARATION"

## 📋 Étapes de Test

### 1. Créer une commande (Client)
1. Se connecter en tant que client
2. Ajouter des articles au panier
3. Passer une commande
4. Vérifier que la commande est créée avec le statut "EN_ATTENTE"

### 2. Changer le statut (Gérant)
1. Se connecter en tant que gérant
2. Aller sur la page des commandes du gérant (`/gerant/commandes`)
3. Trouver la commande du client
4. Cliquer sur le bouton pour changer le statut à "EN_PREPARATION"
5. Confirmer le changement

### 3. Vérifier la notification (Client)
1. Revenir sur le compte client
2. Aller sur la page des notifications
3. Vérifier qu'une nouvelle notification apparaît :
   - **Titre** : "Commande en préparation 🍳"
   - **Message** : "Votre commande #XXXX est maintenant en cours de préparation. Elle sera prête dans 15-30 minutes."

## 🔍 Logs à surveiller

### Frontend (Console du navigateur)
```
=== ENVOI NOTIFICATION AU CLIENT ===
Client : [Prénom] [Nom]
Commande : [trackingId complet]
Statut : EN_PREPARATION
=====================================
Notification envoyée au client: [objet notification]
```

### Backend (Logs du serveur)
```
=== Données reçues ===
Titre : Commande en préparation 🍳
Message : Votre commande #[8 premiers caractères] est maintenant en cours de préparation...
Lu : false
Date envoi : [timestamp ISO]
Utilisateur : [UUID du client]
=======================
```

## ✅ Critères de succès
- [ ] Le gérant peut changer le statut à "EN_PREPARATION"
- [ ] Le SweetAlert du gérant indique qu'une notification a été envoyée
- [ ] La notification est créée en base de données
- [ ] La notification est envoyée via WebSocket
- [ ] Le client voit la notification dans son interface
- [ ] Les logs montrent l'envoi correct de la notification

## 🚨 Gestion d'erreurs
- Si l'envoi de notification échoue : log d'erreur mais pas de blocage de l'interface
- La commande est mise à jour même si la notification échoue
- Le SweetAlert du gérant s'affiche toujours avec succès

## 📝 Notes importantes
- **Frontend uniquement** : Cette implémentation est côté frontend seulement
- **Déclencheur spécifique** : La notification n'est envoyée que lors du passage à "EN_PREPARATION"
- **Message personnalisé** : Le message inclut les 8 premiers caractères du trackingId
- **Non-bloquant** : Les erreurs de notification n'empêchent pas la mise à jour du statut

## 🔄 Flux complet
1. **Client** passe une commande → Statut "EN_ATTENTE"
2. **Gérant** change le statut → "EN_PREPARATION"
3. **Frontend** envoie automatiquement une notification au client
4. **Client** reçoit la notification en temps réel
5. **Client** voit que sa commande est en préparation

## 🧪 Scénarios de test
- ✅ Changer de "EN_ATTENTE" à "EN_PREPARATION" → Notification envoyée
- ✅ Changer de "EN_ATTENTE" à "EXPEDIEE" → Pas de notification
- ✅ Changer de "EN_ATTENTE" à "LIVREE" → Pas de notification
- ✅ Changer de "EN_ATTENTE" à "ANNULEE" → Pas de notification
