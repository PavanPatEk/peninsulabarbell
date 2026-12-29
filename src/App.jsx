import { useState, useEffect, useRef } from 'react';
import { SiInstagram } from 'react-icons/si';
import { FaMapMarkerAlt, FaEnvelope } from 'react-icons/fa';
import '@fontsource-variable/archivo/wdth.css';
import './App.css';

// Each photo has a small version for the page (name-small.webp) and a full one (name.webp)
const photos = [
  { name: 'dog1', w: 660, h: 880, alt: 'The gym mascot, a black puppy, sitting on a red 25 kg plate' },
  { name: 'Squat2', w: 1920, h: 1080, alt: 'A lifter at the bottom of a squat with spotters on both sides' },
  { name: 'group1', w: 1915, h: 1077, alt: 'Three members smiling in front of the graffiti wall' },
  { name: 'groupdeadlifting', w: 1915, h: 1077, alt: 'Members watching a deadlift' },
  { name: 'gym2', w: 480, h: 640, alt: 'A red 25 kg Peninsula Barbell plate on a bar' },
  { name: 'gym1', w: 781, h: 799, alt: 'The gym floor from above, with racks, benches and a graffiti wall' },
  { name: 'Squat1', w: 1024, h: 1365, alt: 'A lifter getting ready to squat with two spotters' },
];

const memberships = [
  { name: 'Day pass', price: '$25', note: 'By appointment only' },
  { name: '1 month', price: '$130', note: '$115 a month with autopay (2-month minimum)' },
  { name: '6 months', price: '$650', note: 'About $108 a month. Paid in full, no setup fees' },
  { name: '12 months', price: '$1,180', note: 'About $98 a month. Paid in full', best: true },
];

const EMAIL = 'adrianggar1@gmail.com';
const INSTAGRAM_DM = 'https://ig.me/m/peninsulabarbellssf';
// The gym's own Google Maps profile, by its Google place ID, so it never opens just the building
const GOOGLE_MAPS = 'https://www.google.com/maps/search/?api=1&query=Peninsula%20Barbell&query_place_id=ChIJq2wZtn15j4ARNSQltxD6em4';

// Phones open their own mail app. Computers open Gmail. The message is already started either way.
const onPhone = window.matchMedia('(pointer: coarse)').matches;
function email(subject, body) {
  const s = encodeURIComponent(subject), b = encodeURIComponent(body);
  return onPhone
    ? { href: `mailto:${EMAIL}?subject=${s}&body=${b}` }
    : { href: `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}&su=${s}&body=${b}`, target: '_blank', rel: 'noopener noreferrer' };
}
const dayPass = email('Day pass', "Hi! I'd like to book a day pass.\n\nDay and time that work for me: ");
const join = email('Membership', "Hi! I'd like to join Peninsula Barbell.\n\nMembership I want: ");
const question = email('Question about the gym', 'Hi! ');

// Full-screen photos: swipe on a phone, arrows or arrow keys on a computer
function PhotoViewer({ start, onClose }) {
  const dialog = useRef(null);
  const strip = useRef(null);

  useEffect(() => {
    const d = dialog.current;
    d.showModal();
    strip.current.scrollTo({ left: start * strip.current.clientWidth, behavior: 'instant' });
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = '';
      d.close();
    };
  }, [start]);

  const move = (step) => {
    const s = strip.current;
    const next = (Math.round(s.scrollLeft / s.clientWidth) + step + photos.length) % photos.length;
    s.scrollTo({ left: next * s.clientWidth });
  };

  const onKeyDown = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    move(e.key === 'ArrowRight' ? 1 : -1);
  };

  return (
    <dialog ref={dialog} className="viewer" aria-label="Gym photos" onCancel={onClose} onKeyDown={onKeyDown}>
      <div className="viewer-strip" ref={strip}>
        {photos.map((p) => (
          <div className="viewer-slide" key={p.name} onClick={onClose}>
            <img src={`/${p.name}.webp`} alt={p.alt} width={p.w} height={p.h} loading="lazy" onClick={(e) => e.stopPropagation()} />
          </div>
        ))}
      </div>
      <button className="viewer-button close" onClick={onClose} aria-label="Close photos">✕</button>
      <button className="viewer-button prev" onClick={() => move(-1)} aria-label="Previous photo">❮</button>
      <button className="viewer-button next" onClick={() => move(1)} aria-label="Next photo">❯</button>
    </dialog>
  );
}

// The map comes from Google, so it needs internet. Without it, show a note in its place.
function GymMap() {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);
  if (!online) return <p className="map no-map">You're offline. The map will show when you're back online.</p>;
  return (
    <iframe className="map" title="Map to Peninsula Barbell" loading="lazy" allowFullScreen src="https://maps.google.com/maps?cid=7960950241029858357&hl=en&z=15&output=embed"></iframe>
  );
}

function App() {
  const [openPhoto, setOpenPhoto] = useState(null);

  return (
    <>
      <main>
        <section className="hero">
          <picture>
            <source media="(min-width: 700px)" srcSet="/hero-wide.webp?v=2" />
            <img className="hero-photo" src="/hero-phone.webp" alt="" fetchPriority="high" />
          </picture>
          <img src="/patch.webp" alt="Peninsula Barbell logo" className="hero-logo" width="400" height="400" />
          <div className="hero-content">
            <h1>Hit your PB's @ Peninsula Barbell</h1>
            <p>Private powerlifting gym in South San Francisco with 24/7 access.</p>
            <div className="buttons">
              <a {...dayPass} className="button red">Book a $25 day pass</a>
              <a href="#prices" className="button">See prices</a>
            </div>
          </div>
        </section>

        <section className="section" id="prices">
          <h2>Prices</h2>
          <ul className="prices">
            {memberships.map((m) => (
              <li key={m.name} className={m.best ? 'best' : undefined}>
                <h3>{m.name}{m.best && <span className="tag">Best value</span>}</h3>
                <strong>{m.price}</strong>
                <p>{m.note}</p>
              </li>
            ))}
          </ul>
          <p className="discounts">Students, military, and duos signing up together get a discount.</p>
          <div className="buttons">
            <a href={INSTAGRAM_DM} target="_blank" rel="noreferrer" className="button red">Message us on Instagram</a>
            <a {...join} className="button">Email us to join</a>
          </div>
        </section>

        <section className="photos">
          <h2>Inside the gym</h2>
          <p>Members train and compete together, and the gym hosts events like The Cook Out, a mock powerlifting meet held in July 2026.</p>
          <div className="gallery">
            {photos.map((p, i) => (
              <button key={p.name} className="photo" onClick={() => setOpenPhoto(i)} aria-label={`Open photo: ${p.alt}`}>
                <img src={`/${p.name}-small.webp`} alt="" width={p.w} height={p.h} loading="lazy" decoding="async" />
              </button>
            ))}
          </div>
          {openPhoto !== null && <PhotoViewer start={openPhoto} onClose={() => setOpenPhoto(null)} />}
        </section>

        <section className="section visit">
          <div>
            <h2>Find us</h2>
            <address>233 S Maple Ave #39<br />South San Francisco, CA 94080</address>
            <div className="links">
              <a href={GOOGLE_MAPS} target="_blank" rel="noreferrer"><FaMapMarkerAlt aria-hidden="true" />Get directions</a>
              <a {...question}><FaEnvelope aria-hidden="true" />Ask a question</a>
              <a href="https://instagram.com/peninsulabarbellssf" target="_blank" rel="noreferrer"><SiInstagram aria-hidden="true" />@peninsulabarbellssf</a>
            </div>
          </div>
          <GymMap />
        </section>
      </main>

      <footer>© Peninsula Barbell SSF. All rights reserved. <span>Website created by Pavan</span></footer>
    </>
  );
}

export default App;
