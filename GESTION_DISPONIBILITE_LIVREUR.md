# Gestion de la Disponibilité des Livreurs

## Vue d'ensemble

Le système gère automatiquement la disponibilité des livreurs tout au long du cycle de vie des livraisons.

## Flux de Gestion de la Disponibilité

### 1️⃣ Attribution par le Gérant

**Interface Gérant** (`goreserve-frontend/src/app/gerant/commandes/`)

Lorsque le gérant attribue un livreur à une commande :

```
Statut Commande: EN_PREPARATION → EXPEDIEE
État Livreur: La disponibilité reste inchangée à ce stade
```

**Fonctionnalités :**
- ✅ Affichage de TOUS les livreurs (disponibles ET occupés)
- ✅ Tri automatique : livreurs disponibles en premier
- ✅ Indication visuelle de disponibilité :
  - `✓ Disponible` pour les livreurs libres
  - `⚠️ Occupé` pour les livreurs en mission
- ✅ Message d'information si tous les livreurs sont occupés
- ✅ Rafraîchissement automatique de la liste après attribution

**Code clé :**
```typescript
chargerLivreurs(): void {
  // Charge tous les livreurs et les trie par disponibilité
  this.livreurs = livreurs.sort((a, b) => {
    if (a.disponibilite && !b.disponibilite) return -1;
    if (!a.disponibilite && b.disponibilite) return 1;
    return 0;
  });
}
```

### 2️⃣ Acceptation de la Mission par le Livreur

**Interface Livreur** (`goreserve-frontend/src/app/livreur/commandes/`)

Lorsqu'un livreur accepte une mission :

```
Statut Commande: EXPEDIEE → EN_LIVRAISON
État Livreur: disponibilite = false (indisponible)
```

**Raison :** Le livreur est maintenant en mission et ne peut pas accepter de nouvelles livraisons.

**Code clé :**
```typescript
accepterMission(commande: CommandeResponse): void {
  // Met à jour la commande
  statut: 'EN_LIVRAISON'
  
  // Met le livreur comme indisponible
  this.mettreAJourDisponibilite(false);
}
```

### 3️⃣ Confirmation de Livraison

Lorsqu'un livreur confirme avoir livré une commande :

```
Statut Commande: EN_LIVRAISON → LIVREE
État Livreur: Vérification intelligente
```

**Logique de vérification :**

1. Le système vérifie s'il reste des missions en cours (statut EXPEDIEE ou EN_LIVRAISON)
2. **Si aucune mission en cours** :
   - `disponibilite = true` (redevient disponible)
   - Message : "✓ Vous êtes de nouveau disponible pour de nouvelles missions"
3. **Si d'autres missions en cours** :
   - `disponibilite = false` (reste indisponible)
   - Le livreur peut continuer ses autres missions

**Code clé :**
```typescript
confirmerLivraison(commande: CommandeResponse): void {
  // Met à jour la commande
  statut: 'LIVREE'
  
  // Vérifie s'il reste des missions en cours
  const missionsEnCours = this.commandes.filter(c => 
    c.trackingId !== commande.trackingId && 
    (c.statut === 'EN_LIVRAISON' || c.statut === 'EXPEDIEE')
  ).length;

  // Si plus de missions, redevenir disponible
  if (missionsEnCours === 0) {
    this.mettreAJourDisponibilite(true);
  }
}
```

### 4️⃣ Refus de Mission

Lorsqu'un livreur refuse une mission :

```
Statut Commande: EXPEDIEE → EN_PREPARATION
État Livreur: disponibilite reste inchangée
Livreur assigné: Retiré de la commande
```

**Résultat :** La commande retourne au gérant qui devra réassigner un autre livreur.

## Méthode de Mise à Jour de la Disponibilité

```typescript
mettreAJourDisponibilite(disponibilite: boolean): void {
  if (!this.livreurInfo) return;

  const livreurRequest = {
    trackingId: this.livreurInfo.trackingId,
    moyenTransport: this.livreurInfo.moyenTransport,
    matriculeVehicule: this.livreurInfo.matriculeVehicule,
    disponibilite: disponibilite,
    utilisateurTrackingId: this.currentUser?.trackingId || ''
  };

  this.livreurService.updateLivreur(this.livreurInfo.trackingId, livreurRequest)
    .subscribe({
      next: (response) => {
        this.livreurInfo = response;
        console.log(`Disponibilité mise à jour: ${disponibilite ? 'Disponible' : 'Indisponible'}`);
      }
    });
}
```

## Avantages du Système

### Pour le Gérant
✅ **Visibilité complète** : Voir tous les livreurs et leur état
✅ **Décision éclairée** : Savoir qui est disponible immédiatement
✅ **Flexibilité** : Pouvoir attribuer à un livreur occupé qui acceptera plus tard
✅ **Mise à jour en temps réel** : Liste rafraîchie automatiquement

### Pour le Livreur
✅ **Gestion automatique** : Pas besoin de changer manuellement son statut
✅ **Multi-missions** : Peut gérer plusieurs missions en attente
✅ **Retour automatique** : Redevient disponible après la dernière livraison
✅ **Transparence** : Sait quand il est marqué comme disponible

### Pour le Système
✅ **Cohérence** : Synchronisation automatique entre commandes et disponibilité
✅ **Optimisation** : Priorisation des livreurs disponibles
✅ **Traçabilité** : Logs de tous les changements de disponibilité

## Scénarios d'Utilisation

### Scénario 1 : Livreur disponible avec une mission
```
1. Gérant attribue livreur → Statut: EXPEDIEE
2. Livreur accepte → Statut: EN_LIVRAISON, disponibilite = false
3. Livreur livre → Statut: LIVREE, disponibilite = true
```

### Scénario 2 : Livreur avec plusieurs missions
```
1. Gérant attribue Mission A → Statut: EXPEDIEE
2. Livreur accepte Mission A → EN_LIVRAISON, disponibilite = false
3. Gérant attribue Mission B (livreur occupé) → Statut: EXPEDIEE
4. Livreur livre Mission A → LIVREE, disponibilite = false (Mission B en attente)
5. Livreur accepte Mission B → EN_LIVRAISON, disponibilite = false
6. Livreur livre Mission B → LIVREE, disponibilite = true
```

### Scénario 3 : Refus de mission
```
1. Gérant attribue livreur → Statut: EXPEDIEE
2. Livreur refuse → Statut: EN_PREPARATION, livreur retiré
3. Gérant attribue un autre livreur → Recommence le cycle
```

## Interface Utilisateur

### Gérant - Sélection de Livreur
```
Jean Dupont - Moto (✓ Disponible)
Marie Martin - Voiture (⚠️ Occupé)
Pierre Durand - Vélo (✓ Disponible)
```

### Livreur - Confirmation de Livraison
```
✅ Livraison confirmée !
✓ Vous êtes de nouveau disponible pour de nouvelles missions.
```

## Améliorations Futures Possibles

1. **Notifications Push** : Alerter le livreur des nouvelles missions
2. **Historique** : Tracer tous les changements de disponibilité
3. **Statistiques** : Temps moyen de disponibilité, missions par jour
4. **Gestion manuelle** : Permettre au livreur de se mettre en pause
5. **Zones de livraison** : Disponibilité par zone géographique
6. **Priorisation automatique** : Algorithme pour choisir le meilleur livreur

## Conclusion

Le système de gestion de la disponibilité est entièrement automatisé et intelligent. Il s'adapte au flux de travail naturel des livraisons et assure une cohérence entre les états des commandes et la disponibilité des livreurs, tout en offrant de la flexibilité pour gérer plusieurs missions.

