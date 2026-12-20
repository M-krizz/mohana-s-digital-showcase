import React from 'react';

export const numerals = ['01', '02', '03', '04', '05', '06'];
export const positions = [
  '0 0',
  '50% 0',
  '100% 0',
  '0 100%',
  '100% 100%',
  '50% 100%',
];
const captions = [
  'Meet Mohana',
  'Selected work',
  'Internships',
  'My toolkit',
  'Coursework',
  'Get in touch',
];
const modules = [
  'Crew quarters',
  'Research lab',
  'Flight log',
  'Engineering',
  'Training',
  'Communications',
];

function Bay({ i, index, room, go }) {
  const current = i === index;
  const visible = i >= index && i <= index + 2;
  return (
    <section
      className={'bay' + (current ? ' current' : '')}
      style={{ '--i': i, '--side': i % 2 ? 1 : -1 }}
    >
      <div className="floor" />
      <div className="ceiling">
        <i />
      </div>
      <div className="wall left" />
      <div className="wall right" />
      {room && (
        <>
          <button
            className="doorway"
            aria-label={'Open ' + room}
            tabIndex={current ? 0 : -1}
            disabled={!visible}
            onClick={() => go(i, true)}
          >
            <strong>
              <small>{modules[i]}</small>
              {room}
            </strong>
            <span className="leaf">
              <span className="door-panel" />
              <span className="door-panel" />
            </span>
          </button>
          <button
            className="picture"
            aria-label={captions[i]}
            tabIndex={-1}
            disabled={!visible}
            onClick={() => go(i, true)}
          >
            <span className="viewfinder" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span>{captions[i]}</span>
          </button>
        </>
      )}
    </section>
  );
}

export default function Hall({ index, rooms, go }) {
  const intro = index === -1;
  const last = index === rooms.length - 1;
  return (
    <main className="hall">
      <div
        className="world"
        style={{ '--step': index, '--turn': index % 2 ? 1 : -1 }}
      >
        <Bay i={-1} index={index} />
        {rooms.map((room, i) => (
          <Bay key={room} {...{ i, index, room, go }} />
        ))}
        <Bay i={rooms.length} index={index} />
        <div className="end" style={{ '--i': rooms.length }} />
      </div>
      {intro && (
        <div className="welcome">
          <h1>Flight deck</h1>
          <p>
            Choose a section on the mission map or scroll to move through the
            station.
          </p>
        </div>
      )}
      <div className="flight-controls">
        <nav
          className="mission-track"
          aria-label="Station sections"
          style={{ '--progress': Math.max(0, index) / (rooms.length - 1) }}
        >
          {rooms.map((room, i) => (
            <button
              key={room}
              type="button"
              aria-current={i === index ? 'location' : undefined}
              aria-label={`Go to ${room}`}
              onClick={() => go(i)}
            >
              <span aria-hidden="true">{numerals[i]}</span>
              <span className="track-label">{room}</span>
            </button>
          ))}
        </nav>
        <footer>
          <button
            className="ticket back"
            aria-label={intro ? 'Return home' : 'Previous station stop'}
            onClick={() => go(index - 1)}
          >
            <span aria-hidden="true">←</span> {intro ? 'Home' : 'Back'}
          </button>
          <button
            className="ticket action"
            onClick={() => (intro ? go(0) : go(index, true))}
          >
            {!intro && <small>{modules[index]}</small>}
            {intro ? 'Explore the station →' : 'Open ' + rooms[index] + ' ↗'}
          </button>
          <button
            className="ticket next"
            onClick={() => go(last ? -2 : index + 1)}
          >
            {last ? 'Home' : 'Next'} <span aria-hidden="true">→</span>
          </button>
        </footer>
      </div>
    </main>
  );
}
