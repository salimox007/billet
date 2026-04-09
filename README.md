# 🎫 Event Ticketing Platform

Plateforme de billetterie avec NestJS, MongoDB Transactions et React.

## 🚀 Fonctionnalités

✅ **Backend NestJS**
- MongoDB avec Transactions Multi-Documents
- Authentification JWT
- Gestion des réservations sans conflit
- Verrouillage temporaire des sièges

✅ **Frontend React/Next.js**
- Interface premium avec Framer Motion
- Dark mode avec gradients
- Réservation en temps réel

## 📋 Prérequis

- Node.js 18+
- MongoDB 6+ (installé localement)

## 🔧 Installation

### 1. Démarrer MongoDB

```bash
# Démarrer MongoDB (doit être en mode replica set pour les transactions)
mongod --replSet rs0 --dbpath /data/db

# Dans un autre terminal, initialiser le replica set:
mongosh
> rs.initiate()
```

### 2. Backend

```bash
cd backend
npm install
npm run start:dev
```

Le serveur démarre sur `http://localhost:3001`

# 🎫 Plateforme de Billetterie - EVENTIX

Plateforme complète de billetterie avec Next.js, MongoDB et React.

## 🚀 Fonctionnalités

✅ **Connexion MongoDB**
- Base de données: `mongodb://localhost:27017`
- Collections: `evenement`, `utilisateur`, `reservations`, `places`
- Transactions MongoDB pour éviter les conflits de réservation

✅ **Frontend Next.js/React**
- Interface premium avec Framer Motion
- Dark mode avec gradients
- Réservation en temps réel
- TypeScript pour la sécurité des types

✅ **Backend Next.js API Routes**
- API routes intégrées pour les événements, réservations
- Authentification utilisateur
- Verrouillage temporaire des sièges (30 minutes)

## 📋 Prérequis

- Node.js 18+
- MongoDB 6+ (installé et démarré localement en mode replica set)

## 🔧 Installation et Configuration

### 1. Démarrer MongoDB (Replica Set requis pour les transactions)

```bash
# Terminal 1: Démarrer MongoDB
mongod --replSet rs0 --dbpath /data/db

# Terminal 2: Initialiser le replica set
mongosh
> rs.initiate()
> exit
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configurer les variables d'environnement

Le fichier `.env.local` contient:
```
MONGODB_URI=mongodb://localhost:27017
DATABASE_NAME=billeterie
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

### 4. Créer les données initiales (Optionnel)

```bash
npm run seed
```

### 5. Démarrer le serveur

```bash
npm run dev
```

L'application sera disponible sur `http://localhost:3000`

## 📁 Structure du Projet

```
billet/
├── app/
│   └── api/                    # Next.js API routes
│       ├── events/             # Endpoints pour les événements
│       ├── auth/               # Endpoints d'authentification
│       └── reservations/       # Endpoints pour les réservations
├── db/
│   ├── connection.ts           # Connexion MongoDB
│   └── database.service.ts     # Service de base de données
├── schemas/
│   ├── event.schema.ts         # Collection: evenement
│   ├── user.schema.ts          # Collection: utilisateur
│   ├── seat.schema.ts          # Collection: places
│   └── reservation.schema.ts   # Collection: reservations
├── index.tsx                   # Composant React principal
├── reservations.service.ts     # Service des réservations
├── package.json                # Dépendances
├── tsconfig.json              # Configuration TypeScript
└── .env.local                 # Variables d'environnement
```

## 🗄️ Collections MongoDB

### evenement
```json
{
  "_id": ObjectId,
  "name": "Concert XYZ",
  "description": "...",
  "date": Date,
  "time": "19:00",
  "venue": "Amphithéâtre",
  "city": "Casablanca",
  "price": 250,
  "totalSeats": 100,
  "availableSeats": 100,
  "imageUrl": "..."
}
```

### utilisateur
```json
{
  "_id": ObjectId,
  "email": "user@example.com",
  "password": "hashed_password",
  "firstName": "Ahmed",
  "lastName": "Hassan",
  "phone": "+212..."
}
```

### places
```json
{
  "_id": ObjectId,
  "eventId": ObjectId,
  "seatNumber": "A1",
  "row": "A",
  "column": 1,
  "price": 250,
  "status": "available|locked|reserved",
  "lockedBy": ObjectId,
  "lockExpiry": Date,
  "reservedBy": ObjectId
}
```

### reservations
```json
{
  "_id": ObjectId,
  "userId": ObjectId,
  "eventId": ObjectId,
  "seatIds": [ObjectId],
  "totalAmount": 500,
  "ticketNumber": "TKT-xxx-xxx",
  "status": "confirmed|cancelled|expired"
}
```

## 🔌 API Endpoints

### Événements
- `GET /api/events` - Lister tous les événements
- `GET /api/events/[eventId]/seats` - Obtenir les sièges disponibles

### Authentification
- `POST /api/auth/login` - Connexion utilisateur
  ```json
  {
    "email": "user@example.com",
    "password": "password"
  }
  ```

### Réservations
- `POST /api/reservations/lock` - Verrouiller des sièges
  ```json
  {
    "seatIds": ["seat1", "seat2"],
    "userId": "userId"
  }
  ```
- `POST /api/reservations` - Créer une réservation
  ```json
  {
    "userId": "userId",
    "eventId": "eventId",
    "seatIds": ["seat1", "seat2"]
  }
  ```

## ✅ Fixes TypeScript

- ✅ Types pour tous les paramètres de fonction
- ✅ Interfaces TypeScript pour les données
- ✅ Gestion des valeurs null/undefined
- ✅ Types d'événements React correctement typisés

## 🚀 Commandes Utiles

```bash
# Développement
npm run dev

# Build
npm run build

# Production
npm start

# Lint
npm run lint

# Audit de sécurité
npm audit
npm audit fix
```

## 🔐 Notes de Sécurité

⚠️ **En production:**
- Hasher les mots de passe avec bcrypt
- Utiliser HTTPS/TLS
- Ajouter des clés API
- Limiter les requêtes (rate limiting)
- Ajouter une authentification JWT
- Valider/nettoyer les entrées utilisateur

## 📞 Support

Pour les problèmes de connexion MongoDB:
- Vérifier que MongoDB est démarré: `mongosh`
- Vérifier le replica set: `rs.status()`
- Consulter les logs MongoDB
npm run dev
```

L'interface s'ouvre sur `http://localhost:3000`

## 🎯 Utilisation

1. **Créer un compte**
   - Cliquez sur "Login"
   - Inscrivez-vous avec email/password

2. **Réserver des places**
   - Parcourez les événements
   - Sélectionnez un événement
   - Choisissez vos sièges
   - Confirmez la réservation

3. **Transaction MongoDB garantie**
   - Les sièges sont verrouillés temporairement
   - La réservation utilise `startSession()` et `withTransaction()`
   - Aucun conflit possible même avec 1000+ utilisateurs simultanés

## 🏗️ Architecture

```
┌─────────────────┐
│  React Frontend │
│   (Next.js)     │
└────────┬────────┘
         │ HTTP/REST
┌────────▼────────┐
│  NestJS Backend │
│                 │
│  - Auth Module  │
│  - Events       │
│  - Reservations │
└────────┬────────┘
         │ Mongoose
┌────────▼────────┐
│    MongoDB      │
│  (Transactions) │
└─────────────────┘
```

## 🗄️ Structure de Données

### Collections MongoDB

**users**
```json
{
  "email": "user@example.com",
  "password": "hashed",
  "firstName": "John",
  "lastName": "Doe",
  "role": "USER"
}
```

**events**
```json
{
  "name": "Concert Name",
  "date": "2026-07-15",
  "venue": "Arena",
  "city": "Agadir",
  "totalCapacity": 300,
  "availableSeats": 300,
  "price": 599
}
```

**seats**
```json
{
  "eventId": "ObjectId",
  "zone": "VIP",
  "seatNumber": "VIP-1",
  "price": 1198,
  "status": "available",
  "lockedBy": null,
  "reservedBy": null
}
```

**reservations**
```json
{
  "userId": "ObjectId",
  "eventId": "ObjectId",
  "seatIds": ["ObjectId"],
  "totalAmount": 1198,
  "ticketNumber": "TKT-123",
  "status": "confirmed"
}
```

## 🔐 Transaction MongoDB

```typescript
// Dans reservations.service.ts
const session = await this.connection.startSession();

await session.withTransaction(async () => {
  // 1. Vérifier les sièges
  // 2. Mettre à jour les sièges
  // 3. Créer la réservation
  // 4. Décrémenter la capacité
  
  // ✅ Tout réussit ou tout échoue (ACID)
});

await session.endSession();
```

## 🧪 Tests

### Test manuel de concurrence

Dans 2 navigateurs différents:
1. Ouvrir le même événement
2. Sélectionner les mêmes sièges
3. Réserver en même temps
4. ✅ Un seul réussit, l'autre reçoit une erreur

### Données de seed

Au démarrage, 3 événements sont créés automatiquement avec 300 sièges chacun.

## 📦 API Endpoints

### Auth
```
POST /api/auth/register
POST /api/auth/login
```

### Events
```
GET  /api/events
GET  /api/events/:id
GET  /api/events/:id/seats
```

### Reservations
```
POST /api/reservations/lock
POST /api/reservations
GET  /api/reservations/my
```

## 🎨 Stack Technique

- **Backend**: NestJS 10, Mongoose 8
- **Base de données**: MongoDB 6+ (avec Replica Set)
- **Frontend**: Next.js 14, React 18
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Auth**: JWT

## ⚡ Caractéristiques Techniques

1. **Transactions ACID**
   - `startSession()` + `withTransaction()`
   - Rollback automatique en cas d'erreur
   - Garantie zéro conflit

2. **Verrouillage optimiste**
   - Sièges verrouillés temporairement (30s)
   - Évite les doubles réservations

3. **Index MongoDB optimisés**
   - `eventId + status` pour recherche rapide
   - `eventId + zone + seatNumber` unique

## 🐛 Troubleshooting

**MongoDB Replica Set**

Si erreur "MongoServerError: Transaction numbers":
```bash
mongod --replSet rs0 --dbpath /data/db
mongosh
> rs.initiate()
```

**Port déjà utilisé**

Backend (3001):
```bash
lsof -ti:3001 | xargs kill -9
```

Frontend (3000):
```bash
lsof -ti:3000 | xargs kill -9
```

## 💼 Pour le CV

> Plateforme de billetterie événementielle - NestJS, MongoDB Transactions, React. Gestion de réservations concurrentes avec transactions ACID garantissant zéro conflit. Interface premium animée.

---

**Fait avec ❤️ - Système de billetterie professionnel**
