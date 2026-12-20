import React, { useEffect, useRef, useState } from 'react';
import { content } from './content';
import Hall from './Hall';
import Notes from './Notes';

const { profile } = content;
const rooms = [
  'About',
  'Projects',
  'Experience',
  'Skills',
  'Education',
  'Contact',
];
const icons = {
  github:
    'M9 22v-3.6c-4.5 1.3-4.5-2.2-6-2.6M15 22v-4c0-1-.2-1.6-.8-2.1 3-.4 6.2-1.5 6.2-6.5 0-1.4-.5-2.6-1.4-3.5.2-.6.5-2-.2-3.7-1.6-.1-3.3.9-4.1 1.5a12 12 0 0 0-5.5 0C8 3 6.5 2 5 2.2c-.6 1.7-.4 3.1-.1 3.7a5 5 0 0 0-1.5 3.5c0 5 3.2 6.1 6.4 6.5-.6.6-.8 1.3-.8 2.5',
  linkedin:
    'M4 2h16q2 0 2 2v16q0 2-2 2H4q-2 0-2-2V4q0-2 2-2M7 10v7m0-11v.4M11 17v-7m0 3c1-4 6-4 6 0v4',
  email: 'M4 4.5h16q2 0 2 2v11q0 2-2 2H4q-2 0-2-2v-11q0-2 2-2M3 6l9 7 9-7',
  download: 'M12 2v13m-5-5 5 5 5-5M3 15v5h18v-5',
  mouse: 'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0ZM12 6v4',
  menu: 'M1 6Q13 5 23 6M4 12l18-.4M1 18l22-.5',
  sound: 'M2 10v4M6 6v12M10 2v20M14 7v10M18 5v14M22 10v4',
};
function Icon({ name }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24">
      <path d={icons[name]} />
    </svg>
  );
}

function Sound() {
  const audio = useRef();
  const [on, set] = useState(false);
  function toggle() {
    if (!audio.current) {
      const ctx = new AudioContext();
      audio.current = ctx;
      [146.83, 220, 293.66, 369.99, 440].forEach((hz, i) => {
        const tone = ctx.createOscillator(),
          volume = ctx.createGain();
        const wave = ctx.createOscillator(),
          depth = ctx.createGain();
        tone.frequency.value = hz;
        wave.frequency.value = 0.06 + i * 0.022;
        depth.gain.value = volume.gain.value = 0.012;
        wave.connect(depth).connect(volume.gain);
        tone.connect(volume).connect(ctx.destination);
        wave.start();
        tone.start();
      });
    }
    if (on) audio.current.suspend();
    else audio.current.resume();
    set(!on);
  }
  useEffect(
    () => () => {
      audio.current?.close();
    },
    [],
  );
  return (
    <button aria-pressed={on} onClick={toggle}>
      <Icon name="sound" /> Sound {on ? 'on' : 'off'}
    </button>
  );
}

function Cover({ enter, showProjects }) {
  return (
    <main className="outside">
      <div className="space-hero" aria-hidden="true" />
      <div className="intro-copy">
        <p className="intro-field">Computer Science &amp; Engineering</p>
        <h1>
          Mohana
          <br />
          Krishnan M V<span>.</span>
        </h1>
        <p className="intro-summary">
          I build computer vision systems and full-stack applications.
        </p>
        <div className="intro-actions">
          <button className="ticket enter" onClick={enter}>
            Board the station <span aria-hidden="true">→</span>
          </button>
          <button className="intro-work" onClick={showProjects}>
            View projects <span aria-hidden="true">↗</span>
          </button>
        </div>
      </div>
    </main>
  );
}

const FRONT = -2,
  INTRO = -1;
const entranceDuration = 1180;
const roomDuration = 1280;
const corridorDuration = 720;
function route() {
  const key = location.hash.slice(1);
  const index = rooms.findIndex((room) => room.toLowerCase() === key);
  if (index >= 0) return { index, open: true };
  const stop = rooms.findIndex((room) => 'hall/' + room.toLowerCase() === key);
  return {
    index: stop >= 0 ? stop : key === 'hall' ? INTRO : FRONT,
    open: false,
  };
}

export default function App() {
  const [{ index, open }, setPage] = useState(route);
  const [menu, setMenu] = useState(false);
  const [entering, setEntering] = useState(false);
  const [journey, setJourney] = useState(null);
  const dialog = useRef();
  const viewport = useRef();
  const pointer = useRef({ x: 0, y: 0, easedX: 0, easedY: 0 });
  const home = index === FRONT;
  const popup = menu || open;
  const lock = useRef(0);

  useEffect(() => {
    const target = pointer.current;
    let frame;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    function move() {
      target.easedX += (target.x - target.easedX) * 0.12;
      target.easedY += (target.y - target.easedY) * 0.12;
      viewport.current.style.setProperty('--x', target.easedX.toFixed(4));
      viewport.current.style.setProperty('--y', target.easedY.toFixed(4));
      if (
        Math.abs(target.x - target.easedX) +
          Math.abs(target.y - target.easedY) >
        0.001
      ) {
        frame = requestAnimationFrame(move);
      } else frame = undefined;
    }
    function aim(event) {
      if (
        event.pointerType !== 'mouse' ||
        reducedMotion.matches ||
        popup ||
        entering ||
        journey
      )
        return;
      target.x = event.clientX / window.innerWidth - 0.5;
      target.y = event.clientY / window.innerHeight - 0.5;
      if (frame === undefined) frame = requestAnimationFrame(move);
    }
    const element = viewport.current;
    element.addEventListener('pointermove', aim);
    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener('pointermove', aim);
    };
  }, [popup, entering, journey]);

  function go(i, detail = false) {
    if (i < FRONT || i >= rooms.length) return;
    setJourney(null);
    const key =
      i === FRONT
        ? ''
        : i === INTRO
          ? 'hall'
          : (detail ? '' : 'hall/') + rooms[i].toLowerCase();
    history.replaceState(
      null,
      '',
      location.pathname + location.search + (key ? '#' + key : ''),
    );
    setMenu(false);
    setEntering(false);
    setPage({ index: i, open: detail });
  }
  function visit(i, detail = false) {
    if (!detail || matchMedia('(prefers-reduced-motion: reduce)').matches)
      return go(i, detail);
    if (journey !== null) return;
    const approach = i !== index;
    if (approach) go(i);
    setJourney({ i, approach });
  }
  useEffect(() => {
    if (!journey) return;
    const timer = setTimeout(
      () => go(journey.i, true),
      roomDuration + (journey.approach ? corridorDuration : 0) + 160,
    );
    const cancel = (e) => {
      if (e.key === 'Escape') setJourney(null);
    };
    window.addEventListener('keydown', cancel);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', cancel);
    };
  }, [journey]);
  function enter() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) go(INTRO);
    else setEntering(true);
  }
  useEffect(() => {
    if (!entering) return;
    const timer = setTimeout(() => go(INTRO), entranceDuration + 160);
    return () => clearTimeout(timer);
  }, [entering]);
  const close = () => (menu ? setMenu(false) : go(index));
  useEffect(() => {
    if (popup) dialog.current.showModal();
    else dialog.current.close();
  }, [popup]);
  useEffect(() => {
    const sync = () => {
      setJourney(null);
      setEntering(false);
      setMenu(false);
      setPage(route());
    };
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  useEffect(() => {
    if (popup || entering || journey) return;
    let y;
    let lastWheel = -Infinity;
    function move(direction) {
      if (home && direction > 0) enter();
      else go(index + direction);
    }
    function wheel(e) {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.max(3, Math.abs(e.deltaX)))
        return;
      const now = performance.now();
      const continuing = now - lastWheel < 115;
      lastWheel = now;
      if (now < lock.current || continuing) return;
      move(Math.sign(e.deltaY));
      lock.current = performance.now() + 900;
    }
    function keys(e) {
      if (e.altKey || e.metaKey || e.ctrlKey || e.repeat) return;
      if (['ArrowDown', 'ArrowRight', 'PageDown'].includes(e.key)) move(1);
      if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) move(-1);
      if (['Escape', 'Home'].includes(e.key)) go(FRONT);
      if (e.key === 'Enter' && document.activeElement === document.body)
        home ? enter() : index === INTRO ? go(0) : visit(index, true);
    }
    function swipe(e) {
      const delta = y - e.changedTouches[0].clientY;
      if (Math.abs(delta) > 48) move(Math.sign(delta));
    }
    function start(e) {
      y = e.touches[0].clientY;
    }
    const events = { wheel, keydown: keys, touchstart: start, touchend: swipe };
    for (const [type, handler] of Object.entries(events))
      window.addEventListener(type, handler);
    return () => {
      for (const [type, handler] of Object.entries(events))
        window.removeEventListener(type, handler);
    };
  }, [index, popup, entering, journey]);
  return (
    <div
      ref={viewport}
      className={
        'book ' +
        (home ? 'front' : 'inside') +
        (entering ? ' entering' : '') +
        (journey ? ' traveling' : '') +
        (journey?.approach ? ' approach' : '')
      }
      style={{
        '--entrance-duration': entranceDuration + 'ms',
        '--room-duration': roomDuration + 'ms',
        '--corridor-duration': corridorDuration + 'ms',
      }}
    >
      <header>
        <button className="mark" aria-label="Home" onClick={() => go(FRONT)}>
          <span aria-hidden="true" className="mark-icon">
            ◉
          </span>{' '}
          Mohana / Orbit
        </button>
        <Sound />
        <button
          onClick={() => {
            setEntering(false);
            setJourney(null);
            setMenu(true);
          }}
        >
          Mission map <Icon name="menu" />
        </button>
      </header>
      {home && (
        <footer className="cover-meta">
          <span>Coimbatore, India</span>
          <a href="/Mohana_Krishnan_MV_Resume.pdf" download>
            Download résumé <Icon name="download" />
          </a>
        </footer>
      )}
      {(!home || entering) && (
        <Hall index={entering ? INTRO : index} rooms={rooms} go={visit} />
      )}
      {home && (
        <div
          className="cover-layer"
          onAnimationEnd={(event) => {
            if (entering && event.animationName === 'entrance-blend') go(INTRO);
          }}
        >
          <Cover enter={enter} showProjects={() => go(1, true)} />
        </div>
      )}
      <div className="motes" aria-hidden="true">
        {Array.from({ length: 32 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 37) % 101) + '%',
              top: ((i * 67) % 97) + '%',
              animationDelay: -i * 0.93 + 's',
              animationDuration: 6 + (i % 6) + 's',
            }}
          />
        ))}
      </div>
      {journey && (
        <div
          className="threshold"
          aria-hidden="true"
          onAnimationEnd={() => go(journey.i, true)}
        />
      )}
      <dialog
        className={menu ? 'contents' : 'reader'}
        ref={dialog}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
        aria-label={menu ? 'Menu' : rooms[index]}
      >
        <article key={menu ? 'menu' : index}>
          <button className="close" aria-label="Close" onClick={close}>
            ×
          </button>
          {menu ? (
            <nav>
              <h2>Mission map</h2>
              <button onClick={() => go(FRONT)}>Home</button>
              {rooms.map((label, i) => (
                <button key={label} onClick={() => go(i, true)}>
                  <small>0{i + 1}</small>
                  {label}
                </button>
              ))}
              <div className="social">
                {['github', 'linkedin', 'email'].map((name) => (
                  <a
                    key={name}
                    href={(name === 'email' ? 'mailto:' : '') + profile[name]}
                    aria-label={name}
                  >
                    <Icon name={name} />
                  </a>
                ))}
                <a href="/Mohana_Krishnan_MV_Resume.pdf" download>
                  Resume <Icon name="download" />
                </a>
              </div>
            </nav>
          ) : (
            open && (
              <Notes
                name={rooms[index]}
                index={index}
                next={() => go((index + 1) % rooms.length, true)}
                close={close}
              />
            )
          )}
        </article>
      </dialog>
    </div>
  );
}
