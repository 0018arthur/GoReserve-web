# Test de Notification Frontend - Livreur vers Gérant

## 🎯 Objectif
Tester que le gérant reçoit une notification côté frontend lorsque le livreur accepte ou refuse une commande.

## 🔧 Implémentation
- **Fichier modifié** : `goreserve-frontend/src/app/livreur/commandes/commandes.ts`
- **Méthodes** : `accepterMission()` + `refuserMission()` + `envoyerNotificationGerant()`
- **Déclencheur** : Quand le livreur accepte ou refuse une commande

## 📋 Étapes de Test

### 1. Créer une commande (Client)
1. Se connecter en tant que client
2. Ajouter des articles au panier
3. Passer une commande
4. Vérifier que la commande est créée avec le statut "EN_ATTENTE"

### 2. Changer le statut et attribuer un livreur (Gérant)
1. Se connecter en tant que gérant
2. Aller sur la page des commandes du gérant (`/gerant/commandes`)
3. Changer le statut à "EN_PREPARATION"
4. Attribuer un livreur à la commande

### 3. Accepter la mission (Livreur)
1. Se connecter en tant que livreur
2. Aller sur la page des commandes du livreur (`/livreur/commandes`)
3. Trouver la commande en attente d'acceptation
4. Cliquer sur "Accepter la mission"
5. Confirmer l'acceptation

### 4. Vérifier la notification d'acceptation (Gérant)
1. Revenir sur le compte gérant
2. Aller sur la page des notifications
3. Vérifier qu'une nouvelle notification apparaît :
   - **Titre** : "Mission acceptée par le livreur ✅"
   - **Message** : "Le livreur [Nom] [Prénom] a accepté la livraison de la commande #XXXX."

### 5. Tester le refus (Livreur)
1. Revenir sur le compte livreur
2. Si une autre commande est disponible, cliquer sur "Refuser la mission"
3. Saisir une raison de refus (optionnel)
4. Confirmer le refus

### 6. Vérifier la notification de refus (Gérant)
1. Revenir sur le compte gérant
2. Aller sur la page des notifications
3. Vérifier qu'une nouvelle notification apparaît :
   - **Titre** : "Mission refusée par le livreur ❌"
   - **Message** : "Le livreur [Nom] [Prénom] a refusé la livraison de la commande #XXXX. Raison: [raison si fournie]"

## 🔍 Logs à surveiller

### Frontend (Console du navigateur)
```
=== ENVOI NOTIFICATION AU GÉRANT ===
Gérant: [gerantTrackingId]
Titre: Mission acceptée par le livreur ✅
Message: Le livreur [Prénom] [Nom] a accepté la livraison de la commande #[8 premiers caractères].
=====================================
Notification envoyée au gérant: [objet notification]
```

### Backend (Logs du serveur)
```
=== Données reçues ===
Titre : Mission acceptée par le livreur ✅
Message : Le livreur [Prénom] [Nom] a accepté la livraison de la commande #[8 premiers caractères].
Lu : false
Date envoi : [timestamp ISO]
Utilisateur : [gerantTrackingId]
=======================
```

## ✅ Critères de succès
- [ ] Le livreur peut accepter une mission
- [ ] Le livreur peut refuser une mission avec une raison
- [ ] Le SweetAlert du livreur indique que le gérant a été notifié
- [ ] La notification est créée en base de données
- [ ] La notification est envoyée via WebSocket
- [ ] Le gérant voit la notification dans son interface
- [ ] Les logs montrent l'envoi correct de la notification

## 🚨 Gestion d'erreurs
- Si l'envoi de notification échoue : log d'erreur mais pas de blocage de l'interface
- L'acceptation/refus de la mission est mise à jour même si la notification échoue
- Le SweetAlert du livreur s'affiche toujours avec succès

## 📝 Notes importantes
- **Frontend uniquement** : Cette implémentation est côté frontend seulement
- **Déclencheur spécifique** : La notification est envoyée lors de l'acceptation ET du refus
- **Message personnalisé** : Le message inclut le nom du livreur et les 8 premiers caractères du trackingId
- **Raison de refus** : Si fournie, elle est incluse dans le message de notification
- **Non-bloquant** : Les erreurs de notification n'empêchent pas l'acceptation/refus

## 🔄 Flux complet
1. **Client** passe une commande → Statut "EN_ATTENTE"
2. **Gérant** change le statut → "EN_PREPARATION"
3. **Gérant** attribue un livreur → Notification envoyée au livreur
4. **Livreur** accepte/refuse → Notification envoyée au gérant
5. **Gérant** reçoit la notification en temps réel

## 🧪 Scénarios de test
- ✅ Accepter une mission → Notification d'acceptation envoyée
- ✅ Refuser une mission sans raison → Notification de refus envoyée
- ✅ Refuser une mission avec raison → Notification de refus avec raison envoyée
- ✅ Erreur lors de l'acceptation → Pas de notification (pas d'acceptation)
- ✅ Erreur lors du refus → Pas de notification (pas de refus)

## ⚠️ Limitation actuelle
- **GérantTrackingId** : Utilise le premier établissement trouvé comme approximation
- **Amélioration future** : Récupérer le vrai gérant via l'établissement de la commande
- **Solution temporaire** : Fonctionne pour les tests mais peut ne pas cibler le bon gérant

## 🔧 Amélioration suggérée
Pour une solution plus robuste :
1. Ajouter `etablissementTrackingId` dans `CommandeResponse`
2. Récupérer l'établissement spécifique de la commande
3. Utiliser le `gerantTrackingId` de cet établissement
4. Garantir que la notification va au bon gérant
