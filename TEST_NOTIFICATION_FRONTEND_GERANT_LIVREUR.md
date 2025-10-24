# Test de Notification Frontend - Gérant vers Livreur

## 🎯 Objectif
Tester que le livreur reçoit une notification côté frontend lorsque le gérant lui attribue une commande.

## 🔧 Implémentation
- **Fichier modifié** : `goreserve-frontend/src/app/gerant/commandes/commandes.ts`
- **Méthode** : `afficherSelectionLivreur()` + `envoyerNotificationLivreur()`
- **Déclencheur** : Quand le gérant attribue une commande à un livreur

## 📋 Étapes de Test

### 1. Créer une commande (Client)
1. Se connecter en tant que client
2. Ajouter des articles au panier
3. Passer une commande
4. Vérifier que la commande est créée avec le statut "EN_ATTENTE"

### 2. Changer le statut à EN_PREPARATION (Gérant)
1. Se connecter en tant que gérant
2. Aller sur la page des commandes du gérant (`/gerant/commandes`)
3. Trouver la commande du client
4. Changer le statut à "EN_PREPARATION"

### 3. Attribuer un livreur (Gérant)
1. Sur la même commande, cliquer sur le bouton "Attribuer un livreur"
2. Sélectionner un livreur dans la liste
3. Confirmer l'attribution

### 4. Vérifier la notification (Livreur)
1. Se connecter en tant que livreur
2. Aller sur la page des notifications
3. Vérifier qu'une nouvelle notification apparaît :
   - **Titre** : "Nouvelle livraison assignée 🚚"
   - **Message** : "Vous avez été assigné à la livraison de la commande #XXXX. Client: [Nom] [Prénom]. Adresse: [Adresse]"

## 🔍 Logs à surveiller

### Frontend (Console du navigateur)
```
=== ENVOI NOTIFICATION AU LIVREUR ===
Livreur : [Prénom] [Nom]
Commande : [trackingId complet]
Client : [Prénom] [Nom]
Adresse : [Adresse de livraison]
=====================================
Notification envoyée au livreur: [objet notification]
```

### Backend (Logs du serveur)
```
=== Données reçues ===
Titre : Nouvelle livraison assignée 🚚
Message : Vous avez été assigné à la livraison de la commande #[8 premiers caractères]...
Lu : false
Date envoi : [timestamp ISO]
Utilisateur : [trackingId du livreur]
=======================
```

## ✅ Critères de succès
- [ ] Le gérant peut attribuer un livreur à une commande
- [ ] Le SweetAlert du gérant indique qu'une notification a été envoyée au livreur
- [ ] La notification est créée en base de données
- [ ] La notification est envoyée via WebSocket
- [ ] Le livreur voit la notification dans son interface
- [ ] Les logs montrent l'envoi correct de la notification

## 🚨 Gestion d'erreurs
- Si l'envoi de notification échoue : log d'erreur mais pas de blocage de l'interface
- L'attribution du livreur est mise à jour même si la notification échoue
- Le SweetAlert du gérant s'affiche toujours avec succès

## 📝 Notes importantes
- **Frontend uniquement** : Cette implémentation est côté frontend seulement
- **Déclencheur spécifique** : La notification n'est envoyée que lors de l'attribution d'un livreur
- **Message détaillé** : Le message inclut les informations de la commande, du client et de l'adresse
- **Non-bloquant** : Les erreurs de notification n'empêchent pas l'attribution du livreur

## 🔄 Flux complet
1. **Client** passe une commande → Statut "EN_ATTENTE"
2. **Gérant** change le statut → "EN_PREPARATION"
3. **Gérant** attribue un livreur → Notification envoyée au livreur
4. **Livreur** reçoit la notification en temps réel
5. **Livreur** voit qu'il a une nouvelle livraison assignée

## 🧪 Scénarios de test
- ✅ Attribuer un livreur disponible → Notification envoyée
- ✅ Attribuer un livreur occupé → Notification envoyée (avec avertissement)
- ✅ Aucun livreur disponible → Pas de notification (pas d'attribution)
- ✅ Erreur lors de l'attribution → Pas de notification

## ✅ Implémentation complète
- **UtilisateurTrackingId disponible** : `LivreurResponse` contient `utilisateurTrackingId`
- **Solution optimale** : Utilise `livreur.utilisateurTrackingId` pour envoyer la notification à l'utilisateur associé au livreur
- **Cohérence** : Même approche que pour les notifications client et gérant
