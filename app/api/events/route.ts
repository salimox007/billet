import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/db/connection';
import { Event } from '@/schemas/Event';

export async function GET(req: NextRequest) {
  try {
    // Check if user is authenticated
    const userId = req.headers.get('user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    await connectToDatabase();

    let events = await Event.find();

    if (events.length === 0) {
      const defaultEvents = [
        {
          name: 'Concert de Jazz Live',
          price: 250,
          venue: 'Amphithéâtre',
          city: 'Casablanca',
          availableSeats: 95,
          totalSeats: 100,
          description: 'Une soirée musicale exceptionnelle',
          image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&h=400&fit=crop'
        },
        {
          name: 'Festival Électronique',
          price: 300,
          venue: 'Stade',
          city: 'Marrakech',
          availableSeats: 450,
          totalSeats: 500,
          description: 'Festival de musique électronique',
          image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=400&fit=crop'
        },
        {
          name: 'Théâtre Classique',
          price: 150,
          venue: 'Théâtre Royal',
          city: 'Rabat',
          availableSeats: 150,
          totalSeats: 200,
          description: 'Représentation théâtrale classique',
          image: 'https://images.unsplash.com/photo-1489599735734-79b4d4c4b3c?w=800&h=400&fit=crop'
        },
        {
          name: 'Concert Rock',
          price: 200,
          venue: 'Salle de Concert',
          city: 'Fès',
          availableSeats: 80,
          totalSeats: 100,
          description: 'Soirée rock endiablée',
          image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&h=400&fit=crop'
        },
        {
          name: 'Festival Folk',
          price: 180,
          venue: 'Place Jemaa el-Fna',
          city: 'Marrakech',
          availableSeats: 200,
          totalSeats: 250,
          description: 'Festival de musique folklorique',
          image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=400&fit=crop'
        },
        {
          name: 'Opéra Classique',
          price: 350,
          venue: 'Opéra Garnier',
          city: 'Casablanca',
          availableSeats: 120,
          totalSeats: 150,
          description: 'Représentation d\'opéra classique',
          image: 'https://images.unsplash.com/photo-1489599735734-79b4d4c4b3c?w=800&h=400&fit=crop'
        },
      ];

      events = await Event.insertMany(defaultEvents);
    }

    return NextResponse.json(events);
  } catch (error) {
    console.error('Error fetching events:', error);
    return NextResponse.json({ error: 'Failed to fetch events' }, { status: 500 });
  }
}
