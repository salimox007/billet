#!/usr/bin/env node

/**
 * Script pour initialiser la base de données MongoDB avec des données d'exemple
 * 
 * Usage: npm run seed
 * ou: node scripts/seed.js
 */

import mongoose from 'mongoose';
import { Event } from '../schemas/event.schema.ts';
import { User } from '../schemas/user.schema.ts';
import { Seat } from '../schemas/seat.schema.ts';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const DATABASE_NAME = process.env.DATABASE_NAME || 'billeterie';

async function seedDatabase() {
  try {
    console.log('🔄 Connexion à MongoDB...');
    await mongoose.connect(`${MONGODB_URI}/${DATABASE_NAME}`, {
      retryWrites: true,
      w: 'majority',
    });
    console.log('✅ Connecté à MongoDB');

    // Clear existing data
    console.log('🧹 Nettoyage des données existantes...');
    await Event.deleteMany({});
    await User.deleteMany({});
    await Seat.deleteMany({});

    // Create sample events
    console.log('📝 Création des événements...');
    const events = await Event.insertMany([
      {
        name: 'Concert de Jazz Live',
        description: 'Une soirée musicale exceptionnelle',
        date: new Date('2026-02-15'),
        time: '19:00',
        venue: 'Amphithéâtre Hassan II',
        city: 'Casablanca',
        price: 250,
        totalSeats: 100,
        availableSeats: 100,
        imageUrl: 'https://via.placeholder.com/300x200',
      },
      {
        name: 'Festival de Musique Électronique',
        description: 'Les meilleurs DJ du monde',
        date: new Date('2026-03-20'),
        time: '21:00',
        venue: 'Stade Municipal',
        city: 'Marrakech',
        price: 300,
        totalSeats: 500,
        availableSeats: 500,
        imageUrl: 'https://via.placeholder.com/300x200',
      },
      {
        name: 'Spectacle de Théâtre Classique',
        description: 'Hamlet - Version moderne',
        date: new Date('2026-02-28'),
        time: '18:00',
        venue: 'Théâtre Royal',
        city: 'Rabat',
        price: 150,
        totalSeats: 200,
        availableSeats: 200,
        imageUrl: 'https://via.placeholder.com/300x200',
      },
    ]);
    console.log(`✅ ${events.length} événements créés`);

    // Create sample users
    console.log('👥 Création des utilisateurs...');
    const users = await User.insertMany([
      {
        email: 'ahmed@example.com',
        password: 'password123', // ⚠️ En production, utiliser bcrypt
        firstName: 'Ahmed',
        lastName: 'Hassan',
        phone: '+212612345678',
      },
      {
        email: 'fatima@example.com',
        password: 'password123',
        firstName: 'Fatima',
        lastName: 'Jamal',
        phone: '+212687654321',
      },
      {
        email: 'mohammed@example.com',
        password: 'password123',
        firstName: 'Mohammed',
        lastName: 'Bennani',
        phone: '+212712345678',
      },
    ]);
    console.log(`✅ ${users.length} utilisateurs créés`);

    // Create sample seats for each event
    console.log('🪑 Création des places...');
    let totalSeats = 0;
    for (const event of events) {
      const seats = [];
      const rows = ['A', 'B', 'C', 'D', 'E'];
      const seatsPerRow = 20;

      for (const row of rows) {
        for (let col = 1; col <= seatsPerRow; col++) {
          seats.push({
            eventId: event._id,
            seatNumber: `${row}${col}`,
            row,
            column: col,
            price: event.price,
            status: 'available',
          });
        }
      }

      await Seat.insertMany(seats);
      totalSeats += seats.length;
      console.log(`  ✅ ${seats.length} places créées pour ${event.name}`);
    }

    console.log('\n✅ Base de données initialisée avec succès!');
    console.log(`
📊 Résumé:
   - ${events.length} événements
   - ${users.length} utilisateurs
   - ${totalSeats} places

🔐 Comptes de test:
   1. ahmed@example.com / password123
   2. fatima@example.com / password123
   3. mohammed@example.com / password123

🌐 L'application est prête à démarrer: npm run dev
    `);

    await mongoose.disconnect();
    console.log('✅ Déconnecté de MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation:', error);
    process.exit(1);
  }
}

seedDatabase();
