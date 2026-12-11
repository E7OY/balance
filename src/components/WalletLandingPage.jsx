import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Layers,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Users,
} from 'lucide-react';

/* Si guardaste alguna imagen con otro nombre en public/campaign/, ajústalo aquí */
const CAMPAIGN_ASSETS = {
  heroSki: '/campaign/hero-winter-ski.jpg',
  editorialHandMetal: '/campaign/editorial-wallet-metal.jpg',
  behanceWinterStrip: '/campaign/winter-behance-strip.jpg',
  cardEth: '/campaign/card-eth.jpg',
  cardBtc: '/campaign/card-btc.jpg',
  cardDogeVertical: '/campaign/card-doge-vertical.jpg',
  cardDogeHorizontal: '/campaign/card-doge-horizontal.jpg',
};

const METAL_FINISHES = [
  {
    id: 'metal-black',
    name: 'Metal · Black',
    tier: 'Acero cepillado oscuro',
    swatch: '#1F2127',
    bg: 'linear-gradient(155deg, #32353E 0%, #17181D 52%, #09090B 100%)',
  },
  {
    id: 'ultra-platinum',
    name: 'Ultra · Platinum',
    tier: 'Titanio satinado frío',
    swatch: '#CBD5E1',
    bg: 'linear-gradient(155deg, #E2E8F0 0%, #94A3B8 48%, #475569 100%)',
  },
  {
    id: 'metal-gold',
    name: 'Metal · Gold',
    tier: 'Champán anodizado',
    swatch: '#D5B87A',
    bg: 'linear-gradient(155deg, #E3C687 0%, #AA863E 52%, #6E521F 100%)',
  },
  {
    id: 'metal-space-grey',
    name: 'Metal · Space Grey',
    tier: 'Gris espacial mate',
    swatch: '#686D76',
    bg: 'linear-gradient(155deg, #6E7480 0%, #3F434C 52%, #202228 100%)',
  },
  {
    id: 'metal-rose',
    name: 'Metal · Rose',
    tier: 'Cobre rosa cepillado',
    swatch: '#E4B5AE',
    bg: 'linear-gradient(155deg, #E5B2AA 0%, #B0726B 52%, #76443F 100%)',
  },
];

const CRYPTO_CARDS = [
  {
    id: 'eth',
    src: CAMPAIGN_ASSETS.cardEth,
    name: 'Virtual · Ethereum',
    detail: 'Edición cristal · 0 % comisión de cambio',
    swatch: '#6F80FF',
    orientation: 'portrait',
  },
  {
    id: 'btc',
    src: CAMPAIGN_ASSETS.cardBtc,
    name: 'Virtual · Bitcoin',
    detail: 'Edición naranja · Pago instantáneo',
    swatch: '#F7931A',
    orientation: 'portrait',
  },
  {
    id: 'doge-v',
    src: CAMPAIGN_ASSETS.cardDogeVertical,
    name: 'Virtual · Doge Vertical',
    detail: 'Edición arena · Tarjeta vertical',
    swatch: '#DEC89E',
    orientation: 'portrait',
  },
];

const TRIP_EXPENSES = [
  { id: 1, title: "Forfaits Val d'Isère · 4 días", meta: 'Pagado por Álex · Hoy, 09:14', amount: '- 560,00 €', split: '140 € / pers.' },
  { id: 2, title: 'Refugio La Folie Douce', meta: 'Pagado por Sara · Ayer, 17:40', amount: '- 184,00 €', split: '46 € / pers.' },
  { id: 3, title: 'Bote común escapada', meta: 'Ingreso grupal · 4 miembros', amount: '+ 1.200,00 €', split: 'Sincronizado', positive: true },
];

const InteractiveVerticalMetalCard = ({ finish, frozen = false }) => {
  const cardRef = useRef(null);

  const handlePointerMove = (e) => {
    if (e.pointerType === 'touch' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    cardRef.current.style.setProperty('--rx', `${(0.5 - py) * 11}deg`);
    cardRef.current.style.setProperty('--ry', `${(px - 0.5) * 13}deg`);
    cardRef.current.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
    cardRef.current.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
  };

  const resetPointer = () => {
    if (!cardRef.current) return;
    cardRef.current.style.setProperty('--rx', '0deg');
    cardRef.current.style.setProperty('--ry', '0deg');
    cardRef.current.style.setProperty('--gx', '72%');
    cardRef.current.style.setProperty('--gy', '22%');
  };

  return (
    <div
      ref={cardRef}
      className={`wlp-vcard ${frozen ? 'is-frozen' : ''}`}
      style={{ background: finish.bg }}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      role="img"
      aria-label={`Tarjeta vertical Wallet ${finish.name}`}
    >
      <div className="wlp-vcard-grain" aria-hidden="true" />
      <div className="wlp-vcard-glare" aria-hidden="true" />
      {frozen && <div className="wlp-vcard-ice" aria-hidden="true" />}

      <span className="wlp-vcard-holder">WINTER EDITION</span>

      <div className="wlp-vcard-chip" aria-hidden="true">
        <span className="l1" />
        <span className="l2" />
        <span className="core" />
      </div>

      <span className="wlp-vcard-brand">Wallet</span>
      <span className="wlp-vcard-visa">VISA</span>
    </div>
  );
};

const WalletLandingPage = ({ onEnterApp }) => {
  const rootRef = useRef(null);
  const [collectionTab, setCollectionTab] = useState('crypto');
  const [selectedMetalIdx, setSelectedMetalIdx] = useState(0);
  const [selectedCryptoIdx, setSelectedCryptoIdx] = useState(0);
  const [isPreviewFrozen, setIsPreviewFrozen] = useState(false);

  useEffect(() => {
    const nodes = rootRef.current?.querySelectorAll('[data-wlp-reveal]') ?? [];
    if (!('IntersectionObserver' in window)) {
      nodes.forEach((n) => n.classList.add('is-in'));
      return undefined;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );

    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);

  const activeMetal = METAL_FINISHES[selectedMetalIdx] || METAL_FINISHES[0];
  const activeCrypto = CRYPTO_CARDS[selectedCryptoIdx] || CRYPTO_CARDS[0];

  return (
    <div className="wlp-root" ref={rootRef}>
      <style>{WLP_CSS}</style>

      {/* NAVBAR FLOTANTE LIQUID GLASS */}
      <header className="wlp-nav-wrap">
        <nav className="wlp-nav" aria-label="Principal">
          <a href="#top" className="wlp-logo">
            Wallet<span>2026</span>
          </a>

          <div className="wlp-nav-links">
            <a href="#campana">Winter</a>
            <a href="#metal">Wallet Metal</a>
            <a href="#showcase">Showcase</a>
            <a href="#coleccion">Colección</a>
          </div>

          <button type="button" className="wlp-cta-pill" onClick={() => onEnterApp?.()}>
            <span>Abrir Wallet</span>
            <ArrowUpRight size={15} strokeWidth={2.2} />
          </button>
        </nav>
      </header>

      <main id="top">
        {/* 1. CABECERA EDITORIAL + HERO PANORÁMICO 16:9 SIN PISAR EL TEXTO DE LA FOTO */}
        <section className="wlp-hero-section" id="campana">
          <div className="wlp-container">
            <div className="wlp-hero-topbar" data-wlp-reveal>
              <div className="wlp-pill-row">
                <span className="wlp-outline-pill">WINTER CAMPAIGN ’26</span>
                <span className="wlp-outline-pill">ESPACIOS COMPARTIDOS</span>
              </div>

              <p className="wlp-hero-kicker">
                Una sola cuenta sincronizada en tiempo real para todo el viaje. Sin hojas de cálculo ni cuentas pendientes al volver.
              </p>
            </div>

            <div className="wlp-hero-frame" data-wlp-reveal>
              <img
                src={CAMPAIGN_ASSETS.heroSki}
                alt="Campaña de invierno Wallet: Gastos en grupo, cero frío"
                className="wlp-hero-img"
                fetchPriority="high"
              />

              {/* Barra flotante inferior derecha que respeta el titular izquierdo de la imagen */}
              <div className="wlp-hero-dock">
                <div className="wlp-hero-dock-copy">
                  <strong>Cuentas compartidas al instante</strong>
                  <span>Forfait, refugio y après-ski en un único saldo grupal.</span>
                </div>
                <button type="button" className="wlp-btn-white" onClick={() => onEnterApp?.()}>
                  <span>Abrir cuenta compartida</span>
                  <ArrowRight size={15} strokeWidth={2.2} />
                </button>
              </div>
            </div>

            {/* BANDA DE CRÉDITOS ESTILO CASO DE ESTUDIO BEHANCE */}
            <div className="wlp-behance-meta" data-wlp-reveal>
              <div className="wlp-bm-brand">
                Wallet<sup>®</sup>
              </div>

              <div className="wlp-bm-tags">
                <span>VISUAL CONCEPT</span>
                <span>SHARED ACCOUNTS</span>
                <span className="is-accent">ULTRA & METAL</span>
              </div>

              <p className="wlp-bm-text">
                Esta campaña de invierno redefine cómo se comparten los gastos en movimiento. Combina materiales metálicos de alta precisión con espacios grupales sincronizados al segundo en cualquier divisa.
              </p>
            </div>
          </div>
        </section>

        {/* 2. SECCIÓN BLANCA SWISS EDITORIAL — USA TU FOTO REAL editorial-wallet-metal.jpg */}
        <section className="wlp-white-editorial" id="metal">
          <div className="wlp-container">
            <div className="wlp-white-grid">
              <div className="wlp-white-copy" data-wlp-reveal>
                <span className="wlp-eyebrow-dark">INGENIERÍA Y PRIVACIDAD</span>
                <h2 className="wlp-h2-dark">
                  Claridad absoluta.<br />
                  Peso real en mano.
                </h2>
                <p className="wlp-p-dark">
                  Alterna con una pulsación larga entre cartera clásica de piel o cristal esmerilado, oculta todos tus importes con un toque y gestiona hasta 14 acabados metálicos desde una interfaz pensada al milímetro.
                </p>

                <div className="wlp-spec-grid">
                  <div className="wlp-spec-item">
                    <strong>0,00 €</strong>
                    <span>Comisión al dividir gastos entre amigos</span>
                  </div>
                  <div className="wlp-spec-item">
                    <strong>14 diseños</strong>
                    <span>Acabados Metal, Ultra Platinum y Virtuales</span>
                  </div>
                  <div className="wlp-spec-item">
                    <strong>Tiempo real</strong>
                    <span>Invitación a cuentas en grupo mediante código</span>
                  </div>
                  <div className="wlp-spec-item">
                    <strong>1 toque</strong>
                    <span>Modo privacidad y congelación instantánea</span>
                  </div>
                </div>

                <div className="wlp-white-actions">
                  <button type="button" className="wlp-btn-dark" onClick={() => onEnterApp?.()}>
                    <span>Probar la app ahora</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>

              {/* Tu composición 1:1 blanca se funde directo sobre el fondo #FFFFFF */}
              <div className="wlp-white-visual" data-wlp-reveal>
                <img
                  src={CAMPAIGN_ASSETS.editorialHandMetal}
                  alt="Mano sosteniendo la tarjeta metálica oscura Wallet Metal"
                  className="wlp-editorial-hand-img"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 3. SHOWCASE EDITORIAL BEHANCE + DEMO VIVA DE CUENTA COMPARTIDA */}
        <section className="wlp-showcase-section" id="showcase">
          <div className="wlp-container">
            <div className="wlp-showcase-layout">
              {/* Columna izquierda fija (sticky) con narrativa + widget real de la app */}
              <div className="wlp-showcase-sticky">
                <div data-wlp-reveal>
                  <span className="wlp-eyebrow-light">WINTER SHOWCASE · 2026</span>
                  <h2 className="wlp-h2-light">
                    Diseñada para<br />
                    cualquier altitud.
                  </h2>
                  <p className="wlp-p-light">
                    Crea un espacio compartido antes de subir a pistas, comparte el código con tu grupo y deja que cada pago actualice el disponible al instante.
                  </p>
                </div>

                {/* Widget interactivo fiel al diseño de Wallet */}
                <div className="wlp-live-widget" data-wlp-reveal>
                  <div className="wlp-lw-head">
                    <div>
                      <span className="wlp-lw-tag">
                        <Users size={12} /> Espacio compartido activo
                      </span>
                      <h3>Alpes · Escapada ’26</h3>
                    </div>
                    <span className="wlp-lw-balance">
                      <strong>+456,00 €</strong>
                      <span>disponible</span>
                    </span>
                  </div>

                  <div className="wlp-lw-list">
                    {TRIP_EXPENSES.map((item) => (
                      <div key={item.id} className="wlp-lw-row">
                        <div className="wlp-lw-left">
                          <strong>{item.title}</strong>
                          <span>{item.meta}</span>
                        </div>
                        <div className="wlp-lw-right">
                          <strong className={item.positive ? 'is-pos' : ''}>{item.amount}</strong>
                          <span>{item.split}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="wlp-lw-perks">
                    <span><Check size={13} /> Exportación PDF y CSV</span>
                    <span><ShieldCheck size={13} /> Topes por categoría</span>
                  </div>
                </div>
              </div>

              {/* Columna derecha con la lámina vertical completa estilo Behance a tamaño generoso */}
              <div className="wlp-behance-board" data-wlp-reveal>
                <img
                  src={CAMPAIGN_ASSETS.behanceWinterStrip}
                  alt="Lámina completa de campaña de invierno Wallet: tarjeta en nieve, reflejo en gafas alpinas y bloque de hielo"
                  className="wlp-behance-strip-img"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 4. COLECCIÓN INTERACTIVA: TUS TARJETAS CRYPTO EXTRAÍDAS + ACABADOS VERTICALES METAL */}
        <section className="wlp-collection-section" id="coleccion">
          <div className="wlp-container">
            <div className="wlp-col-header" data-wlp-reveal>
              <div>
                <span className="wlp-eyebrow-light">COLECCIÓN DE TARJETAS</span>
                <h2 className="wlp-h2-light">Elige tu edición.</h2>
              </div>

              <div className="wlp-seg-tabs" role="tablist" aria-label="Tipo de tarjetas">
                <button
                  type="button"
                  role="tab"
                  aria-selected={collectionTab === 'crypto'}
                  className={collectionTab === 'crypto' ? 'active' : ''}
                  onClick={() => setCollectionTab('crypto')}
                >
                  Virtual & Crypto
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={collectionTab === 'metal'}
                  className={collectionTab === 'metal' ? 'active' : ''}
                  onClick={() => setCollectionTab('metal')}
                >
                  Metal & Ultra
                </button>
              </div>
            </div>

            {collectionTab === 'crypto' ? (
              <div className="wlp-crypto-stage" data-wlp-reveal>
                <div className="wlp-crypto-grid">
                  {CRYPTO_CARDS.map((card, idx) => {
                    const isSelected = idx === selectedCryptoIdx;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        className={`wlp-crypto-item ${card.orientation} ${isSelected ? 'is-selected' : ''}`}
                        onClick={() => setSelectedCryptoIdx(idx)}
                      >
                        <div className="wlp-crypto-img-wrap">
                          <img src={card.src} alt={card.name} loading="lazy" />
                        </div>
                        <div className="wlp-crypto-caption">
                          <strong>{card.name}</strong>
                          <span>{card.detail}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Selector circular estilo Revolut */}
                <div className="wlp-swatches-bar">
                  {CRYPTO_CARDS.map((card, idx) => (
                    <button
                      key={card.id}
                      type="button"
                      className={`wlp-swatch-ring ${idx === selectedCryptoIdx ? 'active' : ''}`}
                      onClick={() => setSelectedCryptoIdx(idx)}
                      aria-label={card.name}
                    >
                      <span style={{ background: card.swatch }} />
                    </button>
                  ))}
                </div>
                <p className="wlp-stage-sub">{activeCrypto.name} · {activeCrypto.detail}</p>
              </div>
            ) : (
              <div className="wlp-metal-interactive" data-wlp-reveal>
                <div className="wlp-vcard-showcase">
                  <InteractiveVerticalMetalCard
                    finish={activeMetal}
                    frozen={isPreviewFrozen}
                  />
                </div>

                <div className="wlp-metal-controls">
                  <strong>{activeMetal.name}</strong>
                  <p>{activeMetal.tier}</p>

                  <div className="wlp-swatches-bar">
                    {METAL_FINISHES.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        className={`wlp-swatch-ring ${idx === selectedMetalIdx ? 'active' : ''}`}
                        onClick={() => setSelectedMetalIdx(idx)}
                        aria-label={item.name}
                      >
                        <span style={{ background: item.swatch }} />
                      </button>
                    ))}
                  </div>

                  <div className="wlp-freeze-toggle-wrap">
                    <button
                      type="button"
                      className={`wlp-freeze-pill ${isPreviewFrozen ? 'is-on' : ''}`}
                      onClick={() => setIsPreviewFrozen((v) => !v)}
                    >
                      <Snowflake size={14} />
                      <span>{isPreviewFrozen ? 'Descongelar tarjeta' : 'Probar efecto congelar'}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* 5. FOOTER MONUMENTAL ESTILO BEHANCE */}
      <footer className="wlp-footer">
        <div className="wlp-container">
          <div className="wlp-footer-cta-box" data-wlp-reveal>
            <div className="wlp-aa-mark" aria-hidden="true">Aa</div>

            <div className="wlp-footer-right">
              <span className="wlp-eyebrow-light">DISPONIBLE AHORA</span>
              <h2>Tu cartera, tus tarjetas y tus planes en grupo.</h2>
              <div className="wlp-footer-btns">
                <button type="button" className="wlp-btn-white" onClick={() => onEnterApp?.()}>
                  <span>Entrar en Wallet</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>

          <div className="wlp-footer-bottom">
            <span className="wlp-logo">Wallet<span>2026</span></span>
            <div className="wlp-footer-meta">
              <span>Inter Display · Swiss Grid</span>
              <span>Winter Campaign Showcase</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

const WLP_CSS = `
  .wlp-root {
    width: 100%;
    min-width: 0;
    min-height: 100dvh;
    background: #000000;
    color: #FFFFFF;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif;
    -webkit-font-smoothing: antialiased;
    overflow-x: clip;
  }
  .wlp-root *, .wlp-root *::before, .wlp-root *::after {
    box-sizing: border-box;
  }
  .wlp-root a {
    color: inherit;
    text-decoration: none;
  }
  .wlp-container {
    width: min(1240px, calc(100% - 48px));
    margin: 0 auto;
  }

  /* NAVBAR LIQUID GLASS */
  .wlp-nav-wrap {
    position: fixed;
    top: 16px;
    left: 0;
    right: 0;
    z-index: 100;
    display: flex;
    justify-content: center;
    padding: 0 16px;
    pointer-events: none;
  }
  .wlp-nav {
    pointer-events: auto;
    width: min(1120px, 100%);
    height: 58px;
    padding: 0 10px 0 22px;
    border-radius: 999px;
    background: rgba(14, 15, 19, 0.72);
    backdrop-filter: blur(28px) saturate(190%);
    -webkit-backdrop-filter: blur(28px) saturate(190%);
    border: 1px solid rgba(255, 255, 255, 0.14);
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.16);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }
  .wlp-logo {
    font-size: 20px;
    font-weight: 700;
    letter-spacing: -0.045em;
    display: inline-flex;
    align-items: baseline;
    gap: 5px;
  }
  .wlp-logo span {
    font-size: 10px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.46);
    letter-spacing: 0.02em;
  }
  .wlp-nav-links {
    display: flex;
    align-items: center;
    gap: 28px;
    font-size: 13px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.72);
  }
  .wlp-nav-links a {
    transition: color 0.18s ease;
  }
  .wlp-nav-links a:hover {
    color: #FFFFFF;
  }
  .wlp-cta-pill {
    height: 40px;
    padding: 0 18px;
    border-radius: 999px;
    border: 0;
    background: #FFFFFF;
    color: #090A0D;
    font-family: inherit;
    font-size: 13px;
    font-weight: 600;
    letter-spacing: -0.01em;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    transition: transform 0.16s ease, opacity 0.16s ease;
  }
  .wlp-cta-pill:hover {
    transform: translateY(-1px);
  }
  .wlp-cta-pill:active {
    transform: scale(0.97);
  }

  /* 1. HERO SECTION */
  .wlp-hero-section {
    padding: 104px 0 64px;
    background: #000000;
  }
  .wlp-hero-topbar {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 24px;
    margin-bottom: 20px;
  }
  .wlp-pill-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .wlp-outline-pill {
    padding: 6px 12px;
    border-radius: 999px;
    border: 1px solid rgba(255, 255, 255, 0.24);
    font-size: 10.5px;
    font-weight: 500;
    letter-spacing: 0.08em;
    color: rgba(255, 255, 255, 0.86);
  }
  .wlp-hero-kicker {
    margin: 0;
    max-width: 420px;
    font-size: 13.5px;
    line-height: 1.5;
    color: rgba(255, 255, 255, 0.64);
    text-align: right;
  }
  .wlp-hero-frame {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    min-height: 440px;
    border-radius: 28px;
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.12);
    background: #0B1324;
  }
  .wlp-hero-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    display: block;
  }
  .wlp-hero-dock {
    position: absolute;
    right: 22px;
    bottom: 22px;
    max-width: 520px;
    padding: 12px 14px 12px 20px;
    border-radius: 22px;
    background: rgba(12, 14, 20, 0.68);
    backdrop-filter: blur(26px) saturate(190%);
    -webkit-backdrop-filter: blur(26px) saturate(190%);
    border: 1px solid rgba(255, 255, 255, 0.22);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
    box-shadow: 0 20px 44px rgba(0, 0, 0, 0.42);
  }
  .wlp-hero-dock-copy strong {
    display: block;
    font-size: 13.5px;
    font-weight: 600;
    letter-spacing: -0.01em;
  }
  .wlp-hero-dock-copy span {
    display: block;
    font-size: 12px;
    color: rgba(255, 255, 255, 0.68);
    margin-top: 2px;
  }

  .wlp-btn-white {
    height: 44px;
    padding: 0 20px;
    border-radius: 999px;
    border: 0;
    background: #FFFFFF;
    color: #090A0D;
    font-family: inherit;
    font-size: 13px;
    font-weight: 600;
    white-space: nowrap;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    transition: transform 0.16s ease;
  }
  .wlp-btn-white:hover {
    transform: translateY(-1px);
  }
  .wlp-btn-dark {
    height: 48px;
    padding: 0 24px;
    border-radius: 999px;
    border: 0;
    background: #111827;
    color: #FFFFFF;
    font-family: inherit;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 9px;
    transition: transform 0.16s ease, background 0.16s ease;
  }
  .wlp-btn-dark:hover {
    background: #000000;
    transform: translateY(-1px);
  }

  /* BANDA EDITORIAL BEHANCE */
  .wlp-behance-meta {
    display: grid;
    grid-template-columns: 0.9fr 1fr 1.3fr;
    align-items: start;
    gap: 32px;
    padding: 44px 4px 8px;
  }
  .wlp-bm-brand {
    font-size: clamp(32px, 4vw, 48px);
    font-weight: 700;
    letter-spacing: -0.05em;
    line-height: 1;
  }
  .wlp-bm-brand sup {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.45);
    margin-left: 4px;
    font-weight: 400;
  }
  .wlp-bm-tags {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  .wlp-bm-tags span {
    padding: 6px 14px;
    border-radius: 999px;
    border: 1px solid rgba(255, 255, 255, 0.22);
    font-size: 10px;
    letter-spacing: 0.09em;
    color: rgba(255, 255, 255, 0.78);
  }
  .wlp-bm-tags span.is-accent {
    border-color: rgba(99, 102, 241, 0.65);
    color: #C7D2FE;
  }
  .wlp-bm-text {
    margin: 0;
    font-size: 13.5px;
    line-height: 1.68;
    color: rgba(255, 255, 255, 0.62);
    max-width: 460px;
  }

  /* 2. SECCIÓN BLANCA SWISS EDITORIAL */
  .wlp-white-editorial {
    background: #FFFFFF;
    color: #111827;
    padding: 96px 0;
  }
  .wlp-white-grid {
    display: grid;
    grid-template-columns: 0.95fr 1.05fr;
    align-items: center;
    gap: clamp(36px, 5vw, 72px);
  }
  .wlp-eyebrow-dark {
    display: block;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.12em;
    color: #6B7280;
    margin-bottom: 14px;
  }
  .wlp-eyebrow-light {
    display: block;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.12em;
    color: rgba(255, 255, 255, 0.5);
    margin-bottom: 14px;
  }
  .wlp-h2-dark {
    margin: 0 0 20px;
    font-size: clamp(38px, 5vw, 64px);
    font-weight: 700;
    letter-spacing: -0.045em;
    line-height: 0.98;
    color: #090A0F;
  }
  .wlp-h2-light {
    margin: 0 0 18px;
    font-size: clamp(38px, 5vw, 62px);
    font-weight: 700;
    letter-spacing: -0.045em;
    line-height: 0.98;
    color: #FFFFFF;
  }
  .wlp-p-dark {
    margin: 0 0 32px;
    font-size: 15.5px;
    line-height: 1.65;
    color: #4B5563;
    max-width: 480px;
  }
  .wlp-p-light {
    margin: 0 0 28px;
    font-size: 15px;
    line-height: 1.65;
    color: rgba(255, 255, 255, 0.64);
    max-width: 460px;
  }
  .wlp-spec-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px 24px;
    padding: 24px 0 34px;
    border-top: 1px solid #E5E7EB;
  }
  .wlp-spec-item strong {
    display: block;
    font-size: 22px;
    font-weight: 700;
    letter-spacing: -0.03em;
    color: #111827;
  }
  .wlp-spec-item span {
    display: block;
    margin-top: 4px;
    font-size: 12.5px;
    line-height: 1.45;
    color: #6B7280;
  }
  .wlp-white-visual {
    width: 100%;
    display: flex;
    justify-content: center;
  }
  .wlp-editorial-hand-img {
    width: 100%;
    max-width: 600px;
    height: auto;
    display: block;
    border-radius: 20px;
  }

  /* 3. SHOWCASE VERTICAL BEHANCE + WIDGET EN VIVO */
  .wlp-showcase-section {
    padding: 112px 0;
    background: #000000;
    border-bottom: 1px solid rgba(255, 255, 255, 0.09);
  }
  .wlp-showcase-layout {
    display: grid;
    grid-template-columns: 0.92fr 1.08fr;
    align-items: start;
    gap: clamp(36px, 5vw, 72px);
  }
  .wlp-showcase-sticky {
    position: sticky;
    top: 96px;
  }
  .wlp-live-widget {
    background: linear-gradient(155deg, #111318 0%, #0B0C0F 100%);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 24px;
    padding: 22px;
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.045);
  }
  .wlp-lw-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    padding-bottom: 16px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  }
  .wlp-lw-tag {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.58);
    margin-bottom: 4px;
  }
  .wlp-lw-head h3 {
    margin: 0;
    font-size: 19px;
    font-weight: 700;
    letter-spacing: -0.02em;
  }
  .wlp-lw-balance {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 2px;
    padding-left: 14px;
    border-left: 1px solid rgba(255, 255, 255, 0.15);
    white-space: nowrap;
  }
  .wlp-lw-balance strong {
    color: #F3F4F6;
    font-size: 15px;
    font-weight: 650;
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.02em;
  }
  .wlp-lw-balance span {
    color: rgba(255, 255, 255, 0.46);
    font-size: 10px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .wlp-lw-list {
    display: flex;
    flex-direction: column;
  }
  .wlp-lw-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 13px 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  }
  .wlp-lw-left strong {
    display: block;
    font-size: 13.5px;
    font-weight: 500;
  }
  .wlp-lw-left span {
    display: block;
    font-size: 11.5px;
    color: rgba(255, 255, 255, 0.46);
    margin-top: 2px;
  }
  .wlp-lw-right {
    text-align: right;
    flex-shrink: 0;
  }
  .wlp-lw-right strong {
    display: block;
    font-size: 13.5px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .wlp-lw-right strong.is-pos {
    color: #D1D5DB;
  }
  .wlp-lw-right span {
    display: block;
    font-size: 11px;
    color: rgba(255, 255, 255, 0.46);
    margin-top: 2px;
  }
  .wlp-lw-perks {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    padding-top: 14px;
    font-size: 12px;
    color: rgba(255, 255, 255, 0.56);
  }
  .wlp-lw-perks span {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .wlp-behance-board {
    border-radius: 26px;
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.12);
    background: #050507;
    box-shadow: 0 30px 80px rgba(0, 0, 0, 0.75);
  }
  .wlp-behance-strip-img {
    width: 100%;
    height: auto;
    display: block;
  }

  /* 4. COLECCIÓN INTERACTIVA DE TARJETAS */
  .wlp-collection-section {
    padding: 108px 0;
    background: #06070A;
  }
  .wlp-col-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 24px;
    margin-bottom: 44px;
  }
  .wlp-seg-tabs {
    display: inline-flex;
    padding: 4px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.1);
  }
  .wlp-seg-tabs button {
    height: 38px;
    padding: 0 18px;
    border-radius: 999px;
    border: 0;
    background: transparent;
    color: rgba(255, 255, 255, 0.65);
    font-family: inherit;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.18s ease, color 0.18s ease;
  }
  .wlp-seg-tabs button.active {
    background: #FFFFFF;
    color: #090A0D;
  }

  .wlp-crypto-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    align-items: end;
    gap: 22px;
    margin-bottom: 34px;
  }
  .wlp-crypto-item {
    background: transparent;
    border: 0;
    padding: 0;
    color: inherit;
    text-align: left;
    cursor: pointer;
    transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease;
    opacity: 0.72;
  }
  .wlp-crypto-item:hover,
  .wlp-crypto-item.is-selected {
    opacity: 1;
    transform: translateY(-6px);
  }
  .wlp-crypto-img-wrap {
    width: 100%;
    border-radius: 20px;
    overflow: hidden;
    border: 1.5px solid rgba(255, 255, 255, 0.14);
    box-shadow: 0 20px 44px rgba(0, 0, 0, 0.48);
    transition: border-color 0.2s ease;
  }
  .wlp-crypto-item.is-selected .wlp-crypto-img-wrap {
    border-color: rgba(255, 255, 255, 0.82);
  }
  .wlp-crypto-item.portrait .wlp-crypto-img-wrap {
    aspect-ratio: 2 / 3;
  }
  .wlp-crypto-item.landscape .wlp-crypto-img-wrap {
    aspect-ratio: 3 / 2;
  }
  .wlp-crypto-img-wrap img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .wlp-crypto-caption {
    padding: 14px 4px 0;
  }
  .wlp-crypto-caption strong {
    display: block;
    font-size: 14px;
    font-weight: 600;
  }
  .wlp-crypto-caption span {
    display: block;
    font-size: 12px;
    color: rgba(255, 255, 255, 0.5);
    margin-top: 3px;
  }

  /* TARJETA VERTICAL METAL EN VIVO (ESTILO REVOLUT) */
  .wlp-metal-interactive {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: 12px 0;
  }
  .wlp-vcard-showcase {
    perspective: 1100px;
    margin-bottom: 26px;
  }
  .wlp-vcard {
    --rx: 0deg;
    --ry: 0deg;
    --gx: 72%;
    --gy: 22%;
    position: relative;
    width: 226px;
    height: 352px;
    border-radius: 20px;
    border: 1.5px solid rgba(255, 255, 255, 0.38);
    box-shadow:
      0 28px 60px rgba(0, 0, 0, 0.72),
      inset 0 1px 1px rgba(255, 255, 255, 0.35);
    overflow: hidden;
    transform: rotateX(var(--rx)) rotateY(var(--ry));
    transition: transform 0.22s ease, background 0.35s ease;
    user-select: none;
  }
  .wlp-vcard-grain {
    position: absolute;
    inset: 0;
    background: repeating-linear-gradient(
      90deg,
      rgba(255, 255, 255, 0.03) 0px,
      rgba(255, 255, 255, 0.03) 1px,
      transparent 1px,
      transparent 3px
    );
    pointer-events: none;
  }
  .wlp-vcard-glare {
    position: absolute;
    inset: 0;
    background: radial-gradient(
      240px circle at var(--gx) var(--gy),
      rgba(255, 255, 255, 0.34),
      transparent 68%
    );
    pointer-events: none;
  }
  .wlp-vcard-ice {
    position: absolute;
    inset: 0;
    background:
      radial-gradient(circle at 22% 18%, rgba(255, 255, 255, 0.55) 0%, transparent 46%),
      radial-gradient(circle at 80% 76%, rgba(186, 230, 253, 0.48) 0%, transparent 52%),
      linear-gradient(135deg, rgba(224, 242, 254, 0.34) 0%, rgba(125, 211, 252, 0.18) 100%);
    backdrop-filter: blur(5px) saturate(140%);
    -webkit-backdrop-filter: blur(5px) saturate(140%);
    z-index: 2;
  }
  .wlp-vcard-holder {
    position: absolute;
    top: 24px;
    left: 18px;
    writing-mode: vertical-rl;
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.16em;
    color: rgba(255, 255, 255, 0.62);
    z-index: 3;
  }
  .wlp-vcard-chip {
    position: absolute;
    top: 36px;
    left: 50%;
    transform: translateX(-50%);
    width: 34px;
    height: 44px;
    border-radius: 7px;
    background: linear-gradient(145deg, #F1F5F9 0%, #CBD5E1 50%, #94A3B8 100%);
    border: 1px solid rgba(255, 255, 255, 0.7);
    z-index: 3;
    overflow: hidden;
  }
  .wlp-vcard-chip .l1,
  .wlp-vcard-chip .l2 {
    position: absolute;
    left: 0;
    right: 0;
    height: 1px;
    background: rgba(51, 65, 85, 0.28);
  }
  .wlp-vcard-chip .l1 { top: 14px; }
  .wlp-vcard-chip .l2 { bottom: 14px; }
  .wlp-vcard-chip .core {
    position: absolute;
    inset: 8px 10px;
    border: 1px solid rgba(51, 65, 85, 0.26);
    border-radius: 4px;
  }
  .wlp-vcard-brand {
    position: absolute;
    top: 24px;
    right: 18px;
    writing-mode: vertical-rl;
    font-size: 21px;
    font-weight: 800;
    letter-spacing: -0.03em;
    color: rgba(255, 255, 255, 0.92);
    z-index: 3;
  }
  .wlp-vcard-visa {
    position: absolute;
    bottom: 24px;
    left: 16px;
    writing-mode: vertical-rl;
    font-size: 23px;
    font-weight: 900;
    font-style: italic;
    letter-spacing: -0.04em;
    color: rgba(255, 255, 255, 0.9);
    z-index: 3;
  }
  .wlp-metal-controls strong {
    display: block;
    font-size: 18px;
    font-weight: 700;
    letter-spacing: -0.02em;
  }
  .wlp-metal-controls p {
    margin: 4px 0 18px;
    font-size: 13px;
    color: rgba(255, 255, 255, 0.58);
  }

  .wlp-swatches-bar {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
  }
  .wlp-swatch-ring {
    width: 42px;
    height: 42px;
    border-radius: 999px;
    padding: 3px;
    border: 1.5px solid transparent;
    background: transparent;
    cursor: pointer;
    transition: transform 0.16s ease, border-color 0.16s ease;
  }
  .wlp-swatch-ring.active {
    border-color: #FFFFFF;
    transform: scale(1.08);
  }
  .wlp-swatch-ring span {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: 999px;
    box-shadow: inset 0 1px 2px rgba(255, 255, 255, 0.3);
  }
  .wlp-stage-sub {
    text-align: center;
    margin: 14px 0 0;
    font-size: 12.5px;
    color: rgba(255, 255, 255, 0.54);
  }
  .wlp-freeze-toggle-wrap {
    margin-top: 18px;
  }
  .wlp-freeze-pill {
    height: 36px;
    padding: 0 16px;
    border-radius: 999px;
    border: 1px solid rgba(255, 255, 255, 0.18);
    background: rgba(255, 255, 255, 0.06);
    color: #FFFFFF;
    font-family: inherit;
    font-size: 12.5px;
    font-weight: 500;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease;
  }
  .wlp-freeze-pill.is-on {
    background: rgba(56, 189, 248, 0.18);
    border-color: #38BDF8;
    color: #7DD3FC;
  }

  /* 5. FOOTER MONUMENTAL */
  .wlp-footer {
    background: #000000;
    padding: 96px 0 40px;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
  }
  .wlp-footer-cta-box {
    display: grid;
    grid-template-columns: auto 1fr;
    align-items: end;
    gap: clamp(32px, 7vw, 96px);
    padding-bottom: 72px;
  }
  .wlp-aa-mark {
    font-size: clamp(112px, 18vw, 230px);
    font-weight: 700;
    letter-spacing: -0.07em;
    line-height: 0.82;
    color: #FFFFFF;
    user-select: none;
  }
  .wlp-footer-right h2 {
    margin: 0 0 24px;
    font-size: clamp(30px, 4.2vw, 52px);
    font-weight: 700;
    letter-spacing: -0.04em;
    line-height: 1.04;
    max-width: 560px;
  }
  .wlp-footer-bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding-top: 24px;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
  }
  .wlp-footer-meta {
    display: flex;
    gap: 24px;
    font-size: 12px;
    color: rgba(255, 255, 255, 0.45);
  }

  /* REVEAL ANIMATION */
  [data-wlp-reveal] {
    opacity: 0;
    transform: translate3d(0, 22px, 0);
    transition: opacity 0.72s cubic-bezier(0.22, 1, 0.36, 1), transform 0.72s cubic-bezier(0.22, 1, 0.36, 1);
  }
  [data-wlp-reveal].is-in {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }

  @media (max-width: 920px) {
    .wlp-container {
      width: calc(100% - 32px);
    }
    .wlp-nav-links {
      display: none;
    }
    .wlp-hero-topbar {
      flex-direction: column;
      align-items: flex-start;
    }
    .wlp-hero-kicker {
      text-align: left;
    }
    .wlp-hero-frame {
      aspect-ratio: 4 / 3;
      min-height: 380px;
    }
    .wlp-hero-dock {
      left: 14px;
      right: 14px;
      bottom: 14px;
      max-width: none;
      flex-direction: column;
      align-items: stretch;
      padding: 14px;
    }
    .wlp-hero-dock .wlp-btn-white {
      justify-content: center;
    }
    .wlp-behance-meta,
    .wlp-white-grid,
    .wlp-showcase-layout,
    .wlp-footer-cta-box {
      grid-template-columns: 1fr;
    }
    .wlp-showcase-sticky {
      position: static;
    }
    .wlp-col-header {
      flex-direction: column;
      align-items: flex-start;
    }
    .wlp-crypto-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .wlp-footer-bottom {
      flex-direction: column;
      align-items: flex-start;
    }
  }
`;

export default WalletLandingPage;