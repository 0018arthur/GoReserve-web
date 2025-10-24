# 📊 Analyse API Backend - Panier & Commande

## 🏗️ Architecture Backend (Spring Boot)

### **Structure des Entités**

#### 1️⃣ **Panier** (Entity)
```java
@Entity
public class Panier {
    @Id
    @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long Id;
    
    private UUID trackingId;  // ✅ Généré automatiquement par le backend
    
    @OneToMany(mappedBy = "panier", cascade = CascadeType.ALL)
    private List<PanierItem> items;  // 📦 Liste des articles
    
    private double montantTotal;
    
    @ManyToOne
    @JoinColumn(name = "utilisateur_id")
    private Utilisateur utilisateur;
}
```

**Points clés :**
- ✅ `trackingId` généré par le backend (UUID.randomUUID())
- ✅ Relation `OneToMany` avec `PanierItem` (cascade ALL)
- ✅ Relation `ManyToOne` avec `Utilisateur`

---

#### 2️⃣ **PanierItem** (Entity)
```java
@Entity
public class PanierItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private UUID trackingId;  // ✅ Généré automatiquement
    private UUID trackingIdMenu;  // 🍽️ Référence au menu
    private String nom;
    private double prix;
    private int quantite;
    private String imageURL;
    
    @ManyToOne
    @JoinColumn(name = "panier_id")
    private Panier panier;  // 🔗 Référence au panier parent
}
```

**Points clés :**
- ✅ Chaque item a son propre `trackingId`
- ✅ `trackingIdMenu` référence le menu commandé
- ✅ Relation `ManyToOne` avec `Panier`

---

#### 3️⃣ **Commande** (Entity)
```java
@Entity
public class Commande {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private UUID trackingId;  // ✅ Généré automatiquement
    private LocalDateTime dateHeureCommande;
    private double prixTotal;
    private String modePaiement;
    private String adresseLivraison;
    
    @Enumerated(EnumType.STRING)
    private StatutCommande statut = StatutCommande.EN_ATTENTE;
    
    @OneToOne
    @JoinColumn(name="clientId")
    private Utilisateur client;
    
    @OneToOne
    @JoinColumn(name="pranierId")  // ⚠️ Note: typo "pranier" au lieu de "panier"
    private Panier panier;  // 🛒 Référence au panier
}
```

**Points clés :**
- ✅ `trackingId` généré par le backend
- ✅ Relation `OneToOne` avec `Panier`
- ✅ Relation `OneToOne` avec `Utilisateur`
- ✅ Statut par défaut : `EN_ATTENTE`

---

## 🔄 Processus d'Enregistrement

### **ÉTAPE 1 : Création du Panier**

#### 📥 **Request (PanierRequest)**
```java
public class PanierRequest {
    private List<PanierItem> items;  // 📦 Liste des articles
    private double montantTotal;
    private UUID utilisateurTrackingId;  // 🔑 ID de l'utilisateur
}
```

#### 📤 **Response (PanierResponse)**
```java
public class PanierResponse {
    private UUID trackingId;  // ✅ UUID généré par le backend
    private List<PanierItem> items;
    private double montantTotal;
    private String utilisateurEmail;
}
```

#### 🔧 **Logique Backend (PanierMapper.toEntity)**
```java
public Panier toEntity(PanierRequest pR) {
    Panier p = new Panier();
    p.setItems(pR.getItems());  // ✅ Items inclus directement
    p.setMontantTotal(pR.getMontantTotal());
    p.setUtilisateur(utilisateurRepository.findByTrackingId(pR.getUtilisateurTrackingId())
        .orElseThrow(() -> new RuntimeException("L'identifiant n'existe pas")));
    p.setTrackingId(UUID.randomUUID());  // 🎯 Génération du UUID
    return p;
}
```

**Points clés :**
1. ✅ Le frontend envoie la liste complète des `PanierItem`
2. ✅ Le backend génère automatiquement le `trackingId` du panier
3. ✅ Le backend associe l'utilisateur via son `trackingId`
4. ✅ La relation cascade `CascadeType.ALL` enregistre automatiquement les items

---

### **ÉTAPE 2 : Création de la Commande**

#### 📥 **Request (CommandeRequest)**
```java
public class CommandeRequest {
    private UUID utilisateurTrackingId;  // 🔑 ID de l'utilisateur
    private String adresseLivraison;
    private StatutCommande statut;
    private String modePaiement;
    private UUID panierTrackingId;  // 🛒 UUID du panier (récupéré de l'étape 1)
    private double prixTotal;
}
```

#### 📤 **Response (CommandeResponse)**
```java
public class CommandeResponse {
    private UUID trackingId;  // ✅ UUID de la commande généré
    private LocalDateTime dateHeureCommande;
    private String adresseLivraison;
    private StatutCommande statut;
    private String nomUtilisateur;
    private String prenomUtilisateur;
    private double prixTotal;
    private UUID panierTrackingId;  // 🛒 UUID du panier associé
}
```

#### 🔧 **Logique Backend (CommandeMapper.toEntity)**
```java
public Commande toEntity(CommandeRequest req) {
    Commande c = new Commande();
    c.setTrackingId(UUID.randomUUID());  // 🎯 Génération du UUID
    c.setDateHeureCommande(LocalDateTime.now());
    c.setStatut(req.getStatut());
    c.setAdresseLivraison(req.getAdresseLivraison());
    c.setModePaiement(req.getModePaiement());
    
    // Récupération de l'utilisateur
    if (req.getUtilisateurTrackingId() != null) {
        Utilisateur utilisateur = utilisateurRepository.findByTrackingId(req.getUtilisateurTrackingId())
            .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        c.setClient(utilisateur);
    }
    
    // Récupération du panier via son trackingId
    if (req.getPanierTrackingId() != null) {
        Panier panier = panierRepository.findByTrackingId(req.getPanierTrackingId())
            .orElseThrow(() -> new RuntimeException("Panier non trouvé"));
        c.setPanier(panier);
    }
    
    return c;
}
```

**Points clés :**
1. ✅ Le backend génère automatiquement le `trackingId` de la commande
2. ✅ Le backend récupère le panier via le `panierTrackingId` fourni
3. ✅ La date/heure de commande est générée automatiquement
4. ✅ Validation : utilisateur et panier doivent exister

---

## 🚀 Flux Complet d'Enregistrement

```
┌─────────────────────────────────────────────────────────────────┐
│                    FRONTEND (Angular)                           │
└─────────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│ ÉTAPE 1: Enregistrement du Panier                              │
│                                                                 │
│ PanierRequest = {                                              │
│   items: [PanierItem1, PanierItem2, ...],                     │
│   montantTotal: 5000,                                          │
│   utilisateurTrackingId: "uuid-user"                          │
│ }                                                              │
│                                                                │
│ POST /goreserve/v1/panier/                                    │
└─────────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND (Spring Boot)                        │
│                                                                 │
│ 1. PanierMapper.toEntity(PanierRequest)                       │
│    - Génère trackingId = UUID.randomUUID()                    │
│    - Associe l'utilisateur                                     │
│    - Associe les items (cascade ALL)                          │
│                                                                 │
│ 2. PanierRepository.save(panier)                              │
│    - Enregistre le panier                                      │
│    - Enregistre automatiquement les PanierItem               │
│                                                                 │
│ 3. PanierMapper.toResponse(panier)                            │
│    - Retourne PanierResponse avec trackingId généré           │
└─────────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                    FRONTEND (Angular)                           │
│                                                                 │
│ PanierResponse = {                                             │
│   trackingId: "uuid-panier-generated",  ← 🎯 Récupéré        │
│   items: [...],                                                │
│   montantTotal: 5000,                                          │
│   utilisateurEmail: "user@example.com"                        │
│ }                                                              │
└─────────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│ ÉTAPE 2: Création de la Commande                              │
│                                                                 │
│ CommandeRequest = {                                            │
│   utilisateurTrackingId: "uuid-user",                         │
│   adresseLivraison: "Cocody, Angré...",                       │
│   statut: "EN_ATTENTE",                                        │
│   modePaiement: "ESPECES",                                     │
│   panierTrackingId: "uuid-panier-generated",  ← 🎯 Utilisé   │
│   prixTotal: 5000                                              │
│ }                                                              │
│                                                                │
│ POST /goreserve/v1/commande/                                  │
└─────────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND (Spring Boot)                        │
│                                                                 │
│ 1. CommandeMapper.toEntity(CommandeRequest)                   │
│    - Génère trackingId = UUID.randomUUID()                    │
│    - Génère dateHeureCommande = LocalDateTime.now()           │
│    - Récupère l'utilisateur                                    │
│    - Récupère le panier via panierTrackingId                  │
│                                                                 │
│ 2. CommandeRepository.save(commande)                          │
│    - Enregistre la commande                                    │
│                                                                 │
│ 3. CommandeMapper.toResponse(commande)                        │
│    - Retourne CommandeResponse avec trackingId généré         │
└─────────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                    FRONTEND (Angular)                           │
│                                                                 │
│ CommandeResponse = {                                           │
│   trackingId: "uuid-commande-generated",  ← 🎯 Nouveau UUID  │
│   dateHeureCommande: "2025-10-17T10:30:00",                   │
│   adresseLivraison: "Cocody, Angré...",                       │
│   statut: "EN_ATTENTE",                                        │
│   nomUtilisateur: "Doe",                                       │
│   prenomUtilisateur: "John",                                   │
│   prixTotal: 5000,                                             │
│   panierTrackingId: "uuid-panier-generated"                   │
│ }                                                              │
│                                                                 │
│ ✅ SUCCÈS: Commande enregistrée !                             │
└─────────────────────────────────────────────────────────────────┘
```

---

## ⚠️ Points d'Attention Identifiés

### 1. **Problème avec CommandeMapper**
```java
// ❌ Le prixTotal n'est PAS mappé dans toEntity()
public Commande toEntity(CommandeRequest req) {
    Commande c = new Commande();
    // ... autres setters ...
    // ❌ MANQUANT: c.setPrixTotal(req.getPrixTotal());
    return c;
}
```

**Solution :** Ajouter le mapping du `prixTotal` dans le mapper.

---

### 2. **Typo dans Commande.java**
```java
@OneToOne
@JoinColumn(name="pranierId")  // ⚠️ "pranier" au lieu de "panier"
private Panier panier;
```

**Impact :** Nom de colonne incorrect dans la base de données.

---

### 3. **Structure PanierItem dans PanierRequest**
Le frontend envoie des `PanierItem` avec cette structure :
```typescript
{
  trackingIdProduit: string,  // ❌ Ne correspond pas à trackingIdMenu
  nom: string,
  prix: number,
  quantite: number,
  imageURL: string,
  etablissementTrackingId?: string,  // ❌ Pas dans l'entité backend
  etablissementNom?: string,          // ❌ Pas dans l'entité backend
  etablissementAdresse?: string       // ❌ Pas dans l'entité backend
}
```

**Problème :** Incompatibilité entre le modèle frontend et backend.

**Solution :** Mettre à jour le modèle frontend pour correspondre exactement au backend :
```typescript
{
  trackingIdMenu: string,  // ✅ Au lieu de trackingIdProduit
  nom: string,
  prix: number,
  quantite: number,
  imageURL: string
}
```

---

## ✅ Recommandations

### **Frontend (Angular)**

1. **Mettre à jour PanierItem.ts**
   ```typescript
   export interface PanierItem {
     trackingIdMenu: string;  // ✅ Renommer
     nom: string;
     prix: number;
     quantite: number;
     imageURL: string;
     // Supprimer les champs établissement (non utilisés par le backend)
   }
   ```

2. **Mettre à jour l'ajout au panier dans detail-restaurant.ts**
   ```typescript
   const panierItem: PanierItem = {
     trackingIdMenu: menu.trackingId,  // ✅ Utiliser trackingIdMenu
     nom: menu.nom,
     prix: menu.prix,
     quantite: 1,
     imageURL: menu.images && menu.images.length > 0 
       ? this.baseUrl + menu.images[0] 
       : '/assets/images/placeholder-menu.jpg'
   };
   ```

### **Backend (Spring Boot)**

1. **Corriger CommandeMapper**
   ```java
   public Commande toEntity(CommandeRequest req) {
       Commande c = new Commande();
       // ... autres setters ...
       c.setPrixTotal(req.getPrixTotal());  // ✅ Ajouter cette ligne
       return c;
   }
   ```

2. **Corriger le typo dans Commande.java**
   ```java
   @OneToOne
   @JoinColumn(name="panierId")  // ✅ Corriger
   private Panier panier;
   ```

---

## 📊 Résumé du Processus

| Étape | Action | Responsabilité | UUID Généré |
|-------|--------|----------------|-------------|
| 1 | Créer Panier | Backend | ✅ `panier.trackingId` |
| 2 | Enregistrer PanierItems | Backend (cascade) | ✅ `panierItem.trackingId` (chaque item) |
| 3 | Retourner PanierResponse | Backend | - |
| 4 | Récupérer panierTrackingId | Frontend | - |
| 5 | Créer Commande | Backend | ✅ `commande.trackingId` |
| 6 | Retourner CommandeResponse | Frontend | - |

---

## 🎯 Conclusion

Le processus d'enregistrement est correctement implémenté dans le backend avec :
- ✅ Génération automatique des UUIDs
- ✅ Relations JPA bien définies
- ✅ Cascade pour enregistrer automatiquement les items
- ⚠️ Quelques ajustements nécessaires pour la compatibilité frontend/backend

Le frontend Angular doit être ajusté pour correspondre exactement à la structure attendue par le backend, notamment en utilisant `trackingIdMenu` au lieu de `trackingIdProduit`.

