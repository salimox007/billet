'use client';

import React, { useState, useEffect } from 'react';

const API_URL = 'http://localhost:3000/api';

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
  totalSeats: number;
  description?: string;
  date?: string;
  image?: string;
}

interface Seat {
  _id: string;
  seatNumber: string;
  price: number;
  status: 'available' | 'reserved' | 'locked';
}

export default function Home() {
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<Seat[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);\n  const [showDashboard, setShowDashboard] = useState(false);\n  const [userReservations, setUserReservations] = useState<any[]>([]);\n  const [isLocked, setIsLocked] = useState(false);\n  const [confirmLoading, setConfirmLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchEvents();
    }
  }, [user]);

  const fetchEvents = async () => {
    if (!user) return;

    try {
      const res = await fetch(`${API_URL}/events`, {
        headers: {
          'user-id': user.id,
        },
      });
      const data = await res.json();
      setEvents(data);
    } catch (err) {
      console.error('Error:', err);
    }
  };

  const fetchSeats = async (eventId: string) => {
    if (!user) return;

    try {
      const res = await fetch(`${API_URL}/events/${eventId}/seats`, {
        headers: {
          'user-id': user.id,
        },
      });
      const data = await res.json();
      setSeats(data);
    } catch (err) {
      console.error('Error:', err);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      setUser(data.user);
      setShowAuth(false);
      setEmail('');
      setPassword('');
    } catch (err) {
      alert('❌ Connexion échouée');
    }
  };

  const handleReservation = async () => {
    if (!user) {
      setShowAuth(true);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/reservations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-id': user.id,
        },
        body: JSON.stringify({
          eventId: selectedEvent?._id,
          seatIds: selectedSeats.map((s) => s._id),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        alert(`✅ Réservation confirmée!\n\n🎫 Ticket: ${data.reservation.ticketNumber}\n💰 Total: ${data.reservation.totalPrice} MAD\n🪑 Places: ${data.reservation.seatsCount}`);
        setSelectedSeats([]);
        setSelectedEvent(null);
        setRefreshKey(k => k + 1);
        // Rafraîchir les événements pour voir les places restantes mises à jour
        fetchEvents();
      }
    } catch (err) {
      alert('❌ Réservation échouée');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#0f172a',
      color: '#fff',
      fontFamily: 'system-ui, -apple-system, sans-serif',
    }}>
      {/* Header */}
      <nav style={{
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        backgroundColor: 'rgba(0,0,0,0.2)',
        backdropFilter: 'blur(10px)',
        position: 'sticky',
        top: 0,
        zIndex: 40
      }}>
        <div style={{
          maxWidth: '1280px',
          margin: '0 auto',
          padding: '1rem 1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h1 style={{
            fontSize: '24px',
            fontWeight: '900',
            background: 'linear-gradient(to right, #a855f7, #ec4899)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            🎫 EVENTIX
          </h1>
          
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ fontSize: '14px', color: '#e0e7ff' }}>
                👤 {user.firstName}
              </div>
              <button
                onClick={() => setShowDashboard(true)}
                style={{
                  padding: '0.25rem 0.75rem',
                  borderRadius: '8px',
                  background: 'linear-gradient(to right, #a855f7, #ec4899)',
                  border: 'none',
                  color: '#fff',
                  fontSize: '12px',
                  cursor: 'pointer',
                  transition: 'transform 0.2s'
                }}
                onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
                onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
              >
                My Reservations
              </button>
              <button
                onClick={() => setUser(null)}
                style={{
                  padding: '0.25rem 0.75rem',
                  borderRadius: '8px',
                  background: 'rgba(255,255,255,0.1)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  color: '#fff',
                  fontSize: '12px',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.2)')}
                onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)')}
              >
                Logout
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowAuth(true)}
              style={{
                padding: '0.5rem 1.5rem',
                borderRadius: '9999px',
                background: 'linear-gradient(to right, #a855f7, #ec4899)',
                border: 'none',
                color: '#fff',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'transform 0.2s'
              }}
              onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
              onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
            >
              Login
            </button>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '5rem 1.5rem',
        textAlign: 'center'
      }}>
        <h2 style={{
          fontSize: '56px',
          fontWeight: '900',
          marginBottom: '1.5rem',
          lineHeight: '1.2'
        }}>
          <span style={{
            background: 'linear-gradient(to right, #fff, #d1d5db)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Réservez Vos
          </span>
          <br />
          <span style={{
            background: 'linear-gradient(to right, #a855f7, #ec4899)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Billets Maintenant
          </span>
        </h2>
        <p style={{
          fontSize: '20px',
          color: 'rgba(196, 181, 253, 0.8)',
          marginBottom: '2rem'
        }}>
          Plateforme de billetterie ultra-rapide
        </p>
      </section>

      {/* Events Grid */}
      <section style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '0 1.5rem 5rem 1.5rem'
      }}>
        {user ? (
          <>
            <h3 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '2rem' }}>
              Événements à Venir
            </h3>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '1.5rem'
            }}>
              {events.map((event) => (
                <div
                  key={event._id}
                  onClick={() => {
                    setSelectedEvent(event);
                    fetchSeats(event._id);
                  }}
                  style={{
                    cursor: 'pointer',
                    borderRadius: '24px',
                    backgroundColor: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    overflow: 'hidden',
                    transition: 'all 0.3s ease',
                    transform: 'translateY(0)'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.transform = 'translateY(-8px)';
                    e.currentTarget.style.borderColor = 'rgba(168, 85, 247, 0.5)';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                  }}
                >
                  <div style={{
                    height: '200px',
                    background: event.image ? `url(${event.image}) center/cover` : 'linear-gradient(135deg, rgba(168,85,247,0.2) 0%, rgba(236,72,153,0.2) 100%)',
                    position: 'relative'
                  }}>
                    {!event.image && (
                      <div style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        fontSize: '48px',
                        opacity: 0.5
                      }}>
                        🎪
                      </div>
                    )}
                  </div>
                  <div style={{ padding: '1.5rem' }}>
                    <h4 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                      {event.name}
                    </h4>
                    <p style={{
                      fontSize: '14px',
                      color: 'rgba(196, 181, 253, 0.6)',
                      marginBottom: '1rem'
                    }}>
                      📍 {event.venue}, {event.city}
                    </p>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '1rem',
                      paddingBottom: '1rem',
                      borderBottom: '1px solid rgba(255,255,255,0.1)'
                    }}>
                      <span style={{
                        fontSize: '24px',
                        fontWeight: 'bold',
                        color: '#a855f7'
                      }}>
                        {event.price} MAD
                      </span>
                      <span style={{
                        fontSize: '12px',
                        color: 'rgba(196, 181, 253, 0.6)'
                      }}>
                        {event.availableSeats} places
                      </span>
                    </div>
                    <button
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        borderRadius: '12px',
                        background: 'linear-gradient(to right, #a855f7, #ec4899)',
                        border: 'none',
                        color: '#fff',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        transition: 'transform 0.2s'
                      }}
                      onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.02)')}
                      onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                    >
                      Voir Détails
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div style={{
            textAlign: 'center',
            padding: '4rem 2rem',
            backgroundColor: 'rgba(255,255,255,0.05)',
            borderRadius: '24px',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <div style={{ fontSize: '64px', marginBottom: '2rem' }}>🔒</div>
            <h3 style={{
              fontSize: '32px',
              fontWeight: 'bold',
              marginBottom: '1rem',
              background: 'linear-gradient(to right, #a855f7, #ec4899)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              Connexion Requise
            </h3>
            <p style={{
              fontSize: '18px',
              color: 'rgba(196, 181, 253, 0.8)',
              marginBottom: '2rem',
              maxWidth: '600px',
              margin: '0 auto 2rem auto'
            }}>
              Pour accéder aux événements et réserver vos places, vous devez vous connecter à votre compte.
            </p>
            <button
              onClick={() => setShowAuth(true)}
              style={{
                padding: '1rem 2rem',
                borderRadius: '16px',
                background: 'linear-gradient(to right, #a855f7, #ec4899)',
                border: 'none',
                color: '#fff',
                fontSize: '18px',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'transform 0.2s'
              }}
              onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
              onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
            >
              Se Connecter
            </button>
          </div>
        )}
      </section>

      {/* Event Modal */}
      {selectedEvent && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.8)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
            zIndex: 50
          }}
          onClick={() => setSelectedEvent(null)}
        >
          <div
            style={{
              background: 'linear-gradient(135deg, rgb(15,23,42) 0%, rgb(55,48,163) 100%)',
              borderRadius: '24px',
              maxWidth: '800px',
              width: '100%',
              maxHeight: '80vh',
              overflowY: 'auto',
              padding: '2rem'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: '1.5rem'
            }}>
              <div>
                <h2 style={{
                  fontSize: '32px',
                  fontWeight: '900',
                  marginBottom: '0.5rem',
                  margin: 0
                }}>
                  {selectedEvent.name}
                </h2>
                <p style={{
                  fontSize: '14px',
                  color: 'rgba(196, 181, 253, 0.6)',
                  margin: '0.5rem 0 0 0'
                }}>
                  📍 {selectedEvent.venue}, {selectedEvent.city}
                </p>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  border: 'none',
                  color: '#fff',
                  fontSize: '24px',
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  cursor: 'pointer'
                }}
              >
                ✕
              </button>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '1rem',
              marginBottom: '2rem',
              padding: '1.5rem',
              backgroundColor: 'rgba(255,255,255,0.05)',
              borderRadius: '12px',
              borderBottom: '1px solid rgba(255,255,255,0.1)'
            }}>
              <div>
                <p style={{ fontSize: '12px', color: 'rgba(196, 181, 253, 0.6)', margin: '0 0 0.5rem 0' }}>Prix par place</p>
                <p style={{ fontSize: '28px', fontWeight: 'bold', color: '#a855f7', margin: 0 }}>{selectedEvent.price} MAD</p>
              </div>
              <div>
                <p style={{ fontSize: '12px', color: 'rgba(196, 181, 253, 0.6)', margin: '0 0 0.5rem 0' }}>Places restantes</p>
                <p style={{ fontSize: '28px', fontWeight: 'bold', color: selectedEvent.availableSeats > 10 ? '#10b981' : '#ef4444', margin: 0 }}>{selectedEvent.availableSeats}/{selectedEvent.totalSeats}</p>
              </div>
            </div>
            
            <h3 style={{
              fontSize: '18px',
              fontWeight: 'bold',
              marginBottom: '1rem',
              marginTop: 0
            }}>
              Sélectionnez vos places ({selectedSeats.length} sélectionnées)
            </h3>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(6, 1fr)',
              gap: '0.5rem',
              marginBottom: '2rem'
            }}>
              {seats.map((seat) => {
                const isSelected = selectedSeats.some((s) => s._id === seat._id);
                return (
                  <button
                    key={seat._id}
                    onClick={() => {
                      if (isSelected) {
                        setSelectedSeats(selectedSeats.filter((s) => s._id !== seat._id));
                      } else {
                        setSelectedSeats([...selectedSeats, seat]);
                      }
                    }}
                    disabled={seat.status === 'reserved'}
                    style={{
                      padding: '0.75rem',
                      borderRadius: '8px',
                      border: '1px solid rgba(255,255,255,0.2)',
                      fontSize: '12px',
                      fontWeight: '500',
                      cursor: seat.status === 'reserved' ? 'not-allowed' : 'pointer',
                      backgroundColor: isSelected ? '#a855f7' : seat.status === 'reserved' ? 'rgba(255,0,0,0.2)' : 'rgba(255,255,255,0.1)',
                      color: '#fff',
                      transition: 'all 0.2s',
                      opacity: seat.status === 'reserved' ? 0.5 : 1
                    }}
                    onMouseOver={(e) => {
                      if (!isSelected && seat.status !== 'reserved') e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.2)';
                    }}
                    onMouseOut={(e) => {
                      if (!isSelected && seat.status !== 'reserved') e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)';
                    }}
                  >
                    {seat.seatNumber}
                  </button>
                );
              })}
            </div>

            {selectedSeats.length > 0 && (
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingTop: '1.5rem',
                borderTop: '1px solid rgba(255,255,255,0.1)'
              }}>
                <div>
                  <div style={{
                    fontSize: '12px',
                    color: 'rgba(196, 181, 253, 0.6)',
                    marginBottom: '0.5rem'
                  }}>
                    Montant total ({selectedSeats.length} {selectedSeats.length === 1 ? 'place' : 'places'})
                  </div>
                  <div style={{
                    fontSize: '32px',
                    fontWeight: 'bold',
                    color: '#a855f7'
                  }}>
                    {selectedSeats.reduce((sum, s) => sum + s.price, 0)} MAD
                  </div>
                </div>
                <button
                  onClick={handleReservation}
                  disabled={loading}
                  style={{
                    padding: '0.75rem 2rem',
                    borderRadius: '16px',
                    background: 'linear-gradient(to right, #a855f7, #ec4899)',
                    border: 'none',
                    color: '#fff',
                    fontWeight: 'bold',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    opacity: loading ? 0.5 : 1,
                    transition: 'transform 0.2s'
                  }}
                  onMouseOver={(e) => {
                    if (!loading) e.currentTarget.style.transform = 'scale(1.05)';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                  }}
                >
                  {loading ? '⏳ Traitement...' : '🎫 Réserver Maintenant'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Auth Modal */}
      {showAuth && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.8)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
            zIndex: 50
          }}
          onClick={() => setShowAuth(false)}
        >
          <div
            style={{
              background: 'linear-gradient(135deg, rgb(15,23,42) 0%, rgb(55,48,163) 100%)',
              borderRadius: '24px',
              maxWidth: '400px',
              width: '100%',
              padding: '2rem'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{
              fontSize: '28px',
              fontWeight: 'bold',
              marginBottom: '1.5rem'
            }}>
              Connexion
            </h2>
            <form onSubmit={handleLogin}>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  color: '#fff',
                  marginBottom: '1rem',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
              />
              <input
                type="password"
                placeholder="Mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  color: '#fff',
                  marginBottom: '1.5rem',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
              />
              <button
                type="submit"
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: '12px',
                  background: 'linear-gradient(to right, #a855f7, #ec4899)',
                  border: 'none',
                  color: '#fff',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'transform 0.2s'
                }}
                onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.02)')}
                onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
              >
                Se connecter
              </button>
            </form>
            <p style={{
              marginTop: '1rem',
              fontSize: '12px',
              color: 'rgba(196, 181, 253, 0.6)',
              textAlign: 'center'
            }}>
              📧 Test: ahmed@example.com | 🔐 password123
            </p>
          </div>
        </div>
      )}

      {/* Dashboard Modal */}
      {showDashboard && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.8)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
            zIndex: 50
          }}
          onClick={() => setShowDashboard(false)}
        >
          <div
            style={{
              background: 'linear-gradient(135deg, rgb(15,23,42) 0%, rgb(55,48,163) 100%)',
              borderRadius: '24px',
              maxWidth: '600px',
              width: '100%',
              maxHeight: '80vh',
              overflowY: 'auto',
              padding: '2rem'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '2rem'
            }}>
              <h2 style={{
                fontSize: '32px',
                fontWeight: '900',
                margin: 0
              }}>
                My Reservations
              </h2>
              <button
                onClick={() => setShowDashboard(false)}
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  border: 'none',
                  color: '#fff',
                  fontSize: '24px',
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  cursor: 'pointer'
                }}
              >
                ✕
              </button>
            </div>

            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem'
            }}>
              {/* Sample reservation cards - in real app, fetch from API */}
              <div style={{
                backgroundColor: 'rgba(255,255,255,0.05)',
                borderRadius: '12px',
                padding: '1.5rem',
                border: '1px solid rgba(255,255,255,0.1)'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '1rem'
                }}>
                  <div>
                    <h3 style={{
                      fontSize: '20px',
                      fontWeight: 'bold',
                      margin: '0 0 0.5rem 0'
                    }}>
                      Concert de Jazz Live
                    </h3>
                    <p style={{
                      fontSize: '14px',
                      color: 'rgba(196, 181, 253, 0.6)',
                      margin: '0 0 0.5rem 0'
                    }}>
                      📍 Amphithéâtre, Casablanca
                    </p>
                    <p style={{
                      fontSize: '14px',
                      color: 'rgba(196, 181, 253, 0.6)',
                      margin: 0
                    }}>
                      🎫 Ticket: TKT-1234567890
                    </p>
                  </div>
                  <div style={{
                    textAlign: 'right'
                  }}>
                    <div style={{
                      fontSize: '18px',
                      fontWeight: 'bold',
                      color: '#a855f7',
                      marginBottom: '0.5rem'
                    }}>
                      250 MAD
                    </div>
                    <div style={{
                      fontSize: '12px',
                      color: '#10b981',
                      backgroundColor: 'rgba(16, 185, 129, 0.1)',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '4px',
                      display: 'inline-block'
                    }}>
                      Confirmed
                    </div>
                  </div>
                </div>
                <div style={{
                  display: 'flex',
                  gap: '0.5rem',
                  flexWrap: 'wrap'
                }}>
                  <span style={{
                    fontSize: '12px',
                    backgroundColor: 'rgba(168, 85, 247, 0.2)',
                    color: '#a855f7',
                    padding: '0.25rem 0.5rem',
                    borderRadius: '4px'
                  }}>
                    Seat A1
                  </span>
                  <span style={{
                    fontSize: '12px',
                    backgroundColor: 'rgba(168, 85, 247, 0.2)',
                    color: '#a855f7',
                    padding: '0.25rem 0.5rem',
                    borderRadius: '4px'
                  }}>
                    Seat A2
                  </span>
                </div>
              </div>

              <div style={{
                backgroundColor: 'rgba(255,255,255,0.05)',
                borderRadius: '12px',
                padding: '1.5rem',
                border: '1px solid rgba(255,255,255,0.1)'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '1rem'
                }}>
                  <div>
                    <h3 style={{
                      fontSize: '20px',
                      fontWeight: 'bold',
                      margin: '0 0 0.5rem 0'
                    }}>
                      Festival Électronique
                    </h3>
                    <p style={{
                      fontSize: '14px',
                      color: 'rgba(196, 181, 253, 0.6)',
                      margin: '0 0 0.5rem 0'
                    }}>
                      📍 Stade, Marrakech
                    </p>
                    <p style={{
                      fontSize: '14px',
                      color: 'rgba(196, 181, 253, 0.6)',
                      margin: 0
                    }}>
                      🎫 Ticket: TKT-0987654321
                    </p>
                  </div>
                  <div style={{
                    textAlign: 'right'
                  }}>
                    <div style={{
                      fontSize: '18px',
                      fontWeight: 'bold',
                      color: '#a855f7',
                      marginBottom: '0.5rem'
                    }}>
                      300 MAD
                    </div>
                    <div style={{
                      fontSize: '12px',
                      color: '#10b981',
                      backgroundColor: 'rgba(16, 185, 129, 0.1)',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '4px',
                      display: 'inline-block'
                    }}>
                      Confirmed
                    </div>
                  </div>
                </div>
                <div style={{
                  display: 'flex',
                  gap: '0.5rem',
                  flexWrap: 'wrap'
                }}>
                  <span style={{
                    fontSize: '12px',
                    backgroundColor: 'rgba(168, 85, 247, 0.2)',
                    color: '#a855f7',
                    padding: '0.25rem 0.5rem',
                    borderRadius: '4px'
                  }}>
                    Seat B5
                  </span>
                </div>
              </div>
            </div>

            {userReservations.length === 0 && (
              <div style={{
                textAlign: 'center',
                padding: '3rem',
                color: 'rgba(196, 181, 253, 0.6)'
              }}>
                <div style={{ fontSize: '48px', marginBottom: '1rem' }}>🎫</div>
                <p>No reservations found</p>
                <p style={{ fontSize: '14px' }}>Your ticket reservations will appear here</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
