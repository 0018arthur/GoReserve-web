# 🚚 Implémentation des Frais de Livraison basés sur la Distance

## 📋 Vue d'ensemble

Implémentation d'un système de calcul des frais de livraison basé sur la distance réelle entre le restaurant et l'adresse de livraison du client.

## ✅ Fonctionnalités implémentées

### 1. **Modification du Service Panier**
- ✅ Suppression du calcul automatique des frais (anciennement 3% du total)
- ✅ Frais de livraison initialisés à 0 par défaut
- ✅ Nouvelle méthode `setFraisLivraison(frais)` pour mettre à jour les frais après calcul
- ✅ Les frais sont calculés uniquement après que le client ait saisi son adresse

### 2. **Extension du Modèle PanierItem**
Ajout des informations du restaurant pour chaque article :
```typescript
interface PanierItem {
  ...
  etablissementTrackingId?: string;
  etablissementNom?: string;
  etablissementAdresse?: string;  // Nécessaire pour calculer la distance
}
```

**Source des données** : Les informations proviennent directement de `MenuResponse` :
- `menu.etablissementTrackingId` → `etablissementTrackingId`
- `menu.nomEtablissement` → `etablissementNom`
- `menu.localisationEtablissement` → `etablissementAdresse`

### 3. **Mise à jour de la Page Panier**
- ✅ Frais de livraison affichés comme "À calculer" avec icône calculatrice
- ✅ Message informatif : "Les frais seront calculés selon la distance"
- ✅ Total affiché comme "Total estimé" avec mention "+ livraison"

### 4. **Page de Commande** (`/goreserve/commander`)

#### Fonctionnalités :
- ✅ Affichage des informations du restaurant (nom et adresse)
- ✅ Formulaire de saisie d'adresse de livraison détaillée
- ✅ Bouton "Calculer les frais de livraison"
- ✅ **Calcul de distance automatique**
- ✅ **Calcul des frais : 100 FCFA par kilomètre**
- ✅ Affichage du résultat : distance + frais
- ✅ Sélection du mode de paiement (Espèces / Mobile Money)
- ✅ Champ commentaires optionnel
- ✅ Récapitulatif complet de la commande
- ✅ Validation et création de la commande

## 🎯 Calcul des Frais de Livraison

### Tarification :
```
Frais de livraison = Distance (km) × 100 FCFA
```

### Exemples :
- 2 km → 200 FCFA
- 5 km → 500 FCFA
- 10 km → 1000 FCFA

### Processus :
1. Client saisit son adresse complète de livraison
2. Clique sur "Calculer les frais de livraison"
3. Le système calcule la distance entre :
   - Adresse du restaurant (stockée dans `PanierItem`)
   - Adresse de livraison saisie par le client
4. Les frais sont calculés et affichés
5. Le total de la commande est mis à jour

## 📁 Structure des fichiers

```
goreserve-frontend/src/app/
├── client/
│   ├── panier/
│   │   ├── panier.html          # "À calculer" affiché
│   │   └── panier.ts             # Pas de calcul auto
│   ├── commander/               # NOUVEAU
│   │   ├── commander.ts         # Logique commande + calcul distance
│   │   ├── commander.html       # Formulaire + récapitulatif
│   │   ├── commander.css        # Styles
│   │   └── commander.spec.ts    # Tests
│   └── detail-restaurant/
│       └── detail-restaurant.ts # Ajout infos restaurant au panier
├── services/panier/
│   └── panier.service.ts        # Méthode setFraisLivraison()
└── models/
    └── panierItem.ts             # Ajout champs restaurant
```

## 🔄 Flux d'utilisation

### Avant (ancien système) :
1. Article ajouté → Frais calculés automatiquement (3%)
2. Pas de lien avec la distance
3. Pas d'adresse de livraison

### Après (nouveau système) :
1. **Articles ajoutés au panier** avec infos restaurant
2. **Page panier** : frais affichés "À calculer"
3. **Clic "Passer la commande"** → Page commander
4. **Saisie adresse de livraison**
5. **Clic "Calculer frais"** → Distance calculée → Frais = distance × 100 FCFA
6. **Total mis à jour** avec les frais réels
7. **Confirmation** → Commande créée

## 💻 Code clé

### Service Panier - Méthode de mise à jour des frais :
```typescript
setFraisLivraison(frais: number) {
  const totalArticle = this.panierTotalArticle.getValue();
  this.panierTotalLivraison.next(frais);
  this.commandeTotal.next(totalArticle + frais);
}
```

### Component Commander - Calcul des frais :
```typescript
calculerFraisLivraison(): void {
  // Récupère adresse restaurant
  const restaurantAdresse = this.panierItems[0]?.etablissementAdresse;
  
  // Récupère adresse livraison
  const adresseLivraison = this.commandeForm.get('adresseLivraison')?.value;
  
  // Calcul distance (actuellement simulé)
  this.distanceKm = calculerDistance(restaurantAdresse, adresseLivraison);
  
  // Calcul frais : 100 FCFA/km
  this.fraisLivraison = this.distanceKm * 100;
  
  // Met à jour le service
  this.panierService.setFraisLivraison(this.fraisLivraison);
}
```

## 🚀 Améliorations futures

### Intégration API de géolocalisation (recommandé) :
Actuellement, le calcul de distance est simulé. Pour une vraie implémentation :

1. **Google Maps Distance Matrix API** :
```typescript
import { google } from '@google/maps';

async calculerDistanceReelle(origine: string, destination: string): Promise<number> {
  const response = await google.maps.DistanceMatrix.getDistanceMatrix({
    origins: [origine],
    destinations: [destination],
    mode: 'driving'
  });
  
  return response.rows[0].elements[0].distance.value / 1000; // en km
}
```

2. **Autres alternatives** :
   - Mapbox Distance API
   - OpenStreetMap Nominatim
   - Here Maps API

### Tarification avancée :
```typescript
// Tarifs dégressifs
calculerFrais(distanceKm: number): number {
  if (distanceKm <= 3) return 200; // Forfait minimum
  if (distanceKm <= 10) return distanceKm * 100; // 100 FCFA/km
  return 1000 + ((distanceKm - 10) * 80); // 80 FCFA/km au-delà de 10km
}
```

## 📊 Modèles de données

### CommandeRequest :
```typescript
interface CommandeRequest {
  adresseLivraison: string;        // Adresse complète saisie
  modePaiement: string;            // ESPECES | MOBILE_MONEY
  statut?: string;                 // EN_ATTENTE par défaut
  prixTotal: number;               // Articles + frais livraison
  utilisateurTrackingId: string;
  panierTrackingId: string;
}
```

## 🎨 Interface utilisateur

### Page Panier :
- Frais : **"À calculer"** (bleu info avec icône calculatrice)
- Message : "Les frais seront calculés selon la distance"
- Total : "Total estimé: XXX FCFA + livraison"

### Page Commander :
- **Section 1** : Infos restaurant (alerte bleue)
- **Section 2** : Formulaire adresse (textarea)
- **Section 3** : Bouton "Calculer frais" (bleu primaire)
- **Section 4** : Résultat (alerte verte) : Distance + Frais
- **Section 5** : Mode paiement (cartes radios)
- **Section 6** : Récapitulatif sticky (carte à droite)

## 🧪 Tests

### Scénarios à tester :

1. **Ajout au panier** : Vérifier que les infos restaurant sont stockées
2. **Page panier** : Frais affichés "À calculer"
3. **Page commander** : 
   - Saisie adresse invalide → Message d'erreur
   - Calcul frais → Distance et frais affichés
   - Confirmation commande → Commande créée avec bon total
4. **Cas limites** :
   - Panier vide → Redirection
   - Utilisateur non connecté → Redirection login
   - Calcul sans adresse → Validation bloquée

## 📝 Notes techniques

- **Tarif fixe** : 100 FCFA/km (facilement configurable)
- **Simulation distance** : Génère aléatoirement 1-15 km (à remplacer par vraie API)
- **Validation** : Adresse minimum 10 caractères
- **Persistance** : Frais stockés dans le service jusqu'à confirmation
- **Modes de paiement** : Espèces (défaut) ou Mobile Money

---

**Date de création** : 17 octobre 2025  
**Version** : 2.0.0  
**Auteur** : Assistant IA

