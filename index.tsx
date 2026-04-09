'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

interface User {
  id: string;
  firstName: string;
}

interface Event {
  _id: string;
  name: string;
  price: number;
  venue: string;
  city: string;
  availableSeats: number;
}

interface Seat {
  _id: string;
  seatNumber: string;
  price: number;
}

export default function Home() {
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<Seat[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await fetch(`${API_URL}/events`);
      const data = await res.json();
      setEvents(data);
    } catch (err) {
      console.error('Error fetching events:', err);
    }
  };

  const fetchSeats = async (eventId: string) => {
    try {
      const res = await fetch(`${API_URL}/events/${eventId}/seats`);
      const data = await res.json();
      setSeats(data);
    } catch (err) {
      console.error('Error fetching seats:', err);
    }
  };

  const handleLogin = async (email: string, password: string) => {
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      setUser(data.user);
      setShowAuth(false);
    } catch (err) {
      alert('Login failed');
    }
  };

  const handleReservation = async () => {
    if (!user) {
      setShowAuth(true);
      return;
    }

    setLoading(true);
    try {
      // Lock seats
      await fetch(`${API_URL}/reservations/lock`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-id': user.id,
        },
        body: JSON.stringify({
          seatIds: selectedSeats.map((s: Seat) => s._id),
        }),
      });

      // Create reservation
      const res = await fetch(`${API_URL}/reservations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-id': user?.id || '',
        },
        body: JSON.stringify({
          eventId: selectedEvent?._id,
          seatIds: selectedSeats.map((s: Seat) => s._id),
        }),
      });

      if (res.ok) {
        alert('✅ Reservation confirmed!');
        setSelectedSeats([]);
        setSelectedEvent(null);
      }
    } catch (err) {
      alert('❌ Reservation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <nav className="border-b border-white/10 backdrop-blur-xl bg-black/20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <motion.h1 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-2xl font-black bg-gradient-to-r from-purple-400 to-fuchsia-400 bg-clip-text text-transparent"
          >
            🎫 EVENTIX
          </motion.h1>
          
          {user ? (
            <div className="text-sm">Hello, {user.firstName}!</div>
          ) : (
            <button
              onClick={() => setShowAuth(true)}
              className="px-6 py-2 rounded-full bg-gradient-to-r from-purple-500 to-fuchsia-500 font-semibold hover:shadow-lg transition"
            >
              Login
            </button>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 py-20 text-center">
        <motion.h2
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-7xl font-black mb-6"
        >
          <span className="bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
            Book Your
          </span>
          <br />
          <span className="bg-gradient-to-r from-purple-400 to-fuchsia-600 bg-clip-text text-transparent">
            Next Experience
          </span>
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-xl text-purple-200/80 mb-8"
        >
          High-performance ticketing with zero conflicts
        </motion.p>
      </section>

      {/* Events Grid */}
      <section className="max-w-7xl mx-auto px-6 pb-20">
        <h3 className="text-3xl font-bold mb-8">Upcoming Events</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {events.map((event: any, idx: number) => (
            <motion.div
              key={event._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ y: -8 }}
              onClick={() => {
                setSelectedEvent(event);
                fetchSeats(event._id);
              }}
              className="cursor-pointer rounded-3xl bg-white/5 border border-white/10 overflow-hidden hover:border-purple-500/50 transition-all"
            >
              <div className="h-48 bg-gradient-to-br from-purple-500/20 to-fuchsia-500/20"></div>
              <div className="p-6">
                <h4 className="text-xl font-bold mb-2">{event.name}</h4>
                <p className="text-sm text-purple-200/60 mb-4">
                  📍 {event.venue}, {event.city}
                </p>
                <div className="flex justify-between items-center">
                  <span className="text-2xl font-bold text-purple-400">
                    {event.price} MAD
                  </span>
                  <span className="text-sm text-purple-300/60">
                    {event.availableSeats} seats
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Event Modal */}
      <AnimatePresence>
        {selectedEvent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedEvent(null)}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6 z-50"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
              className="bg-gradient-to-br from-slate-900 to-purple-900 rounded-3xl max-w-4xl w-full max-h-[80vh] overflow-y-auto p-8"
            >
              <h2 className="text-4xl font-black mb-6">{selectedEvent?.name}</h2>
              
              {/* Seats Grid */}
              <div className="mb-8">
                <h3 className="text-xl font-bold mb-4">Select Seats</h3>
                <div className="grid grid-cols-6 gap-2">
                  {seats.map((seat: Seat) => (
                    <button
                      key={seat._id}
                      onClick={() => {
                        if (selectedSeats.find((s: Seat) => s._id === seat._id)) {
                          setSelectedSeats(selectedSeats.filter((s: Seat) => s._id !== seat._id));
                        } else {
                          setSelectedSeats([...selectedSeats, seat]);
                        }
                      }}
                      className={`p-3 rounded-lg text-sm font-medium transition ${
                        selectedSeats.find((s: any) => s._id === seat._id)
                          ? 'bg-purple-500 text-white'
                          : 'bg-white/10 hover:bg-white/20'
                      }`}
                    >
                      {seat.seatNumber}
                    </button>
                  ))}
                </div>
              </div>

              {selectedSeats.length > 0 && (
                <div className="flex justify-between items-center">
                  <div>
                    <div className="text-sm text-purple-300/60">Total Amount</div>
                    <div className="text-3xl font-bold text-purple-400">
                      {selectedSeats.reduce((sum: number, s: Seat) => sum + s.price, 0)} MAD
                    </div>
                  </div>
                  <button
                    onClick={handleReservation}
                    disabled={loading}
                    className="px-8 py-3 rounded-2xl bg-gradient-to-r from-purple-500 to-fuchsia-500 font-bold hover:shadow-xl transition disabled:opacity-50"
                  >
                    {loading ? 'Processing...' : 'Reserve Now'}
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Auth Modal */}
      <AnimatePresence>
        {showAuth && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowAuth(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6 z-50"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-gradient-to-br from-slate-900 to-purple-900 rounded-3xl max-w-md w-full p-8"
            >
              <h2 className="text-3xl font-bold mb-6">Login</h2>
              <form onSubmit={(e: React.FormEvent<HTMLFormElement>) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const email = formData.get('email');
                const password = formData.get('password');
                if (email && password) {
                  handleLogin(
                    email as string,
                    password as string
                  );
                }
              }}>
                <input
                  name="email"
                  type="email"
                  placeholder="Email"
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 mb-4"
                  required
                />
                <input
                  name="password"
                  type="password"
                  placeholder="Password"
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 mb-6"
                  required
                />
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-500 to-fuchsia-500 font-bold hover:shadow-lg transition"
                >
                  Login
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
