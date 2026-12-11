import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import Stadium from './Stadium.jsx';
import { match, sections, seats, seatLabel } from './seating.js';
import './style.css';

const storageKey = 'touchline.demo-tickets';
const price = amount => amount + ' BAM';

function loadTickets() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    return Array.isArray(stored) ? stored.filter(id => seats.some(seat => seat.id === id && !seat.taken)) : [];
  } catch {
    return [];
  }
}

function App() {
  const [section, setSection] = useState(null);
  const [seat, setSeat] = useState(null);
  const [view, setView] = useState('overview');
  const [booked, setBooked] = useState(loadTickets);
  const [ticket, setTicket] = useState(null);
  const [showTickets, setShowTickets] = useState(false);
  const [notice, setNotice] = useState('');
  const standSeats = seats.filter(item => item.section === section?.id);
  const isUnavailable = item => item.taken || booked.includes(item.id);

  function chooseSection(id) {
    setSection(sections.find(item => item.id === id));
    setSeat(null);
    setView('stand');
    setNotice('');
  }

  function chooseSeat(item) {
    if (isUnavailable(item)) {
      setNotice(seatLabel(item) + ' is unavailable.');
      return;
    }
    setSeat(item);
    setView('seat');
    setNotice('');
  }

  function resetView() {
    setSection(null);
    setSeat(null);
    setView('overview');
    setNotice('');
  }

  function confirmTicket() {
    if (!seat || isUnavailable(seat)) return;
    const next = [...booked, seat.id];
    setBooked(next);
    setTicket(seat);
    setSeat(null);
    setView('stand');
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      setNotice('This browser could not save the ticket for your next visit.');
    }
  }

  return (
    <>
      <header className="topbar">
        <div className="wrap bar-inner">
          <div className="brand"><span className="logo" aria-hidden="true">▱</span> Touchline</div>
          <button className="quiet" type="button" aria-expanded={showTickets} onClick={() => setShowTickets(!showTickets)}>
            My tickets · {booked.length}
          </button>
        </div>
      </header>

      <main className="wrap">
        <section className="match">
          <p>{match.venue} <span> / </span> {match.date}</p>
          <h1>{match.name}</h1>
        </section>
        {showTickets && (
          <section className="ticket-list" aria-label="My demo tickets">
            <h2>My demo tickets</h2>
            {booked.length ? (
              <ul>{booked.map(id => {
                const item = seats.find(value => value.id === id);
                const stand = sections.find(value => value.id === item.section);
                return <li key={id}>{stand.name} · {seatLabel(item)} <strong>DEMO-{item.id}</strong></li>;
              })}</ul>
            ) : <p>Your confirmed tickets will appear here.</p>}
          </section>
        )}

        <div className="booking">
          <section className="viewer" aria-labelledby="viewer-title">
            <div className="viewer-header">
              <div>
                <h2 id="viewer-title">{view === 'seat' ? 'View from your seat' : section?.name ?? 'Stadium overview'}</h2>
                <p>{view === 'seat' ? section.name + ' · ' + seatLabel(seat) : section ? 'Select an available seat on the map or in the grid.' : 'Drag to rotate · Scroll to zoom · Select a stand'}</p>
              </div>
              {section && <button className="quiet" type="button" onClick={resetView}>All stands</button>}
            </div>
            <Stadium section={section} seat={seat} booked={booked} view={view} onSection={chooseSection} onSeat={chooseSeat} />
            <div className="viewer-footer"><span>LIVE 3D VIEW</span><span>RIVERBANK ARENA</span></div>
          </section>

          <section className="panel" aria-labelledby="booking-title">
            <h2 id="booking-title">{section ? 'Choose a seat' : 'Choose a stand'}</h2>
            <div className="stand-list" role="group" aria-label="Stands">
              {sections.map(item => (
                <button type="button" className="stand" key={item.id} aria-pressed={section?.id === item.id} onClick={() => chooseSection(item.id)}>
                  <span className="swatch" style={{ background: item.color }} aria-hidden="true" />
                  <span>{item.name}</span><strong>{price(item.price)}</strong>
                </button>
              ))}
            </div>

            {section && (
              <>
                <div className="seat-heading">
                  <h3>{section.name}</h3>
                  {view === 'seat' && <button className="quiet" type="button" onClick={() => setView('stand')}>Back to rows</button>}
                </div>
                <p className="pitch-direction">↑ Pitch · Front row</p>
                <div className="seat-grid" role="group" aria-label={section.name + ' seats'}>
                  {standSeats.map(item => (
                    <button type="button" key={item.id} disabled={isUnavailable(item)}
                      aria-label={seatLabel(item) + (isUnavailable(item) ? ' · Unavailable' : '')}
                      aria-pressed={seat?.id === item.id} onClick={() => chooseSeat(item)}>{item.number}</button>
                  ))}
                </div>
                <p className="legend"><span>● Available</span><span>● Selected</span><span>● Unavailable</span></p>
              </>
            )}

            <div aria-live="polite">
              {notice && <p className="notice">{notice}</p>}
              {ticket && (
                <div className="receipt">
                  <strong>Demo ticket confirmed</strong>
                  <p>{sections.find(item => item.id === ticket.section).name} · {seatLabel(ticket)}<br />DEMO-{ticket.id}</p>
                  <button className="quiet" type="button" onClick={() => setTicket(null)}>Dismiss</button>
                </div>
              )}
            </div>
            {seat && (
              <div className="checkout">
                <div><span>{seatLabel(seat)}</span><strong>{price(section.price)}</strong></div>
                <button className="primary" type="button" onClick={confirmTicket}>Confirm demo ticket</button>
                <small>No payment is collected.</small>
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
