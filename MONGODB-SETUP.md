# ✅ Configuration MongoDB - Guide d'Installation

## 🎯 Étapes pour démarrer le projet

### 1️⃣ Démarrer MongoDB (Replica Set requis)

```powershell
# Terminal 1: Démarrer MongoDB avec Replica Set
mongod --replSet rs0 --dbpath C:\data\db

# Terminal 2: Initialiser le replica set
mongosh
> rs.initiate()
> exit
```

### 2️⃣ Installer les dépendances

```powershell
cd c:\Users\A\Downloads\billet
npm install
```

### 3️⃣ Initialiser la base de données (optionnel)

```powershell
node scripts/seed.js
```

Cela créera:
- 3 événements d'exemple
- 3 utilisateurs de test
- 100+ places par événement

Comptes de test:
```
Email: ahmed@example.com
Mot de passe: password123

Email: fatima@example.com
Mot de passe: password123
```

### 4️⃣ Démarrer l'application

```powershell
npm run dev
```

L'application sera accessible sur: **http://localhost:3000**

---

## 📁 Structure de la Base de Données

### Collections MongoDB

#### 1. **evenement** (Événements)
```json
{
  "_id": ObjectId,
  "name": "Concert de Jazz Live",
  "description": "Une soirée musicale exceptionnelle",
  "date": ISODate("2026-02-15T19:00:00Z"),
  "time": "19:00",
  "venue": "Amphithéâtre Hassan II",
  "city": "Casablanca",
  "price": 250,
  "totalSeats": 100,
  "availableSeats": 100,
  "imageUrl": "..."
}
```

#### 2. **utilisateur** (Utilisateurs)
```json
{
  "_id": ObjectId,
  "email": "ahmed@example.com",
  "password": "password123",
  "firstName": "Ahmed",
  "lastName": "Hassan",
  "phone": "+212612345678",
  "createdAt": ISODate(...),
  "updatedAt": ISODate(...)
}
```

#### 3. **places** (Sièges)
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
  "lockExpiry": ISODate(...),
  "reservedBy": ObjectId
}
```

#### 4. **reservations** (Réservations)
```json
{
  "_id": ObjectId,
  "userId": ObjectId,
  "eventId": ObjectId,
  "seatIds": [ObjectId, ObjectId],
  "totalAmount": 500,
  "ticketNumber": "TKT-1709245601234-abcdef123",
  "status": "confirmed|cancelled|expired",
  "createdAt": ISODate(...),
  "updatedAt": ISODate(...)
}
```

---

## 🔌 API Endpoints

### Événements
```
GET /api/events
→ Récupère la liste de tous les événements

GET /api/events/[eventId]/seats
→ Récupère les places disponibles d'un événement
```

### Authentification
```
POST /api/auth/login
Body: {
  "email": "ahmed@example.com",
  "password": "password123"
}
→ Retourne les données de l'utilisateur
```

### Réservations
```
POST /api/reservations/lock
Body: {
  "seatIds": ["id1", "id2"],
  "userId": "userId"
}
→ Verrouille les places pendant 30 minutes

POST /api/reservations
Body: {
  "userId": "userId",
  "eventId": "eventId",
  "seatIds": ["id1", "id2"]
}
→ Crée une réservation confirmée
```

---

## 🔧 Dossiers Créés

```
billet/
├── app/
│   └── api/                      # Routes API Next.js
│       ├── events/               # Gestion des événements
│       ├── auth/                 # Authentification
│       └── reservations/         # Réservations
├── db/
│   ├── connection.ts             # Connexion MongoDB
│   └── database.service.ts       # Service DB
├── schemas/
│   ├── event.schema.ts           # Schéma: evenement
│   ├── user.schema.ts            # Schéma: utilisateur
│   ├── seat.schema.ts            # Schéma: places
│   └── reservation.schema.ts     # Schéma: reservations
├── scripts/
│   └── seed.js                   # Script d'initialisation
├── .env.local                    # Variables d'environnement
├── index.tsx                     # Interface React
├── reservations.service.ts       # Service des réservations
└── package.json                  # Dépendances
```

---

## 🚀 Commandes Utiles

```powershell
# Développement
npm run dev

# Build pour production
npm run build

# Démarrer production
npm start

# Lint
npm run lint

# Audit de sécurité
npm audit
npm audit fix

# Initialiser la DB
node scripts/seed.js
```

---

## 🔍 Dépannage

### MongoDB ne démarre pas?
```powershell
# Vérifier que le service est en cours d'exécution
mongosh

# Voir l'état du replica set
rs.status()

# Vérifier les logs
Get-Content C:\data\db\mongod.log -Tail 50
```

### Erreur de connexion?
```powershell
# Vérifier les ports
netstat -ano | findstr :27017

# Relancer MongoDB
mongod --replSet rs0 --dbpath C:\data\db
```

### Réinitialiser la DB?
```powershell
# Supprimer les données
rmdir /s /q C:\data\db

# Recréer les données
mkdir C:\data\db
node scripts/seed.js
```

---

## ⚠️ Notes Importantes

### En Production:
1. **Mots de passe**: Utiliser bcrypt au lieu de texte brut
2. **JWT**: Ajouter l'authentification JWT
3. **Validation**: Valider toutes les entrées utilisateur
4. **HTTPS**: Forcer HTTPS
5. **Rate Limiting**: Limiter les requêtes par IP
6. **Backups**: Faire des sauvegardes régulières
7. **Monitoring**: Mettre en place du monitoring

### Fichiers à protéger:
```
.env.local          ← Ne pas commiter
node_modules/       ← Ignorer
.next/              ← Ignorer
```

---

## 📞 Support

Pour toute question, vérifier:
1. MongoDB est en cours d'exécution
2. Le replica set est initialisé
3. `.env.local` est configuré correctement
4. Les ports ne sont pas bloqués
5. Les collections existent dans la DB

✅ **C'est prêt! Démarrez avec `npm run dev`**
