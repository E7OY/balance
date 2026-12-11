import { useEffect, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  MoveHorizontal,
} from 'lucide-react';

const CARD_ARTWORK = [
  { src: '/campaign/card-eth.jpg', name: 'Ethereum', detail: 'Edición virtual · ETH', shape: 'portrait' },
  { src: '/campaign/card-btc.jpg', name: 'Bitcoin', detail: 'Edición virtual · BTC', shape: 'portrait' },
  { src: '/campaign/card-doge-vertical.jpg', name: 'Dogecoin', detail: 'Edición virtual · DOGE', shape: 'portrait' },
];

const WalletMetalCard = ({ frozen = false, showStatus = true }) => (
  <div
    className={`wl-metal-card${frozen ? ' wl-metal-card--frozen' : ''}`}
    role="img"
    aria-label={frozen ? 'Tarjeta Wallet Metal congelada' : 'Tarjeta Wallet Metal'}
  >
    <div className="wl-metal-card-top">
      <span>Wallet Metal</span>
      <strong>•••• €</strong>
    </div>
    <div className="wl-metal-card-bottom">
      {showStatus && <span>{frozen ? 'Tarjeta congelada' : '14 acabados Metal'}</span>}
      <strong>VISA</strong>
    </div>
    {frozen && <div className="wl-frost-overlay" aria-hidden="true" />}
  </div>
);

const WalletFrozenCompare = () => {
  const [frostPosition, setFrostPosition] = useState(50);

  return (
    <div className="wl-compare-wrap">
      <div className="wl-card-comparison">
        <WalletMetalCard showStatus={false} />
        <div
          className="wl-compare-frozen"
          style={{ clipPath: `inset(0 0 0 ${100 - frostPosition}% round 22px)` }}
          aria-hidden="true"
        >
          <WalletMetalCard frozen showStatus={false} />
        </div>
        <div className="wl-compare-divider" style={{ left: `${frostPosition}%` }} aria-hidden="true">
          <MoveHorizontal size={17} strokeWidth={2} />
        </div>
        <input
          className="wl-compare-range"
          type="range"
          min="0"
          max="100"
          value={frostPosition}
          onChange={(event) => setFrostPosition(Number(event.target.value))}
          aria-label="Comparar la tarjeta Metal con la tarjeta congelada"
          aria-valuetext={`${frostPosition}% de tarjeta congelada`}
        />
      </div>
      <div className="wl-compare-labels" aria-hidden="true">
        <span>Metal</span>
        <span>Congelada</span>
      </div>
    </div>
  );
};

const WalletLandingPage = ({ onEnterApp }) => {
  const landingRef = useRef(null);
  const cardsRef = useRef(null);
  const cardRefs = useRef([]);
  const [activeCard, setActiveCard] = useState(0);

  useEffect(() => {
    const revealItems = landingRef.current?.querySelectorAll('[data-reveal]') ?? [];
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach((item) => item.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        currentObserver.unobserve(entry.target);
      });
    }, { threshold: 0.14 });

    revealItems.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  const handleCardsScroll = () => {
    const track = cardsRef.current;
    if (!track) return;
    const center = track.scrollLeft + track.clientWidth / 2;
    let nearestIndex = 0;
    let nearestDistance = Infinity;

    cardRefs.current.forEach((card, index) => {
      if (!card) return;
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const distance = Math.abs(center - cardCenter);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });
    setActiveCard(nearestIndex);
  };

  const goToCard = (index) => {
    cardRefs.current[index]?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'nearest',
      inline: 'center',
    });
  };

  const handleCardPointerMove = (event) => {
    if (event.pointerType === 'touch') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    event.currentTarget.style.setProperty('--tilt-x', `${(0.5 - y) * 5}deg`);
    event.currentTarget.style.setProperty('--tilt-y', `${(x - 0.5) * 5}deg`);
  };

  const resetCardTilt = (event) => {
    event.currentTarget.style.setProperty('--tilt-x', '0deg');
    event.currentTarget.style.setProperty('--tilt-y', '0deg');
  };

  return (
    <div className="wl-landing" ref={landingRef}>
      <style>{`
        .wl-landing {
          --wl-white: #fff;
          --wl-ink: #111827;
          --wl-muted: rgba(255,255,255,.62);
          width: 100%;
          overflow: clip;
          background: #000;
          color: var(--wl-white);
          font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif;
          font-size: 15px;
          font-weight: 400;
          line-height: 1.5;
          -webkit-font-smoothing: antialiased;
          text-rendering: optimizeLegibility;
        }
        .wl-landing *, .wl-landing *::before, .wl-landing *::after { box-sizing: border-box; }
        .wl-landing a { color: inherit; text-decoration: none; }
        .wl-landing button { font: inherit; }
        .wl-shell { width: min(1160px, calc(100% - 64px)); margin-inline: auto; }
        .wl-nav {
          position: fixed;
          z-index: 20;
          top: 18px;
          left: 50%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: min(1160px, calc(100% - 40px));
          min-height: 62px;
          padding: 8px 10px 8px 22px;
          border: 1px solid rgba(255,255,255,.18);
          border-radius: 999px;
          background: rgba(13,14,17,.64);
          backdrop-filter: blur(28px) saturate(190%);
          -webkit-backdrop-filter: blur(28px) saturate(190%);
          transform: translateX(-50%);
        }
        .wl-brand { font-size: 20px; font-weight: 700; letter-spacing: -.055em; }
        .wl-nav-links { display: flex; align-items: center; gap: clamp(18px, 2.5vw, 34px); }
        .wl-nav-links a { color: rgba(255,255,255,.75); font-size: 12px; transition: color .2s ease; }
        .wl-nav-links a:hover { color: #fff; }
        .wl-nav-cta, .wl-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          min-height: 44px;
          padding: 0 19px;
          border: 1px solid transparent;
          border-radius: 999px;
          background: #fff;
          color: #101114 !important;
          font-size: 12px;
          font-weight: 600;
          white-space: nowrap;
          cursor: pointer;
          transition: transform .25s ease, background .25s ease, border-color .25s ease;
        }
        .wl-nav-cta:hover, .wl-button:hover { transform: translateY(-2px); }
        .wl-button--glass {
          border-color: rgba(255,255,255,.4);
          background: rgba(255,255,255,.1);
          color: #fff !important;
          backdrop-filter: blur(12px);
        }
        .wl-section-dark { background: #000; }
        .wl-hero {
          position: relative;
          display: flex;
          align-items: flex-end;
          min-height: 620px;
          height: 88vh;
          max-height: 1000px;
          margin: 12px 12px 0;
          padding: 150px clamp(24px, 4vw, 56px) 36px;
          border-radius: 28px;
          isolation: isolate;
        }
        .wl-hero-image, .wl-hero-shade { position: absolute; z-index: -1; inset: 0; width: 100%; height: 100%; }
        .wl-hero-image { object-fit: cover; object-position: center; }
        .wl-hero-shade { background: linear-gradient(180deg, rgba(0,0,0,.18) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,.82) 100%); }
        .wl-hero-content { width: min(520px, 100%); }
        .wl-hero-heading { margin: 0 0 12px; font-size: clamp(36px, 4.2vw, 54px); font-weight: 700; letter-spacing: -.055em; line-height: .96; }
        .wl-pill {
          display: inline-flex;
          align-items: center;
          min-height: 27px;
          padding: 4px 11px;
          border: 1px solid rgba(255,255,255,.28);
          border-radius: 999px;
          color: rgba(255,255,255,.9);
          font-size: 10px;
          letter-spacing: .08em;
          line-height: 1;
          text-transform: uppercase;
        }
        .wl-display {
          margin: 0;
          font-size: clamp(52px, 8.2vw, 104px);
          font-weight: 750;
          letter-spacing: -.06em;
          line-height: .94;
        }
        .wl-hero-description { max-width: 450px; margin: 0 0 18px; color: rgba(255,255,255,.92); font-size: 14px; line-height: 1.55; }
        .wl-actions { display: flex; flex-wrap: wrap; gap: 10px; }
        .wl-editorial-band { padding: 36px 0 44px; border-bottom: 1px solid rgba(255,255,255,.12); }
        .wl-editorial-grid { display: grid; grid-template-columns: 1fr 1.2fr 1fr; align-items: start; gap: 42px; }
        .wl-wordmark { margin: -5px 0 0; font-size: clamp(34px, 4vw, 54px); font-weight: 650; letter-spacing: -.07em; line-height: 1; }
        .wl-wordmark sup { margin-left: 7px; color: rgba(255,255,255,.58); font-size: 11px; font-weight: 400; letter-spacing: 0; vertical-align: top; }
        .wl-chips { display: flex; flex-wrap: wrap; gap: 7px; padding-top: 5px; }
        .wl-chip { padding: 7px 10px; border: 1px solid rgba(255,255,255,.22); border-radius: 999px; color: rgba(255,255,255,.75); font-size: 9px; letter-spacing: .08em; }
        .wl-editorial-copy { max-width: 330px; margin: 0; color: rgba(255,255,255,.64); font-size: 12px; line-height: 1.7; }
        .wl-light { overflow: hidden; background: #fff; color: var(--wl-ink); }
        .wl-meta-row { display: grid; grid-template-columns: 1fr 1fr 1fr; padding-top: 35px; color: #252831; font-size: 11px; }
        .wl-meta-row span:nth-child(2) { text-align: center; }
        .wl-meta-row span:nth-child(3) { text-align: right; }
        .wl-about-grid { display: grid; grid-template-columns: .82fr 1.18fr; align-items: center; gap: clamp(44px, 8vw, 112px); padding-top: 95px; }
        .wl-eyebrow { margin: 0 0 17px; color: #737782; font-size: 10px; letter-spacing: .12em; text-transform: uppercase; }
        .wl-about-title, .wl-section-title {
          margin: 0;
          font-size: clamp(42px, 6vw, 74px);
          font-weight: 700;
          letter-spacing: -.055em;
          line-height: .98;
        }
        .wl-about-copy { max-width: 430px; margin: 22px 0 0; color: #525762; font-size: 14px; line-height: 1.8; }
        .wl-metrics { display: grid; gap: 14px; margin: 31px 0 0; padding: 0; list-style: none; }
        .wl-metrics li { display: flex; align-items: baseline; gap: 12px; color: #30343c; font-size: 12px; }
        .wl-metrics li::before { width: 5px; height: 5px; flex: 0 0 5px; border-radius: 50%; background: #111827; content: ''; }
        .wl-metal-stage { display: grid; min-height: 430px; padding: 48px; place-items: center; background: transparent; perspective: 1100px; }
        .wl-metal-card { position: relative; display: flex; width: min(100%, 470px); aspect-ratio: 1.65 / 1; flex-direction: column; justify-content: space-between; overflow: hidden; padding: 20px; border: 0; border-radius: 22px; background: linear-gradient(155deg, #686D78 0%, #3E424B 52%, #22242A 100%); box-shadow: 0 10px 22px rgba(15,23,42,.14); color: #fff; }
        .wl-metal-card::before { position: absolute; z-index: 1; inset: 0; border-radius: inherit; background: repeating-linear-gradient(90deg, transparent 0 2px, rgba(0,0,0,.05) 2px 3px, transparent 3px 4px); box-shadow: inset 0 1px 0 rgba(255,255,255,.16), inset 0 -1px 0 rgba(0,0,0,.14); content: ''; opacity: .5; pointer-events: none; }
        .wl-metal-card-top, .wl-metal-card-bottom { position: relative; z-index: 3; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
        .wl-metal-card-top { font-size: 14px; font-weight: 600; }
        .wl-metal-card-top strong { font-size: 18px; font-weight: 700; }
        .wl-metal-card-bottom { font-size: 12px; opacity: .85; }
        .wl-metal-card-bottom strong { font-size: 16px; font-style: italic; font-weight: 800; }
        .wl-metal-stage > .wl-metal-card:not(.wl-metal-card--frozen) { transform: perspective(1100px) rotateY(-9deg) rotateX(3deg) rotateZ(-5deg); box-shadow: 0 34px 46px -24px rgba(15,23,42,.48), 0 16px 24px rgba(15,23,42,.2); transition: transform .3s cubic-bezier(.22,1,.36,1), box-shadow .3s cubic-bezier(.22,1,.36,1); }
        .wl-metal-stage:hover > .wl-metal-card:not(.wl-metal-card--frozen) { transform: perspective(1100px) rotateY(-5deg) rotateX(1deg) rotateZ(-2deg) translateY(-5px); box-shadow: 0 40px 52px -25px rgba(15,23,42,.5), 0 18px 26px rgba(15,23,42,.23); }
        .wl-frost-overlay { position: absolute; z-index: 2; inset: 0; border-radius: inherit; background: url("/crystal.jpeg") center / cover no-repeat; filter: grayscale(1) contrast(1.08); opacity: .72; mix-blend-mode: screen; backdrop-filter: blur(2px) saturate(80%); -webkit-backdrop-filter: blur(2px) saturate(80%); pointer-events: none; }
        .wl-base-word { overflow: hidden; margin: 55px 0 -7.5vw; color: #e5e7eb; font-size: clamp(96px, 20vw, 260px); font-weight: 700; letter-spacing: -.085em; line-height: .85; filter: blur(1.5px); white-space: nowrap; user-select: none; }
        .wl-showcase { padding: 120px 0 126px; }
        .wl-section-heading { display: flex; align-items: end; justify-content: space-between; gap: 30px; margin-bottom: 43px; }
        .wl-section-title { max-width: 680px; }
        .wl-section-intro { max-width: 290px; margin: 0 0 5px; color: rgba(255,255,255,.55); font-size: 13px; line-height: 1.7; }
        .wl-frozen-feature { display: grid; justify-items: center; padding-top: 8px; }
        .wl-compare-wrap { width: min(100%, 520px); }
        .wl-card-comparison { position: relative; width: 100%; aspect-ratio: 1.65 / 1; border-radius: 22px; }
        .wl-card-comparison > .wl-metal-card, .wl-compare-frozen .wl-metal-card { position: absolute; inset: 0; width: 100%; height: 100%; max-width: none; aspect-ratio: auto; box-shadow: 0 22px 40px rgba(0,0,0,.35); }
        .wl-compare-frozen { position: absolute; z-index: 1; inset: 0; border-radius: inherit; pointer-events: none; }
        .wl-compare-divider { position: absolute; z-index: 3; top: 0; bottom: 0; display: grid; width: 2px; place-items: center; background: rgba(255,255,255,.96); box-shadow: 0 0 12px rgba(0,0,0,.55); pointer-events: none; transform: translateX(-50%); }
        .wl-compare-divider svg { width: 38px; height: 38px; padding: 9px; overflow: visible; border: 1px solid rgba(255,255,255,.88); border-radius: 50%; background: #101114; color: #fff; }
        .wl-compare-range { position: absolute; z-index: 4; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: ew-resize; }
        .wl-compare-range::-webkit-slider-runnable-track { width: 100%; height: 100%; background: transparent; }
        .wl-compare-range::-webkit-slider-thumb { width: 100%; height: 100%; border: 0; border-radius: 22px; -webkit-appearance: none; }
        .wl-compare-range::-moz-range-track, .wl-compare-range::-moz-range-thumb { width: 100%; height: 100%; border: 0; border-radius: 22px; background: transparent; }
        .wl-compare-range:focus-visible { opacity: .12; outline: 3px solid #fff; outline-offset: 4px; }
        .wl-compare-labels { display: flex; justify-content: space-between; margin-top: 13px; color: rgba(255,255,255,.62); font-size: 12px; }
        .wl-cards-section { padding: 110px 0 100px; background: #07080b; }
        .wl-cards-heading { display: flex; align-items: end; justify-content: space-between; gap: 28px; margin-bottom: 40px; }
        .wl-cards-heading p { max-width: 310px; margin: 0; color: rgba(255,255,255,.58); font-size: 13px; line-height: 1.7; }
        .wl-card-track { display: flex; gap: 20px; overflow-x: auto; margin: 0 calc((min(1160px, 100vw - 64px) - 100vw) / 2); padding: 12px max(32px, calc((100vw - 1160px) / 2)) 26px; scroll-snap-type: x mandatory; scroll-padding-inline: max(32px, calc((100vw - 1160px) / 2)); scrollbar-width: none; -webkit-overflow-scrolling: touch; }
        .wl-card-track::-webkit-scrollbar { display: none; }
        .wl-card-slide { flex: 0 0 clamp(230px, 24vw, 292px); scroll-snap-align: center; }
        .wl-card-art { --tilt-x: 0deg; --tilt-y: 0deg; overflow: hidden; border: 1px solid rgba(255,255,255,.12); border-radius: 22px; background: #111318; transform: perspective(1000px) rotateX(var(--tilt-x)) rotateY(var(--tilt-y)); transition: transform .25s ease, border-color .25s ease; }
        .wl-card-art:hover { border-color: rgba(255,255,255,.34); }
        .wl-card-art img { display: block; width: 100%; height: 100%; object-fit: cover; }
        .wl-card-art--portrait { aspect-ratio: 2 / 3; }
        .wl-card-caption { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 2px 0; }
        .wl-card-caption strong { display: block; font-size: 14px; font-weight: 550; letter-spacing: -.02em; }
        .wl-card-caption span { display: block; margin-top: 4px; color: rgba(255,255,255,.48); font-size: 10px; }
        .wl-card-dots { display: flex; justify-content: center; gap: 12px; margin-top: 20px; }
        .wl-card-dot { display: grid; width: 22px; height: 22px; padding: 0; place-items: center; border: 1px solid transparent; border-radius: 50%; background: transparent; cursor: pointer; }
        .wl-card-dot::after { width: 7px; height: 7px; border-radius: 50%; background: rgba(255,255,255,.42); content: ''; transition: background .2s ease, transform .2s ease; }
        .wl-card-dot[aria-current="true"] { border-color: rgba(255,255,255,.68); }
        .wl-card-dot[aria-current="true"]::after { background: #fff; transform: scale(1.15); }
        .wl-footer { position: relative; padding: 92px 0 34px; background: #000; }
        .wl-footer-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 30px; }
        .wl-specimen { margin: -35px 0 0; font-size: clamp(110px, 17vw, 220px); font-weight: 700; letter-spacing: -.1em; line-height: .86; }
        .wl-footer-cta { padding-top: 34px; text-align: center; }
        .wl-footer-cta h2 { margin: 0 0 24px; font-size: clamp(32px, 5vw, 60px); font-weight: 650; letter-spacing: -.06em; line-height: 1; }
        .wl-footer-bottom { display: flex; align-items: center; justify-content: space-between; gap: 20px; margin-top: 82px; padding-top: 20px; border-top: 1px solid rgba(255,255,255,.15); color: rgba(255,255,255,.47); font-size: 10px; }
        .wl-footer-links { display: flex; flex-wrap: wrap; gap: 24px; }
        .wl-reveal { opacity: 0; transform: translate3d(0,24px,0); transition: opacity .8s cubic-bezier(.22,1,.36,1), transform .8s cubic-bezier(.22,1,.36,1); }
        .wl-reveal.is-visible { opacity: 1; transform: translate3d(0,0,0); }
        .wl-landing :focus-visible { outline: 2px solid currentColor; outline-offset: 4px; }
        @media (max-width: 760px) {
          .wl-shell { width: calc(100% - 40px); }
          .wl-nav { top: 12px; width: calc(100% - 24px); min-height: 56px; padding-left: 17px; }
          .wl-brand { font-size: 18px; }
          .wl-nav-links { gap: 17px; }
          .wl-nav-links a { display: none; }
          .wl-nav-links a[href="#compartidas"] { display: inline; }
          .wl-nav-cta { min-height: 40px; padding-inline: 15px; font-size: 11px; }
          .wl-hero { min-height: 580px; height: 78vh; margin: 8px 8px 0; padding: 120px 22px 28px; border-radius: 28px; }
          .wl-hero-image { object-position: 57% center; }
          .wl-hero-content { width: min(500px, 100%); }
          .wl-hero-heading { max-width: 330px; font-size: clamp(34px, 8.5vw, 42px); }
          .wl-hero-description { max-width: 390px; }
          .wl-editorial-band { padding: 30px 0 35px; }
          .wl-editorial-grid { grid-template-columns: 1fr 1fr; gap: 20px; }
          .wl-editorial-copy { grid-column: 1 / -1; max-width: 470px; }
          .wl-meta-row { padding-top: 25px; font-size: 10px; }
          .wl-about-grid { grid-template-columns: 1fr; gap: 38px; padding-top: 67px; }
          .wl-about-copy { max-width: 580px; }
          .wl-metal-stage { min-height: 320px; padding: 32px 20px; }
          .wl-base-word { margin-top: 42px; }
          .wl-showcase { padding: 82px 0 88px; }
          .wl-section-heading, .wl-cards-heading { align-items: flex-start; flex-direction: column; gap: 15px; margin-bottom: 30px; }
          .wl-section-title { font-size: clamp(42px, 10vw, 62px); }
          .wl-compare-wrap { width: min(100%, 390px); }
          .wl-metal-stage > .wl-metal-card:not(.wl-metal-card--frozen) { transform: perspective(900px) rotateY(-5deg) rotateX(2deg) rotateZ(-4deg); }
          .wl-cards-section { padding: 80px 0 75px; }
          .wl-card-track { gap: 14px; margin-inline: -20px; padding-inline: 20px; scroll-padding-inline: 20px; }
          .wl-card-slide { flex-basis: min(72vw, 286px); }
          .wl-footer { padding-top: 72px; }
          .wl-footer-top { align-items: center; flex-direction: column; }
          .wl-specimen { align-self: flex-start; margin: 0; }
          .wl-footer-cta { padding-top: 5px; }
          .wl-footer-bottom { align-items: flex-start; flex-direction: column; margin-top: 55px; }
        }
        @media (max-width: 420px) {
          .wl-actions { align-items: stretch; flex-direction: column; max-width: 285px; }
          .wl-actions .wl-button { width: 100%; }
          .wl-card-track { padding-right: 20px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .wl-landing *, .wl-landing *::before, .wl-landing *::after { scroll-behavior: auto !important; transition-duration: .01ms !important; animation-duration: .01ms !important; }
          .wl-reveal { opacity: 1; transform: none; }
        }
      `}</style>

      <nav className="wl-nav" aria-label="Navegación de Wallet">
        <a className="wl-brand" href="#invierno" aria-label="Wallet, inicio">Wallet</a>
        <div className="wl-nav-links">
          <a href="#invierno">Invierno</a>
          <a href="#metal">Metal</a>
          <a href="#tarjetas">Tarjetas</a>
          <a href="#compartidas">Compartidas</a>
        </div>
        <button className="wl-nav-cta" type="button" onClick={() => onEnterApp?.()}>
          Abrir Wallet <ArrowUpRight size={14} strokeWidth={1.8} />
        </button>
      </nav>

      <main>
        <section className="wl-hero wl-section-dark" id="invierno" aria-label="Campaña de invierno Wallet">
          <img
            className="wl-hero-image"
            src="/campaign/hero-winter-ski.jpg"
            alt="Dos esquiadores en los Alpes muestran su tarjeta Wallet Metal"
            fetchPriority="high"
          />
          <div className="wl-hero-shade" />
          <div className="wl-hero-content wl-reveal" data-reveal>
            <h1 className="wl-hero-heading">El viaje, más fácil.</h1>
            <p className="wl-hero-description">
              Forfait, refugio y après-ski. Todo el grupo, en la misma cuenta.
            </p>
            <div className="wl-actions">
              <button className="wl-button" type="button" onClick={() => onEnterApp?.()}>
                Abrir cuenta compartida <ArrowRight size={15} />
              </button>
              <a className="wl-button wl-button--glass" href="#compartidas">Explorar campaña</a>
            </div>
          </div>
        </section>

        <section className="wl-editorial-band" aria-label="Wallet, concepto visual 2026">
          <div className="wl-shell wl-editorial-grid wl-reveal" data-reveal>
            <p className="wl-wordmark">Wallet<sup>2026</sup></p>
            <div className="wl-chips" aria-label="Ediciones">
              <span className="wl-chip">Visual concept</span>
              <span className="wl-chip">Shared spaces</span>
              <span className="wl-chip">Metal edition</span>
            </div>
            <p className="wl-editorial-copy">
              Cuentas en grupo, control mensual y tarjetas personalizables. Todo claro, sin comisiones ocultas.
            </p>
          </div>
        </section>

        <section className="wl-light" id="metal" aria-labelledby="wl-about-title">
          <div className="wl-shell">
            <div className="wl-meta-row" aria-label="Sobre Wallet">
              <span>Sobre Wallet</span>
              <span>Desde 2026</span>
              <span>Control</span>
            </div>
            <div className="wl-about-grid">
              <div className="wl-reveal" data-reveal>
                <p className="wl-eyebrow">Una nueva forma de llevarlo</p>
                <h2 className="wl-about-title" id="wl-about-title">Diseñada para<br />sentirse sencilla.</h2>
                <p className="wl-about-copy">
                  Precisión en cada movimiento. Privacidad cuando la necesitas: oculta tus importes con un toque.
                  Elige una cartera de piel clásica, cristal moderno o el tacto sólido de Wallet Metal.
                </p>
                <ul className="wl-metrics">
                  <li>0 € de comisión entre amigos</li>
                  <li>Sincronización instantánea</li>
                  <li>14 acabados Metal</li>
                </ul>
              </div>
              <div className="wl-metal-stage wl-reveal" data-reveal>
                <WalletMetalCard />
              </div>
            </div>
            <div className="wl-base-word" aria-hidden="true">Wallet</div>
          </div>
        </section>

        <section className="wl-section-dark wl-showcase" id="compartidas" aria-labelledby="wl-shared-title">
          <div className="wl-shell">
            <div className="wl-section-heading wl-reveal" data-reveal>
              <div>
                <p className="wl-eyebrow">En la montaña y en todas partes</p>
                <h2 className="wl-section-title" id="wl-shared-title">El plan es de todos.<br />El control, también.</h2>
              </div>
              <p className="wl-section-intro">
                Una cuenta para cada plan compartido. Cada gasto, siempre a la vista.
              </p>
            </div>
            <div className="wl-frozen-feature wl-reveal" data-reveal>
              <WalletFrozenCompare />
            </div>
          </div>
        </section>

        <section className="wl-cards-section" id="tarjetas" aria-labelledby="wl-cards-title">
          <div className="wl-shell">
            <div className="wl-cards-heading wl-reveal" data-reveal>
              <div>
                <p className="wl-eyebrow">Virtual & crypto</p>
                <h2 className="wl-section-title" id="wl-cards-title">Tu cartera.<br />A tu manera.</h2>
              </div>
              <p>Diseños para cada activo. Desliza para descubrir la colección.</p>
            </div>
          </div>
          <div
            className="wl-card-track"
            ref={cardsRef}
            onScroll={handleCardsScroll}
            aria-label="Colección de tarjetas Wallet"
          >
            {CARD_ARTWORK.map((card, index) => (
              <article className="wl-card-slide" key={`${card.name}-${card.shape}`}>
                <div
                  className={`wl-card-art wl-card-art--${card.shape}`}
                  ref={(element) => { cardRefs.current[index] = element; }}
                  onPointerMove={handleCardPointerMove}
                  onPointerLeave={resetCardTilt}
                >
                  <img src={card.src} alt={`Tarjeta virtual ${card.name}`} loading="lazy" />
                </div>
                <div className="wl-card-caption">
                  <div>
                    <strong>{card.name}</strong>
                    <span>{card.detail}</span>
                  </div>
                  {index % 2 === 0 ? <ArrowUpRight size={17} /> : <ArrowDownRight size={17} />}
                </div>
              </article>
            ))}
          </div>
          <div className="wl-card-dots" role="group" aria-label="Seleccionar tarjeta">
            {CARD_ARTWORK.map((card, index) => (
              <button
                className="wl-card-dot"
                key={`${card.name}-dot-${index}`}
                type="button"
                aria-label={`Ver tarjeta ${index + 1}: ${card.name}`}
                aria-current={activeCard === index ? 'true' : undefined}
                onClick={() => goToCard(index)}
              />
            ))}
          </div>
        </section>
      </main>

      <footer className="wl-footer">
        <div className="wl-shell">
          <div className="wl-footer-top">
            <p className="wl-specimen" aria-label="Tipografía Inter">Aa</p>
            <div className="wl-footer-cta">
              <h2>Empieza hoy<br />con Wallet.</h2>
              <button className="wl-button" type="button" onClick={() => onEnterApp?.()}>
                Abrir Wallet <ArrowRight size={15} />
              </button>
            </div>
          </div>
          <div className="wl-footer-bottom">
            <a className="wl-brand" href="#invierno">Wallet</a>
            <div className="wl-footer-links">
              <a href="#metal">Sobre Wallet</a>
              <a href="#compartidas">Cuentas compartidas</a>
              <a href="#tarjetas">Tarjetas</a>
            </div>
            <span>© 2026 Wallet</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default WalletLandingPage;
