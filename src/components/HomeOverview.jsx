import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { normalizeCryptoThemeId } from "../utils/cryptoThemeIds";
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  BarChart2,
  Check,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  FileText,
  FolderPlus,
  Landmark,
  Menu,
  MoreHorizontal,
  Palette,
  Plus,
  Search,
  Settings,
  Share2,
  Shuffle,
  Snowflake,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useFinance } from "../context/FinanceContext";
import TransactionItem, { getCategoryVisuals } from "./TransactionItem";
import { useElasticScroll } from "../hooks/useElasticScroll";
import { getFromLocalStorage, saveToLocalStorage } from "../utils/localStorage";
import { triggerHaptic } from "../utils/haptics";
import AppTourOverlay from "./AppTourOverlay";

const HOME_CARD_THEMES = [
  {
    id: "metal-black",
    label: "Metal · Black",
    swatch: "#22242A",
    tier: "Diseño Metal",
    desc: "Forjada con acabado de acero oscuro cepillado para destacar con elegancia en cualquier cartera.",
    bg: "linear-gradient(155deg, #2E3037 0%, #17181C 52%, #09090B 100%)",
  },
  {
    id: "metal-gold",
    label: "Metal · Gold",
    swatch: "#D5B87A",
    tier: "Diseño Metal",
    desc: "Tono dorado champán satinado con reflejos cálidos y contraste metálico de alta precisión.",
    bg: "linear-gradient(155deg, #DEC07D 0%, #AA863E 50%, #735723 100%)",
  },
  {
    id: "metal-space-grey",
    label: "Metal · Space Grey",
    swatch: "#686D76",
    tier: "Diseño Metal",
    desc: "Gris espacial anodizado de corte minimalista, sobrio y perfectamente equilibrado.",
    bg: "linear-gradient(155deg, #686D78 0%, #3E424B 52%, #22242A 100%)",
  },
  {
    id: "crypto-bitcoin",
    label: "Bitcoin",
    swatch: "#F7931A",
    tier: "Edición Crypto",
    desc: "Una tarjeta especial de Bitcoin con su diseño naranja y el símbolo BTC.",
    bg: 'url("/btc_card.jpeg") center 40% / cover no-repeat',
  },
  {
    id: "crypto-ethereum",
    label: "Ethereum",
    swatch: "#627EEA",
    tier: "Edición Crypto",
    desc: "Una tarjeta especial de Ethereum con su acabado azul y el emblema ETH.",
    bg: 'url("/eth_card.jpeg") center / cover no-repeat',
  },
  {
    id: "crypto-dogecoin",
    label: "Dogecoin",
    swatch: "#DCCB9F",
    tier: "Edición Crypto",
    desc: "Una tarjeta especial de Dogecoin con su ilustración y tonos dorados.",
    bg: 'url("/doge_card.jpeg") center / cover no-repeat',
  },
  {
    id: "metal-rose-gold",
    label: "Metal · Rose",
    swatch: "#E7BDB6",
    tier: "Diseño Metal",
    desc: "Acabado oro rosa suave con matices cobrizos cepillados y brillo sedoso.",
    bg: "linear-gradient(155deg, #E2ABA3 0%, #B0726B 52%, #7A4843 100%)",
  },
  {
    id: "metal-lavender",
    label: "Metal · Lavender",
    swatch: "#CCCFF0",
    tier: "Diseño Metal",
    desc: "Lavanda metálico contemporáneo con reflejos fríos y personalidad propia.",
    bg: "linear-gradient(155deg, #9C8CE8 0%, #6857BA 52%, #423488 100%)",
  },
  {
    id: "ultra-platinum",
    label: "Ultra · Platinum",
    swatch: "#CBD5E1",
    tier: "Edición Ultra",
    desc: "Platino luminoso con bisel espejo inspirado en la ingeniería aeroespacial.",
    bg: "linear-gradient(155deg, #CBD5E1 0%, #8690A0 48%, #47505E 100%)",
  },
  {
    id: "revolut-standard",
    label: "Standard · Original",
    swatch: "linear-gradient(135deg, #2563EB 0%, #EC4899 100%)",
    tier: "Edición Clásica",
    desc: "Degradado icónico azul y magenta vibrante para identificar tu cuenta al instante.",
    bg: "linear-gradient(155deg, #2563EB 0%, #7C3AED 52%, #EC4899 100%)",
  },
  {
    id: "cobalt",
    label: "Plus · Cobalt",
    swatch: "#3E45D8",
    tier: "Edición Plus",
    desc: "Azul cobalto profundo de alto contraste con acabado limpio y atemporal.",
    bg: "linear-gradient(155deg, #4F56E8 0%, #2D32B8 55%, #191D78 100%)",
  },
  {
    id: "emerald",
    label: "Metal · Emerald",
    swatch: "#0F8A6A",
    tier: "Edición Especial",
    desc: "Verde esmeralda mineral con destellos profundos pensado para tus metas y ahorros.",
    bg: "linear-gradient(155deg, #10B981 0%, #047857 55%, #024534 100%)",
  },
  {
    id: "midnight-aurora",
    label: "Midnight · Aurora",
    swatch: "#1D4ED8",
    tier: "Edición Especial",
    desc: "Fusión nocturna entre azul ártico y medianoche con efecto translúcido.",
    bg: "linear-gradient(155deg, #0F172A 0%, #1E3A8A 50%, #0EA5E9 100%)",
  },
  {
    id: "chromatic",
    label: "Edición · Chromatic",
    swatch: "linear-gradient(135deg, #3B82F6 0%, #EC4899 50%, #F59E0B 100%)",
    tier: "Edición Limitada",
    desc: "Prisma iridiscente multicolor que cambia de matiz según el ángulo de la luz.",
    bg: "linear-gradient(140deg, #3B82F6 0%, #8B5CF6 28%, #EC4899 56%, #F59E0B 82%, #10B981 100%)",
  },
  {
    id: "sunset-amber",
    label: "Warm · Amber",
    swatch: "#EA580C",
    tier: "Edición Especial",
    desc: "Ámbar intenso con carácter energético para separar gastos diarios o viajes.",
    bg: "linear-gradient(155deg, #F97316 0%, #C2410C 52%, #7C2D12 100%)",
  },
  {
    id: "bronze",
    label: "Metal · Bronze",
    swatch: "#855E54",
    tier: "Diseño Metal",
    desc: "Bronce tostado arquitectónico de textura mate y presencia discreta.",
    bg: "linear-gradient(155deg, #9A7368 0%, #63473F 55%, #382722 100%)",
  },
  {
    id: "disposable",
    label: "Virtual · Crimson",
    swatch: "#E11D48",
    tier: "Edición Virtual",
    desc: "Carmesí intenso pensado para compras online, suscripciones o gastos puntuales.",
    bg: "linear-gradient(155deg, #FF2E93 0%, #E11D48 55%, #9F1239 100%)",
  },
];

const CARD_THEME_BGS = Object.fromEntries(HOME_CARD_THEMES.map((t) => [t.id, t.bg]));

const HOME_CARD_NETWORKS = [
  { id: "visa", label: "Visa" },
  { id: "mastercard", label: "Mastercard" },
  { id: "mastercard-color", label: "MC Color" },
  { id: "amex", label: "Amex" },
  { id: "none", label: "Sin logo" },
];

const WALLET_LEATHER_STORAGE_KEY = "balance-leather-wallet-color";
const WALLET_STYLE_STORAGE_KEY = "balance-home-wallet-style";
const REVOLUT_INTRO_SESSION_KEY = "balance-revolut-home-intro-seen";
const homeWidgetsStorageKey = (profileId) => `finance:${profileId}:homeWidgets`;

const LEGACY_CRYPTO_CARD_THEMES = {
  bitcoin: "crypto-bitcoin",
  ethereum: "crypto-ethereum",
};

const getHomeWidgetVisibility = (profileId) => {
  const saved = getFromLocalStorage(homeWidgetsStorageKey(profileId));
  return {
    expenses: saved?.expenses !== false,
    income: saved?.income !== false,
  };
};

const WALLET_LEATHER_THEMES = [
  {
    id: "saddle-brown",
    label: "Marrón Clásico",
    swatch: "#6B3F24",
    imgFilter: "none",
    rimBg: "linear-gradient(180deg, #4B2E1B 0%, #331D0F 100%)",
    stitchColor: "rgba(214, 168, 124, 0.32)",
    eyeBg: "rgba(94, 60, 38, 0.56)",
    eyeBorder: "rgba(255, 226, 190, 0.26)",
    modernBg: "linear-gradient(180deg, #2A1D15 0%, #18100B 100%)",
    modernPocket: "linear-gradient(180deg, rgba(138, 94, 66, 0.46) 0%, rgba(74, 48, 32, 0.72) 55%, rgba(36, 22, 14, 0.9) 100%)",
  },
  {
    id: "onyx-black",
    label: "Negro Ónix",
    swatch: "#1C1E22",
    imgFilter: "grayscale(1) brightness(0.58) contrast(1.22)",
    rimBg: "linear-gradient(180deg, #23252A 0%, #121316 100%)",
    stitchColor: "rgba(255, 255, 255, 0.2)",
    eyeBg: "rgba(32, 34, 40, 0.62)",
    eyeBorder: "rgba(255, 255, 255, 0.2)",
    modernBg: "linear-gradient(180deg, #1E1F24 0%, #141519 100%)",
    modernPocket: "linear-gradient(180deg, rgba(120, 125, 138, 0.46) 0%, rgba(56, 59, 68, 0.68) 55%, rgba(28, 30, 36, 0.88) 100%)",
  },
  {
    id: "midnight-navy",
    label: "Azul Marino",
    swatch: "#1E3A5F",
    imgFilter: "hue-rotate(192deg) saturate(0.95) brightness(0.76) contrast(1.12)",
    rimBg: "linear-gradient(180deg, #1B314E 0%, #0F1E33 100%)",
    stitchColor: "rgba(147, 197, 253, 0.28)",
    eyeBg: "rgba(26, 49, 82, 0.58)",
    eyeBorder: "rgba(191, 219, 254, 0.26)",
    modernBg: "linear-gradient(180deg, #15253B 0%, #0C1524 100%)",
    modernPocket: "linear-gradient(180deg, rgba(72, 114, 168, 0.46) 0%, rgba(32, 58, 94, 0.72) 55%, rgba(16, 30, 52, 0.9) 100%)",
  },
  {
    id: "forest-green",
    label: "Verde Bosque",
    swatch: "#1F4D3A",
    imgFilter: "hue-rotate(118deg) saturate(0.85) brightness(0.78) contrast(1.1)",
    rimBg: "linear-gradient(180deg, #1D4232 0%, #10281E 100%)",
    stitchColor: "rgba(167, 243, 208, 0.26)",
    eyeBg: "rgba(25, 62, 46, 0.58)",
    eyeBorder: "rgba(167, 243, 208, 0.24)",
    modernBg: "linear-gradient(180deg, #142E23 0%, #0B1B14 100%)",
    modernPocket: "linear-gradient(180deg, rgba(68, 134, 106, 0.45) 0%, rgba(30, 72, 54, 0.72) 55%, rgba(14, 38, 28, 0.9) 100%)",
  },
  {
    id: "burgundy-wine",
    label: "Burdeos",
    swatch: "#6E2035",
    imgFilter: "hue-rotate(322deg) saturate(1.15) brightness(0.78) contrast(1.12)",
    rimBg: "linear-gradient(180deg, #58192A 0%, #360E19 100%)",
    stitchColor: "rgba(253, 164, 175, 0.28)",
    eyeBg: "rgba(88, 25, 42, 0.58)",
    eyeBorder: "rgba(254, 205, 211, 0.25)",
    modernBg: "linear-gradient(180deg, #34131D 0%, #1E0A10 100%)",
    modernPocket: "linear-gradient(180deg, rgba(154, 68, 92, 0.45) 0%, rgba(84, 30, 46, 0.72) 55%, rgba(44, 14, 23, 0.9) 100%)",
  },
  {
    id: "cognac-tan",
    label: "Camel Cognac",
    swatch: "#A66332",
    imgFilter: "hue-rotate(6deg) saturate(1.28) brightness(1.16) contrast(1.02)",
    rimBg: "linear-gradient(180deg, #7C4722 0%, #563015 100%)",
    stitchColor: "rgba(254, 215, 170, 0.38)",
    eyeBg: "rgba(124, 71, 34, 0.52)",
    eyeBorder: "rgba(255, 237, 213, 0.3)",
    modernBg: "linear-gradient(180deg, #3B2414 0%, #23140A 100%)",
    modernPocket: "linear-gradient(180deg, rgba(186, 124, 76, 0.46) 0%, rgba(114, 68, 34, 0.72) 55%, rgba(56, 32, 15, 0.9) 100%)",
  },
  {
    id: "graphite-slate",
    label: "Gris Grafito",
    swatch: "#4B5563",
    imgFilter: "grayscale(0.88) brightness(0.88) contrast(1.08)",
    rimBg: "linear-gradient(180deg, #3B4048 0%, #24282E 100%)",
    stitchColor: "rgba(229, 231, 235, 0.26)",
    eyeBg: "rgba(55, 65, 81, 0.58)",
    eyeBorder: "rgba(255, 255, 255, 0.24)",
    modernBg: "linear-gradient(180deg, #272B33 0%, #171A20 100%)",
    modernPocket: "linear-gradient(180deg, rgba(148, 156, 170, 0.44) 0%, rgba(76, 82, 94, 0.7) 55%, rgba(38, 42, 49, 0.88) 100%)",
  },
  {
    id: "plum-violet",
    label: "Ciruela",
    swatch: "#4C2863",
    imgFilter: "hue-rotate(255deg) saturate(0.92) brightness(0.76) contrast(1.12)",
    rimBg: "linear-gradient(180deg, #3E2052 0%, #241132 100%)",
    stitchColor: "rgba(216, 180, 254, 0.28)",
    eyeBg: "rgba(62, 32, 82, 0.58)",
    eyeBorder: "rgba(233, 213, 255, 0.25)",
    modernBg: "linear-gradient(180deg, #271636 0%, #160B20 100%)",
    modernPocket: "linear-gradient(180deg, rgba(126, 82, 162, 0.45) 0%, rgba(64, 36, 88, 0.72) 55%, rgba(33, 17, 46, 0.9) 100%)",
  },
];

const getTodayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const formatEuro = (val, { minDecimals = 2, maxDecimals = 2 } = {}) => {
  const num = Number(val) || 0;
  const sign = num < 0 ? "-" : "";
  const formatted = new Intl.NumberFormat("es-ES", {
    useGrouping: "always",
    minimumFractionDigits: minDecimals,
    maximumFractionDigits: maxDecimals,
  }).format(Math.abs(num));
  return `${sign}€${formatted}`;
};

const formatTxDateMeta = (dateStr) => {
  if (!dateStr || typeof dateStr !== "string") return "";
  const today = getTodayStr();
  const yestDate = new Date();
  yestDate.setDate(yestDate.getDate() - 1);
  const yesterday = `${yestDate.getFullYear()}-${String(yestDate.getMonth() + 1).padStart(2, "0")}-${String(yestDate.getDate()).padStart(2, "0")}`;
  if (dateStr === today) return "Hoy";
  if (dateStr === yesterday) return "Ayer";
  const parts = dateStr.split("-");
  if (parts.length === 3) return `${parts[2]}/${parts[1]}`;
  return dateStr;
};

const ModernNetworkMark = ({ net = "mastercard", isLight = false }) => {
  if (net === "none") return <span />;
  if (net === "visa") {
    return (
      <span
        style={{
          fontSize: "15px",
          fontWeight: 800,
          fontStyle: "italic",
          letterSpacing: "-0.04em",
          color: isLight ? "#1E3A8A" : "#FFFFFF",
          position: "relative",
          zIndex: 3,
        }}
      >
        VISA
      </span>
    );
  }
  if (net === "amex") {
    return (
      <span
        style={{
          fontSize: "10px",
          fontWeight: 800,
          letterSpacing: "0.06em",
          padding: "2px 5px",
          borderRadius: "4px",
          border: "1px solid rgba(255, 255, 255, 0.6)",
          color: isLight ? "#0F172A" : "#FFFFFF",
          position: "relative",
          zIndex: 3,
        }}
      >
        AMEX
      </span>
    );
  }
  return (
    <span style={{ display: "inline-flex", alignItems: "center", flexShrink: 0, position: "relative", zIndex: 3 }}>
      <i
        style={{
          width: "18px",
          height: "18px",
          borderRadius: "50%",
          background: net === "mastercard-color" ? "#EB001B" : "#3A3B40",
          border: "1px solid rgba(255,255,255,0.35)",
          display: "inline-block",
        }}
      />
      <i
        style={{
          width: "18px",
          height: "18px",
          borderRadius: "50%",
          background: net === "mastercard-color" ? "#F79E1B" : "#B4B6BE",
          border: "1px solid rgba(255,255,255,0.35)",
          marginLeft: "-7px",
          opacity: 0.9,
          display: "inline-block",
        }}
      />
    </span>
  );
};

const VerticalCardNetworkMark = ({ net = "visa" }) => {
  if (net === "none") return null;
  if (net === "visa") {
    return (
      <span className="nx-rev-vcard-visa">
        VISA
      </span>
    );
  }
  if (net === "amex") {
    return (
      <span className="nx-rev-vcard-amex">
        AMEX
      </span>
    );
  }
  const isColor = net === "mastercard-color";
  return (
    <span className="nx-rev-vcard-mc">
      <i
        style={{
          background: isColor ? "#EB001B" : "rgba(255, 255, 255, 0.48)",
        }}
      />
      <i
        style={{
          background: isColor ? "#F79E1B" : "rgba(255, 255, 255, 0.76)",
          marginTop: "-8px",
        }}
      />
    </span>
  );
};

/* CARRUSEL HORIZONTAL DE TARJETAS VERTICALES ESTILO REVOLUT */
const RevolutVerticalCardCarousel = ({
  themes,
  selectedThemeId,
  account,
  isFrozen,
  compact = false,
  onSelectTheme,
}) => {
  const trackRef = useRef(null);
  const swatchesRef = useRef(null);
  const scrollIdleTimerRef = useRef(null);
  const programmaticScrollRef = useRef(false);

  const activeIdx = Math.max(
    0,
    themes.findIndex((t) => t.id === selectedThemeId),
  );
  const currentTheme = themes[activeIdx] || themes[0];
  const holderName = ((account?.name || "TITULAR").trim() || "TITULAR").toUpperCase();
  const network = account?.net || "visa";

  const updateTrackMotion = (track) => {
    const viewportWidth = track.clientWidth;
    if (!viewportWidth) return;
    const center = track.scrollLeft + track.clientWidth / 2;
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    Array.from(track.children).forEach((slide) => {
      if (reduceMotion) {
        slide.style.setProperty("--rev-rotation", "0deg");
        slide.style.setProperty("--rev-depth", "0px");
        slide.style.setProperty("--rev-shift-x", "0px");
        slide.style.setProperty("--rev-scale", "1");
        slide.style.opacity = "1";
        slide.style.zIndex = "1";
        return;
      }
      const slideCenter = slide.offsetLeft + slide.clientWidth / 2;
      const relativePosition = (slideCenter - center) / (viewportWidth * 0.72);
      const progress = Math.max(-1, Math.min(1, relativePosition));
      const distance = Math.abs(progress);
      slide.style.setProperty("--rev-rotation", `${(-progress * 170).toFixed(2)}deg`);
      slide.style.setProperty("--rev-depth", `${(-distance * 34).toFixed(2)}px`);
      slide.style.setProperty("--rev-shift-x", `${(-progress * 28).toFixed(2)}px`);
      slide.style.setProperty("--rev-scale", (1 - distance * 0.07).toFixed(3));
      slide.style.opacity = String(1 - distance * 0.36);
      slide.style.zIndex = String(Math.round((1 - distance) * 2));
    });
  };

  const scrollToThemeIndex = (idx, behavior = "smooth") => {
    const track = trackRef.current;
    if (!track) return;
    const slide = track.children[idx];
    if (!slide) return;
    const targetLeft = slide.offsetLeft - (track.clientWidth - slide.clientWidth) / 2;
    programmaticScrollRef.current = true;
    track.scrollTo({ left: targetLeft, behavior });
    window.requestAnimationFrame(() => updateTrackMotion(track));
    window.clearTimeout(scrollIdleTimerRef.current);
    scrollIdleTimerRef.current = window.setTimeout(() => {
      programmaticScrollRef.current = false;
    }, behavior === "auto" ? 60 : 420);
  };

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      scrollToThemeIndex(activeIdx, "auto");
    });
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(scrollIdleTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const strip = swatchesRef.current;
    if (!strip) return;
    const activeBtn = strip.children[activeIdx];
    if (!activeBtn) return;
    const left = activeBtn.offsetLeft - (strip.clientWidth - activeBtn.clientWidth) / 2;
    strip.scrollTo({ left, behavior: "smooth" });
  }, [activeIdx]);

  const handleTrackScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    updateTrackMotion(track);
    if (programmaticScrollRef.current) return;

    window.clearTimeout(scrollIdleTimerRef.current);
    scrollIdleTimerRef.current = window.setTimeout(() => {
      const center = track.scrollLeft + track.clientWidth / 2;
      let closestIdx = activeIdx;
      let minDist = Infinity;

      Array.from(track.children).forEach((child, idx) => {
        const childCenter = child.offsetLeft + child.clientWidth / 2;
        const dist = Math.abs(center - childCenter);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });

      if (themes[closestIdx] && themes[closestIdx].id !== selectedThemeId) {
        triggerHaptic("light");
        onSelectTheme(themes[closestIdx].id);
      }
    }, 65);
  };

  const handleChooseIndex = (idx) => {
    const chosen = themes[idx];
    if (!chosen) return;
    triggerHaptic("light");
    onSelectTheme(chosen.id);
    scrollToThemeIndex(idx, "smooth");
  };

  return (
    <div className={`nx-rev-showcase ${compact ? "is-compact" : ""}`}>
      <div
        ref={trackRef}
        className="nx-rev-vtrack"
        onScroll={handleTrackScroll}
      >
        {themes.map((t, idx) => {
          const isActive = idx === activeIdx;
          return (
            <div
              key={t.id}
              role="button"
              tabIndex={0}
              className={`nx-rev-vslide ${isActive ? "is-active" : ""}`}
              onClick={() => handleChooseIndex(idx)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleChooseIndex(idx);
                }
              }}
              aria-label={t.label}
            >
              <div
                className={`nx-rev-vcard ${t.id.startsWith("crypto-") ? "is-crypto" : ""}`}
                style={{ background: t.bg }}
              >
                <div className="nx-rev-vcard-face">
                  {isFrozen && <div className="nx-frost-overlay" />}

                  {!t.id.startsWith("crypto-") && (
                    <>
                      <span className="nx-rev-vcard-holder">{holderName}</span>

                      <div className="nx-rev-vcard-chip" aria-hidden="true">
                        <span className="nx-rev-vcard-chip-line h1" />
                        <span className="nx-rev-vcard-chip-line h2" />
                        <span className="nx-rev-vcard-chip-core" />
                      </div>

                      <span className="nx-rev-vcard-brand">Wallet</span>

                      <div className="nx-rev-vcard-net">
                        <VerticalCardNetworkMark net={network} />
                      </div>
                    </>
                  )}
                </div>

                <div className="nx-rev-vcard-back" aria-hidden="true">
                  <div className="nx-rev-vcard-back-stripe" />
                  <div className="nx-rev-vcard-back-cvv">
                    <span>CVV</span>
                    <strong>•••</strong>
                  </div>
                  <div className="nx-rev-vcard-back-footer">
                    <strong>Wallet</strong>
                    <span>{holderName}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="nx-rev-meta">
        <strong className="nx-rev-meta-title">{currentTheme.label}</strong>
        <p className="nx-rev-meta-desc">{currentTheme.desc}</p>
      </div>

      <div ref={swatchesRef} className="nx-rev-swatches" role="radiogroup" aria-label="Acabados de tarjeta">
        {themes.map((t, idx) => {
          const active = idx === activeIdx;
          return (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={active}
              className={`nx-rev-swatch-ring ${active ? "active" : ""}`}
              onClick={() => handleChooseIndex(idx)}
              aria-label={t.label}
              title={t.label}
            >
              <span
                className="nx-rev-swatch-fill"
                style={{ background: t.swatch }}
              />
            </button>
          );
        })}
      </div>

      <div className="nx-rev-tier-note">
        <Sparkles size={12} strokeWidth={2.3} />
        <span>{currentTheme.tier}</span>
      </div>

    </div>
  );
};

const WalletTxRow = ({ transaction, isAmountsHidden, onClick }) => {
  const isExpense = transaction.type === "Gasto";
  const isIncome = transaction.type === "Ingreso";
  const visuals = getCategoryVisuals(transaction.category, transaction.type);
  const IconComp = visuals?.icon;
  const title = (transaction.description || "").trim() || transaction.category || "Movimiento";
  const categoryLabel = transaction.category || (isIncome ? "Ingreso" : "Gasto");
  const dateLabel = formatTxDateMeta(transaction.date);
  const timeLabel = transaction.time ? `${transaction.time} · ` : "";
  const amt = Math.abs(Number(transaction.amount) || 0);
  const formattedAmt = isAmountsHidden ? "€••••" : formatEuro(amt, { minDecimals: 2, maxDecimals: 2 });
  const sign = isExpense ? "- " : isIncome ? "+ " : "";

  return (
    <div className="nx-wtx-row" onClick={onClick} role="button" tabIndex={0}>
      <div className="nx-wtx-avatar" style={{ backgroundColor: visuals?.bg || "#ECEEF2", color: "#FFFFFF" }}>
        {React.isValidElement(IconComp)
          ? React.cloneElement(IconComp, { size: 18, strokeWidth: 2.1 })
          : typeof IconComp === "function"
            ? <IconComp size={18} strokeWidth={2.1} />
            : title.charAt(0).toUpperCase()}
      </div>
      <div className="nx-wtx-main">
        <span className="nx-wtx-title">{title}</span>
        <span className="nx-wtx-sub">{timeLabel}{dateLabel}</span>
      </div>
      <div className="nx-wtx-right">
        <span className={`nx-wtx-amount privacy-sensitive ${isExpense ? "expense" : "income"}`}>
          {isAmountsHidden ? "€••••" : `${sign}${formattedAmt}`}
        </span>
        <span className="nx-wtx-cat">{categoryLabel}</span>
      </div>
      <ChevronRight size={15} className="nx-wtx-chevron" />
    </div>
  );
};

const HOME_WALLET_CSS = `
  .stage:not(.dark), .stage:not(.dark) .phone, .stage:not(.dark) .screen-content {
    background-color: #FAFAFB;
    color: #111827;
  }
  .dark .stage, .dark .phone, .dark .screen-content {
    background-color: var(--canvas-dark);
    color: #FFFFFF;
  }

  @keyframes nxRevLogoIn {
    0% { opacity: 0; transform: scale(0.76) translateY(8px); filter: blur(6px); }
    55% { opacity: 1; transform: scale(1.04) translateY(0); filter: blur(0px); }
    100% { opacity: 1; transform: scale(1) translateY(0); filter: blur(0px); }
  }
  @keyframes nxRevRingExpand {
    0% { transform: scale(0.75); opacity: 0.55; }
    100% { transform: scale(1.85); opacity: 0; }
  }
  @keyframes nxRevCurtainOut {
    0% { opacity: 1; transform: scale(1); }
    100% { opacity: 0; transform: scale(1.06); visibility: hidden; }
  }
  @keyframes nxBootHeaderIn {
    0% { opacity: 0; transform: translate3d(0, -14px, 0); }
    100% { opacity: 1; transform: translate3d(0, 0, 0); }
  }
  @keyframes nxBootWalletHeroIn {
    0% { opacity: 0; transform: translate3d(0, 26px, 0) scale(0.93); }
    70% { opacity: 1; transform: translate3d(0, -3px, 0) scale(1.012); }
    100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
  }
  @keyframes nxBootSectionUp {
    0% { opacity: 0; transform: translate3d(0, 24px, 0); }
    100% { opacity: 1; transform: translate3d(0, 0, 0); }
  }

  .nx-rev-splash {
    position: fixed;
    inset: 0;
    z-index: 10080;
    background: #FAFAFB;
    color: #111827;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    pointer-events: none;
    will-change: opacity, transform;
  }
  .dark .nx-rev-splash { background: #0B0C10; color: #FFFFFF; }
  .nx-rev-splash.is-leaving { animation: nxRevCurtainOut 0.46s cubic-bezier(0.32, 0.72, 0, 1) forwards; }
  .nx-rev-splash-mark-wrap {
    position: relative;
    width: 68px;
    height: 68px;
    display: flex;
    align-items: center;
    justify-content: center;
    animation: nxRevLogoIn 0.52s cubic-bezier(0.22, 1, 0.36, 1) both;
  }
  .nx-rev-splash-ring {
    position: absolute;
    inset: 0;
    border-radius: 22px;
    border: 1.5px solid rgba(17, 24, 39, 0.16);
    animation: nxRevRingExpand 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.18s forwards;
  }
  .dark .nx-rev-splash-ring { border-color: rgba(255, 255, 255, 0.22); }
  .nx-rev-splash-glyph {
    width: 62px;
    height: 62px;
    border-radius: 20px;
    background: #111827;
    color: #FFFFFF;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 27px;
    font-weight: 800;
    letter-spacing: -0.05em;
    box-shadow: 0 14px 32px rgba(17, 24, 39, 0.18);
  }
  .dark .nx-rev-splash-glyph { background: #FFFFFF; color: #0B0C10; box-shadow: 0 16px 36px rgba(0, 0, 0, 0.55); }
  .nx-rev-splash-word {
    margin-top: 14px;
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #9CA3AF;
    animation: nxRevLogoIn 0.52s cubic-bezier(0.22, 1, 0.36, 1) 0.08s both;
  }

  .nx-wallet-home.is-boot-anim .nx-boot-header {
    animation: nxBootHeaderIn 0.52s cubic-bezier(0.22, 1, 0.36, 1) var(--boot-offset, 0ms) backwards;
  }
  .nx-wallet-home.is-boot-anim .nx-boot-wallet {
    animation: nxBootWalletHeroIn 0.68s cubic-bezier(0.16, 1, 0.3, 1) calc(var(--boot-offset, 0ms) + 70ms) backwards;
  }
  .nx-wallet-home.is-boot-anim .nx-boot-top-duo {
    animation: nxBootSectionUp 0.58s cubic-bezier(0.22, 1, 0.36, 1) calc(var(--boot-offset, 0ms) + 125ms) backwards;
  }
  .nx-wallet-home.is-boot-anim .nx-boot-feed {
    animation: nxBootSectionUp 0.62s cubic-bezier(0.22, 1, 0.36, 1) calc(var(--boot-offset, 0ms) + 185ms) backwards;
  }
  .nx-wallet-home.is-boot-anim .nx-boot-widgets {
    animation: nxBootSectionUp 0.66s cubic-bezier(0.22, 1, 0.36, 1) calc(var(--boot-offset, 0ms) + 265ms) backwards;
  }

  /* DOS WIDGETS DEBAJO DE LA CARTERA */
  .nx-wh-top-duo {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    margin-bottom: 22px;
  }
  .nx-wh-mini-stat {
    background: #FFFFFF;
    border: 1px solid #EAECEF;
    border-radius: 18px;
    padding: 14px 15px 12px;
    text-align: left;
    font-family: inherit;
    color: #111827;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-width: 0;
    transition: background-color 0.14s ease, transform 0.12s ease;
  }
  .nx-wh-mini-stat:active {
    transform: scale(0.985);
    background-color: #F9FAFB;
  }
  .dark .nx-wh-mini-stat {
    background: #080808;
    border-color: rgba(255, 255, 255, 0.09);
    color: #FFFFFF;
  }
  .dark .nx-wh-mini-stat:active {
    background-color: rgba(255, 255, 255, 0.04);
  }
  .nx-wh-mini-lbl {
    font-size: 12px;
    font-weight: 500;
    color: #9CA3AF;
    display: block;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .nx-wh-mini-val {
    font-size: 19px;
    font-weight: 700;
    letter-spacing: -0.025em;
    display: block;
    margin-top: 5px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .nx-wh-mini-delta {
    font-size: 11px;
    font-weight: 600;
    display: inline-block;
    margin-top: 4px;
    font-variant-numeric: tabular-nums;
  }

  .nx-wallet-home {
    padding: calc(var(--sp-lg) + env(safe-area-inset-top, 0px)) var(--sp-lg) var(--sp-xxl);
    position: relative;
  }

  .nx-wh-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin: 20px 0 30px;
  }
  .nx-wh-circle-btn {
    width: 40px;
    height: 40px;
    border-radius: 999px;
    border: 1px solid #EAECEF;
    background: #FFFFFF;
    color: #111827;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
    transition: transform 0.12s ease, background-color 0.15s ease;
  }
  .nx-wh-circle-btn:active { transform: scale(0.93); }
  .dark .nx-wh-circle-btn { background: rgba(255, 255, 255, 0.08); border-color: rgba(255, 255, 255, 0.12); color: #FFFFFF; }
  .nx-wh-title-wrap { text-align: center; flex: 1; min-width: 0; }
  .nx-wh-title { margin: 0; font-size: 18px; font-weight: 700; letter-spacing: -0.025em; line-height: 1.15; color: #111827; }
  .dark .nx-wh-title { color: #FFFFFF; }
  .nx-wh-subtitle { margin: 2px 0 0; font-size: 11.5px; font-weight: 500; color: #8E929B; }
  .dark .nx-wh-subtitle { color: rgba(255, 255, 255, 0.56); }

  .nx-wh-search {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 38px;
    padding: 0 14px;
    border-radius: 999px;
    background: #FFFFFF;
    border: 1px solid #EAECEF;
    color: #8E929B;
    margin-bottom: 16px;
  }
  .dark .nx-wh-search { background: rgba(255, 255, 255, 0.07); border-color: rgba(255, 255, 255, 0.1); color: rgba(255, 255, 255, 0.6); }
  .nx-wh-search input { flex: 1; border: 0; background: transparent; outline: none; font-family: inherit; font-size: 13px; color: #111827; min-width: 0; }
  .dark .nx-wh-search input { color: #FFFFFF; }

  .nx-leather-stage, .nx-leather-pouch, .nx-leather-pouch-img, .nx-modern-wallet-outer, .nx-modern-wallet-card {
    -webkit-touch-callout: none;
    -webkit-user-select: none;
    user-select: none;
  }

  .nx-leather-stage {
    position: relative;
    width: 100%;
    max-width: 340px;
    height: 212px;
    margin: 0 auto 16px;
    overflow: visible;
    transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .nx-leather-stage.is-pressing { transform: scale(0.975); }
  .nx-leather-stage.is-customizing { transform: scale(1.015); }

  /* CARTERA MODERNA (ESTILO AJUSTES, ADAPTADA A DISPONIBLE EN HOME) */
  @keyframes nxModernCardDrop {
    0% { opacity: 0; transform: translate3d(0, calc(var(--ty) - 140px), 0) rotate(0deg) scale(0.94); }
    25% { opacity: 1; }
    76% { opacity: 1; transform: translate3d(0, calc(var(--ty) + 5px), 0) rotate(var(--rot)) scale(1); }
    100% { opacity: 1; transform: translate3d(0, var(--ty), 0) rotate(var(--rot)) scale(1); }
  }

  .nx-modern-wallet-outer {
    width: 100%;
    padding: 7px;
    border-radius: 26px;
    background: #FFFFFF;
    border: 1px solid #EAECEF;
    margin: 0 auto 16px;
    box-sizing: border-box;
    transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .dark .nx-modern-wallet-outer { background: #080808; border-color: rgba(255, 255, 255, 0.09); }
  .nx-modern-wallet-outer.is-pressing { transform: scale(0.978); }
  .nx-modern-wallet-outer.is-customizing { transform: scale(1.012); }

  .nx-modern-wallet-card {
    position: relative;
    width: 100%;
    height: 224px;
    border-radius: 20px;
    background: var(--modern-wallet-bg, linear-gradient(180deg, #1E1F24 0%, #141519 100%));
    overflow: hidden;
    cursor: pointer;
    transition: background 0.28s ease;
  }
  .nx-modern-wallet-title {
    position: absolute;
    top: 15px;
    left: 0;
    right: 0;
    text-align: center;
    font-size: 13.5px;
    font-weight: 600;
    letter-spacing: -0.01em;
    color: rgba(255, 255, 255, 0.56);
    z-index: 1;
    pointer-events: none;
  }
  .nx-modern-wallet-stack { position: absolute; inset: 0; z-index: 2; pointer-events: none; }
  .nx-modern-mini-card {
    position: absolute;
    left: 50%;
    width: 78%;
    height: 124px;
    margin-left: -39%;
    border-radius: 18px;
    border: 2px solid rgba(255, 255, 255, 0.92);
    padding: 12px 15px;
    box-sizing: border-box;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    color: #FFFFFF;
    font-family: inherit;
    text-align: left;
    cursor: pointer;
    pointer-events: auto;
    overflow: hidden;
    box-shadow: 0 -6px 18px rgba(0, 0, 0, 0.28);
    transform: translate3d(0, var(--ty), 0) rotate(var(--rot));
    transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1);
    animation: nxModernCardDrop 0.95s cubic-bezier(0.16, 1, 0.3, 1) var(--delay, 0ms) backwards;
    will-change: transform, opacity;
  }
  .nx-modern-wallet-card:hover .nx-modern-mini-card {
    transform: translate3d(0, calc(var(--ty) - 6px), 0) rotate(var(--rot));
  }
  .nx-crypto-network-mark {
    position: absolute;
    right: 12px;
    bottom: 10px;
    z-index: 3;
    display: inline-flex;
    align-items: center;
  }
  .nx-modern-wallet-pocket {
    position: absolute;
    left: 6px;
    right: 6px;
    bottom: 6px;
    height: 126px;
    border-radius: 16px;
    z-index: 4;
    background: var(--modern-wallet-pocket, linear-gradient(180deg, rgba(120, 125, 138, 0.46) 0%, rgba(56, 59, 68, 0.68) 55%, rgba(28, 30, 36, 0.88) 100%));
    backdrop-filter: blur(22px) saturate(185%);
    -webkit-backdrop-filter: blur(22px) saturate(185%);
    border-top: 1px solid rgba(255, 255, 255, 0.38);
    box-shadow:
      inset 0 1px 1px rgba(255, 255, 255, 0.34),
      inset 0 -10px 22px rgba(0, 0, 0, 0.42),
      0 -8px 24px rgba(0, 0, 0, 0.28);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding-top: 8px;
    transition: background 0.28s ease;
  }
  .nx-modern-balance-label {
    font-size: 12px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.72);
    letter-spacing: -0.01em;
    margin-bottom: 5px;
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }
  .nx-modern-balance-row { display: inline-flex; align-items: center; justify-content: center; gap: 8px; }
  .nx-modern-balance-val { font-size: 31px; font-weight: 700; letter-spacing: -0.03em; color: #FFFFFF; line-height: 1.05; font-variant-numeric: tabular-nums; }
  .nx-modern-balance-dec { color: rgba(255, 255, 255, 0.48); font-weight: 600; }
  .nx-modern-eye-btn {
    position: absolute;
    right: 12px;
    bottom: 12px;
    width: 34px;
    height: 34px;
    border-radius: 999px;
    border: 1px solid rgba(255, 255, 255, 0.18);
    background: rgba(255, 255, 255, 0.08);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    color: rgba(255, 255, 255, 0.88);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    z-index: 6;
    transition: transform 0.12s ease, background-color 0.15s ease;
  }
  .nx-modern-eye-btn:active { transform: scale(0.92); background: rgba(255, 255, 255, 0.16); }

  /* CARTERA CLÁSICA DE PIEL */
  .nx-leather-back-rim {
    position: absolute;
    left: 6px;
    right: 6px;
    top: 24px;
    bottom: 12px;
    border-radius: 24px;
    z-index: 0;
    background: var(--wallet-rim-bg, linear-gradient(180deg, #4B2E1B 0%, #331D0F 100%));
    transition: background 0.28s ease;
  }
  .nx-leather-back-rim::before {
    content: "";
    position: absolute;
    inset: 4px;
    border-radius: 20px;
    border: 1.5px dashed var(--wallet-stitch-color, rgba(214, 168, 124, 0.3));
    pointer-events: none;
    transition: border-color 0.28s ease;
  }
  .nx-leather-fan { position: absolute; left: 18px; right: 18px; top: 6px; height: 136px; z-index: 1; }

  @keyframes nxCardTuckIn {
    0% { opacity: 0; transform: translate3d(0, calc(var(--ty) - 54px), 0) scale(0.94); }
    30% { opacity: 1; }
    76% { opacity: 1; transform: translate3d(0, calc(var(--ty) + 4px), 0) scale(1); }
    100% { opacity: 1; transform: translate3d(0, var(--ty), 0) scale(1); }
  }
  .nx-leather-fan-card {
    position: absolute;
    left: 0;
    right: 0;
    width: 100%;
    height: 118px;
    border-radius: 14px 14px 8px 8px;
    padding: 10px 14px;
    box-sizing: border-box;
    border: 0;
    overflow: hidden;
    color: #FFFFFF;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    text-align: left;
    font-family: inherit;
    cursor: pointer;
    box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.32);
    transform: translate3d(0, var(--ty), 0);
    transition: transform .98s cubic-bezier(0.16, 1, 0.3, 1);
    animation: nxCardTuckIn 1.35s cubic-bezier(0.16, 1, 0.3, 1) var(--card-delay, 120ms) backwards;
    will-change: transform, opacity;
  }
  .nx-leather-fan-card:hover { transform: translate3d(0, calc(var(--ty) - 6px), 0); }

  .nx-frost-overlay {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: url("/crystal.jpeg") center / cover no-repeat;
    filter: grayscale(1) contrast(1.08);
    opacity: 0.72;
    mix-blend-mode: screen;
    backdrop-filter: blur(2px) saturate(80%);
    -webkit-backdrop-filter: blur(2px) saturate(80%);
    pointer-events: none;
    z-index: 2;
    animation: nxCardFreezeReveal 0.32s ease-out both;
  }
  @keyframes nxCardFreezeReveal {
    from { opacity: 0; transform: scale(1.025); }
    to { opacity: 0.72; transform: scale(1); }
  }
  @media (prefers-reduced-motion: reduce) {
    .nx-frost-overlay {
      animation: none;
    }
  }

  .nx-modern-mini-card::before,
  .nx-leather-fan-card::before,
  .nx-picker-card::before,
  .nx-rev-vcard-face::before,
  .nx-rev-vcard-back::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: transparent 1px 2px, rgba(0, 0, 0, 0.05) 2px 3px, transparent 3px 4px);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16), inset 0 -1px 0 rgba(0, 0, 0, 0.14);
    opacity: 0.5;
    pointer-events: none;
    z-index: 1;
  }
  .nx-rev-vcard-back > * {
    position: relative;
    z-index: 1;
  }

  .nx-picker-metrics-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-bottom: 14px; }
  .nx-picker-metric-card { background: #FFFFFF; border: 1px solid #EAECEF; border-radius: 18px; padding: 13px 14px; text-align: left; display: flex; flex-direction: column; justify-content: space-between; min-width: 0; }
  .dark .nx-picker-metric-card { background: #101010; border-color: rgba(255, 255, 255, 0.09); }
  .nx-picker-metric-card.is-wide { grid-column: 1 / -1; flex-direction: row; align-items: center; gap: 12px; }
  .nx-picker-metric-lbl { font-size: 11.5px; font-weight: 500; color: #9CA3AF; display: block; }
  .nx-picker-metric-val { font-size: 17px; font-weight: 700; letter-spacing: -0.02em; margin-top: 4px; font-variant-numeric: tabular-nums; }
  .nx-picker-metric-sub { font-size: 11px; font-weight: 600; margin-top: 4px; font-variant-numeric: tabular-nums; }

  .nx-leather-pouch {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 156px;
    z-index: 3;
    padding: 46px 24px 18px;
    box-sizing: border-box;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    cursor: pointer;
  }
  .nx-leather-pouch-img {
    position: absolute;
    width: 119%;
    max-width: none;
    height: auto;
    left: -10.5%;
    bottom: -40px;
    pointer-events: none;
    z-index: 0;
    filter: var(--wallet-img-filter, none);
    transition: filter 0.28s ease;
  }
  .nx-leather-balance-lbl { font-size: 12px; font-weight: 300; color: rgba(255, 244, 232, 0.78); display: block; margin-bottom: 12px; margin-left: 6px; position: relative; z-index: 2; }
  .nx-leather-balance-val { display: block; font-size: 28px; font-weight: 500; letter-spacing: -0.025em; line-height: 1.05; color: #FFFDF9; font-variant-numeric: tabular-nums; position: relative; z-index: 2; text-shadow: 0 1px 4px rgba(0, 0, 0, 0.3); margin-bottom: 12px; margin-left: 6px; }
  .nx-leather-eye-btn {
    width: 38px;
    height: 38px;
    border-radius: 999px;
    border: 1px solid var(--wallet-eye-border, rgba(255, 226, 190, 0.26));
    background: var(--wallet-eye-bg, rgba(94, 60, 38, 0.56));
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.22), 0 3px 8px rgba(0, 0, 0, 0.28);
    color: rgba(255, 248, 240, 0.92);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    position: relative;
    z-index: 2;
    flex-shrink: 0;
    transition: transform 0.12s ease, background-color 0.25s ease, border-color 0.25s ease;
    margin-bottom: 8px;
  }
  .nx-leather-eye-btn:active { transform: scale(0.93); }

  /* BARRA INFERIOR DELGADA AL MANTENER PULSADA LA CARTERA */
  @keyframes nx-slim-bar-up {
    from { transform: translate3d(0, 100%, 0); opacity: 0.65; }
    to { transform: translate3d(0, 0, 0); opacity: 1; }
  }
  .nx-wallet-slim-backdrop {
    position: fixed;
    inset: 0;
    z-index: 10035;
    background: transparent;
    display: flex;
    align-items: flex-end;
    justify-content: center;
  }
  .nx-wallet-slim-sheet {
    width: 100%;
    max-width: 460px;
    border-radius: 26px 26px 0 0;
    background: rgba(255, 255, 255, 0.96);
    backdrop-filter: blur(22px) saturate(180%);
    -webkit-backdrop-filter: blur(22px) saturate(180%);
    border-top: 1px solid #EAECEF;
    padding: 8px 18px calc(18px + env(safe-area-inset-bottom, 0px));
    box-shadow: 0 -10px 30px rgba(15, 23, 42, 0.14);
    color: #111827;
    box-sizing: border-box;
    animation: nx-slim-bar-up 0.24s cubic-bezier(0.32, 0.72, 0, 1);
  }
  .dark .nx-wallet-slim-sheet {
    background: rgba(20, 22, 29, 0.96);
    border-top-color: rgba(255, 255, 255, 0.14);
    box-shadow: 0 -12px 34px rgba(0, 0, 0, 0.52);
    color: #FFFFFF;
  }
  .nx-wallet-slim-header { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px; }
  .nx-wallet-style-seg {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
    padding: 4px;
    border-radius: 14px;
    background: #F3F4F6;
    border: 1px solid #EAECEF;
    margin-bottom: 12px;
  }
  .dark .nx-wallet-style-seg { background: rgba(255, 255, 255, 0.06); border-color: rgba(255, 255, 255, 0.09); }
  .nx-wallet-style-opt {
    height: 34px;
    border-radius: 10px;
    border: 0;
    background: transparent;
    color: #6B7280;
    font-family: inherit;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    transition: background-color 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;
  }
  .dark .nx-wallet-style-opt { color: rgba(255, 255, 255, 0.62); }
  .nx-wallet-style-opt.active { background: #FFFFFF; color: #111827; box-shadow: 0 2px 6px rgba(15, 23, 42, 0.08); }
  .dark .nx-wallet-style-opt.active { background: #232630; color: #FFFFFF; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35); }
  .nx-wallet-slim-swatches { display: flex; align-items: center; justify-content: space-between; gap: 8px; overflow-x: auto; scrollbar-width: none; padding: 2px; }
  .nx-wallet-slim-swatches::-webkit-scrollbar { display: none; }
  .nx-wallet-slim-dot {
    width: 36px;
    height: 36px;
    border-radius: 999px;
    border: 2.5px solid transparent;
    padding: 0;
    cursor: pointer;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: #FFFFFF;
    box-shadow: inset 0 1px 2px rgba(255, 255, 255, 0.28), 0 3px 8px rgba(0, 0, 0, 0.16);
    transition: transform 0.16s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.16s ease;
  }
  .nx-wallet-slim-dot:active { transform: scale(0.92); }
  .nx-wallet-slim-dot.active { border-color: #111827; transform: scale(1.1); }
  .dark .nx-wallet-slim-dot.active { border-color: #FFFFFF; }

  @keyframes nx-quick-actions-in {
    from { opacity: 0; transform: translate3d(0, -8px, 0) scale(0.98); }
    to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
  }
  .nx-wh-actions {
    display: grid !important;
    grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
    align-items: start;
    justify-items: center;
    gap: 12px;
    width: 100%;
    box-sizing: border-box;
    margin: 0 0 22px;
    position: relative;
  }
  .nx-wh-actions.is-open { animation: nx-quick-actions-in 0.22s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
  .nx-wh-action-btn { display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 7px; width: 100%; min-width: 0; background: transparent; border: 0; padding: 0; cursor: pointer; font-family: inherit; color: #111827; }
  .dark .nx-wh-action-btn { color: #FFFFFF; }
  .nx-wh-action-icon { width: 46px; height: 46px; border-radius: 999px; background: #FFFFFF; border: 1px solid #EAECEF; color: #111827; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; transition: transform 0.12s ease, background-color 0.15s ease; }
  .nx-wh-action-btn:active:not(:disabled) .nx-wh-action-icon { transform: scale(0.93); background: #F3F4F6; }
  .dark .nx-wh-action-icon { background: #080808; border-color: rgba(255, 255, 255, 0.1); color: #FFFFFF; }
  .nx-wh-action-lbl { font-size: 11.5px; font-weight: 500; color: #6B7280; white-space: nowrap; }
  .dark .nx-wh-action-lbl { color: rgba(255, 255, 255, 0.72); }

  .nx-wh-section-heading { font-size: 18px; font-weight: 700; letter-spacing: -0.025em; margin: 0 0 8px 2px; color: #111827; }
  .dark .nx-wh-section-heading { color: #FFFFFF; }
  .nx-wh-month-label { font-size: 13.5px; font-weight: 500; color: #9CA3AF; margin: 0 0 10px 2px; text-transform: capitalize; }
  .dark .nx-wh-month-label { color: rgba(255, 255, 255, 0.52); }
  .nx-wh-tx-card { background: #FFFFFF; border-radius: 18px; margin-bottom: 18px; border: 1px solid #EAECEF; overflow: hidden; }
  .dark .nx-wh-tx-card { background: #080808; border-color: rgba(255, 255, 255, 0.09); }

  .nx-wtx-row { display: flex; align-items: center; gap: 12px; padding: 13px 14px; cursor: pointer; transition: background-color 0.14s ease; }
  .nx-wtx-row + .nx-wtx-row { border-top: 1px solid #F1F3F5; }
  .nx-wtx-row:active { background-color: #F9FAFB; }
  .dark .nx-wtx-row + .nx-wtx-row { border-top-color: rgba(255, 255, 255, 0.07); }
  .dark .nx-wtx-row:active { background-color: rgba(255, 255, 255, 0.04); }
  .nx-wtx-avatar { width: 40px; height: 40px; border-radius: 999px; display: inline-flex; align-items: center; justify-content: center; font-size: 15px; font-weight: 700; flex-shrink: 0; }
  .nx-wtx-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .nx-wtx-title { font-size: 14.5px; font-weight: 500; color: #111827; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .dark .nx-wtx-title { color: #FFFFFF; }
  .nx-wtx-sub { font-size: 12px; font-weight: 400; color: #9CA3AF; font-variant-numeric: tabular-nums; }
  .nx-wtx-right { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; flex-shrink: 0; }
  .nx-wtx-amount { font-size: 14.5px; font-weight: 600; font-variant-numeric: tabular-nums; letter-spacing: -0.01em; }
  .nx-wtx-amount.expense { color: #D93829; }
  .nx-wtx-amount.income { color: #111827; }
  .dark .nx-wtx-amount.income { color: #FFFFFF; }
  .nx-wtx-cat { font-size: 11.5px; font-weight: 400; color: #9CA3AF; }
  .nx-wtx-chevron { color: #9CA3AF; flex-shrink: 0; margin-left: 2px; }

  .nx-wh-widgets-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .nx-wh-widget { background: #FFFFFF; border: 1px solid #EAECEF; border-radius: 18px; padding: 16px; text-align: left; font-family: inherit; color: #111827; cursor: pointer; display: flex; flex-direction: column; justify-content: space-between; transition: background-color 0.14s ease, transform 0.12s ease; min-width: 0; }
  button.nx-wh-widget:active { transform: scale(0.985); background-color: #F9FAFB; }
  .dark .nx-wh-widget { background: #080808; border-color: rgba(255, 255, 255, 0.09); color: #FFFFFF; }
  .nx-summary-dots { display: flex; justify-content: center; align-items: center; gap: 7px; margin: 0 0 9px; }
  .nx-summary-dot { width: 7px; height: 7px; padding: 0; border: 0; border-radius: 999px; background: #C7CBD1; cursor: pointer; transition: width 0.18s ease, background-color 0.18s ease; }
  .nx-summary-dot[aria-current="true"] { width: 18px; background: #111827; }
  .dark .nx-summary-dot { background: rgba(255, 255, 255, 0.32); }
  .dark .nx-summary-dot[aria-current="true"] { background: #FFFFFF; }
  .nx-wh-cat-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; background: transparent; border: 0; padding: 9px 0; cursor: pointer; color: inherit; font-family: inherit; }
  .nx-wh-cat-row + .nx-wh-cat-row { border-top: 1px solid #F1F3F5; }
  .dark .nx-wh-cat-row + .nx-wh-cat-row { border-top-color: rgba(255, 255, 255, 0.07); }

  .nx-card-picker-backdrop { position: fixed; inset: 0; z-index: 10020; background: rgba(10, 12, 20, 0.46); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); display: flex; align-items: flex-end; justify-content: center; }
  .nx-card-picker-sheet { width: 100%; max-width: 460px; max-height: 90dvh; overflow-y: auto; border-radius: 30px 30px 0 0; background: #FAFAFB; color: #111827; padding: 10px 18px calc(24px + env(safe-area-inset-bottom, 0px)); box-shadow: 0 -16px 44px rgba(0, 0, 0, 0.25); animation: nx-picker-up 0.28s cubic-bezier(0.32, 0.72, 0, 1); }
  .dark .nx-card-picker-sheet { background: #080808; color: #FFFFFF; border-top: 1px solid rgba(255, 255, 255, 0.14); }
  @keyframes nx-picker-up { from { transform: translateY(100%); opacity: 0.7; } to { transform: translateY(0); opacity: 1; } }
  .nx-picker-grabber { width: 38px; height: 5px; border-radius: 999px; background: rgba(15, 23, 42, 0.18); margin: 0 auto 12px; }
  .dark .nx-picker-grabber { background: rgba(255, 255, 255, 0.25); }
  .nx-picker-carousel { display: flex; gap: 14px; overflow-x: auto; scroll-snap-type: x mandatory; scroll-behavior: smooth; -webkit-overflow-scrolling: touch; scrollbar-width: none; margin: 0 -18px 8px; padding: 6px 24px 20px; background: transparent; }
  .nx-picker-carousel::-webkit-scrollbar { display: none; }
  .nx-picker-slide { flex: 0 0 calc(100% - 16px); scroll-snap-align: center; scroll-snap-stop: always; background: transparent; }
  .nx-picker-card { position: relative; overflow: hidden; width: 100%; aspect-ratio: 1.65 / 1; border-radius: 22px; padding: 20px; box-sizing: border-box; color: #FFFFFF; display: flex; flex-direction: column; justify-content: space-between; border: 0; box-shadow: 0 10px 22px rgba(15, 23, 42, 0.14); }
  .dark .nx-picker-card { box-shadow: 0 12px 26px rgba(0, 0, 0, 0.35); }

  .nx-picker-actions { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 0 0 16px; }
  .nx-picker-action-btn { display: flex; flex-direction: column; align-items: center; gap: 6px; background: transparent; border: 0; padding: 0; cursor: pointer; font-family: inherit; color: inherit; }
  .nx-picker-action-circle { width: 44px; height: 44px; border-radius: 999px; background: #FFFFFF; border: 1px solid #EAECEF; color: #111827; display: inline-flex; align-items: center; justify-content: center; transition: transform 0.12s ease, background-color 0.15s ease; }
  .nx-picker-action-btn:active .nx-picker-action-circle { transform: scale(0.92); }
  .dark .nx-picker-action-circle { background: #101010; border-color: rgba(255, 255, 255, 0.12); color: #FFFFFF; }
  .nx-picker-action-circle.frozen { background: #38BDF8; border-color: #38BDF8; color: #0F172A; }
  .nx-picker-action-lbl { font-size: 11.5px; font-weight: 500; color: #6B7280; }
  .dark .nx-picker-action-lbl { color: rgba(255, 255, 255, 0.72); }

  .nx-picker-tx-box { background: #FFFFFF; border-radius: 18px; margin-bottom: 14px; border: 1px solid #EAECEF; overflow: hidden; }
  .dark .nx-picker-tx-box { background: #101010; border-color: rgba(255, 255, 255, 0.09); }
  .nx-picker-select-btn { width: 100%; height: 52px; border-radius: 999px; border: 0; background: #111827; color: #FFFFFF; font-family: inherit; font-size: 15px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; transition: transform 0.12s ease, opacity 0.15s ease; }
  .nx-picker-select-btn:active { transform: scale(0.985); }
  .dark .nx-picker-select-btn { background: #FFFFFF; color: #090A0D; }

  /* =========================================================
     MENÚ MÁS — LIQUID GLASS ESTILO iOS / APPLE CASH (EN PORTAL)
     ========================================================= */
  @keyframes nxMoreLiquidIn {
    from {
      opacity: 0;
      transform: scale(0.84) translate3d(8px, 10px, 0);
    }
    to {
      opacity: 1;
      transform: scale(1) translate3d(0, 0, 0);
    }
  }

  .nx-more-backdrop {
    position: fixed;
    inset: 0;
    z-index: 10060;
    background: transparent;
  }

  .nx-more-popover {
    position: fixed;
    width: 254px;
    max-height: min(80dvh, 560px);
    z-index: 10065;
    padding: 8px;
    box-sizing: border-box;
    border-radius: 30px;
    background: linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.68) 0%,
      rgba(232, 233, 240, 0.54) 100%
    );
    backdrop-filter: blur(42px) saturate(210%) brightness(1.04);
    -webkit-backdrop-filter: blur(42px) saturate(210%) brightness(1.04);
    border: 1px solid rgba(255, 255, 255, 0.78);
    box-shadow:
      0 24px 56px rgba(0, 0, 0, 0.22),
      0 4px 16px rgba(0, 0, 0, 0.08),
      0 0 0 0.5px rgba(0, 0, 0, 0.06),
      inset 0 1.5px 1px rgba(255, 255, 255, 0.95),
      inset 0 -1px 1px rgba(255, 255, 255, 0.38);
    animation: nxMoreLiquidIn 0.22s cubic-bezier(0.22, 1, 0.36, 1);
    overflow-y: auto;
    user-select: none;
  }

  .nx-more-section-label {
    padding: 8px 16px 3px;
    color: #6B7280;
    font-size: 12px;
    font-weight: 600;
  }
  .nx-more-widget-toggle {
    justify-content: space-between;
    gap: 8px;
    font-size: 14px;
  }
  .nx-more-widget-toggle-mark {
    width: 34px;
    height: 20px;
    border-radius: 999px;
    background: rgba(107, 114, 128, 0.28);
    padding: 2px;
    box-sizing: border-box;
    flex-shrink: 0;
    transition: background-color 0.16s ease;
  }
  .nx-more-widget-toggle-mark::after {
    content: "";
    display: block;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: #FFFFFF;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
    transform: translateX(0);
    transition: transform 0.16s ease;
  }
  .nx-more-widget-toggle[aria-checked="true"] .nx-more-widget-toggle-mark {
    background: #10B981;
  }
  .nx-more-widget-toggle[aria-checked="true"] .nx-more-widget-toggle-mark::after {
    transform: translateX(14px);
  }

  .nx-more-popover.is-dark,
  .dark .nx-more-popover {
    background: linear-gradient(
      180deg,
      rgba(54, 56, 66, 0.72) 0%,
      rgba(28, 30, 38, 0.62) 100%
    );
    backdrop-filter: blur(42px) saturate(200%);
    -webkit-backdrop-filter: blur(42px) saturate(200%);
    border: 1px solid rgba(255, 255, 255, 0.2);
    box-shadow:
      0 26px 60px rgba(0, 0, 0, 0.58),
      0 4px 16px rgba(0, 0, 0, 0.32),
      inset 0 1px 0.5px rgba(255, 255, 255, 0.3);
  }

  .nx-more-item {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 14px;
    padding: 12px 16px;
    border-radius: 999px;
    background: transparent;
    border: 0;
    color: #0F1115;
    font-family: inherit;
    font-size: 15.5px;
    font-weight: 500;
    letter-spacing: -0.015em;
    text-align: left;
    cursor: pointer;
    box-sizing: border-box;
    transition: background-color 0.14s ease, transform 0.1s ease;
  }

  .nx-more-item:hover,
  .nx-more-item:focus-visible {
    background: rgba(0, 0, 0, 0.11);
    outline: none;
  }

  .nx-more-item:active {
    background: rgba(0, 0, 0, 0.16);
    transform: scale(0.985);
  }

  .nx-more-icon {
    width: 22px;
    height: 22px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    color: currentColor;
  }

  .nx-more-sep {
    height: 1px;
    background: rgba(0, 0, 0, 0.085);
    margin: 6px 16px;
  }

  .nx-more-item.danger {
    color: #D93829;
  }
  .nx-more-item.danger:hover {
    background: rgba(217, 56, 41, 0.11);
  }
  .nx-more-item.danger:active {
    background: rgba(217, 56, 41, 0.17);
  }

  .nx-more-popover.is-dark .nx-more-item,
  .dark .nx-more-item {
    color: #F9FAFB;
  }
  .nx-more-popover.is-dark .nx-more-item:hover,
  .nx-more-popover.is-dark .nx-more-item:focus-visible,
  .dark .nx-more-item:hover {
    background: rgba(255, 255, 255, 0.14);
  }
  .nx-more-popover.is-dark .nx-more-item:active,
  .dark .nx-more-item:active {
    background: rgba(255, 255, 255, 0.2);
  }
  .nx-more-popover.is-dark .nx-more-sep,
  .dark .nx-more-sep {
    background: rgba(255, 255, 255, 0.12);
  }
  .nx-more-popover.is-dark .nx-more-item.danger,
  .dark .nx-more-item.danger {
    color: #F87171;
  }
  .nx-more-popover.is-dark .nx-more-item.danger:hover,
  .dark .nx-more-item.danger:hover {
    background: rgba(248, 113, 113, 0.15);
  }

  .nx-leather-balance-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; position: relative; z-index: 2; margin-bottom: 12px; margin-left: 6px; }
  .nx-leather-balance-row .nx-leather-balance-val { margin: 0; }
  .nx-leather-pct-badge { font-size: 11.5px; font-weight: 600; padding: 3px 7px; border-radius: 999px; line-height: 1.1; font-variant-numeric: tabular-nums; backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); }
  .nx-leather-pct-badge.up { color: #4ADE80; }
  .nx-leather-pct-badge.down { color: #F87171; }

  /* =========================================================
     DESLIZADOR DE TARJETAS VERTICALES ESTILO REVOLUT (LIGHT & DARK)
     ========================================================= */
  .nx-rev-color-sheet {
    background: #FAFAFB !important;
    color: #111827 !important;
    max-height: 94dvh !important;
    overflow-y: auto;
  }
  .dark .nx-rev-color-sheet {
    background: #07080B !important;
    color: #FFFFFF !important;
    border-top: 1px solid rgba(255, 255, 255, 0.1) !important;
  }

  .nx-rev-showcase {
    width: 100%;
    user-select: none;
    margin-bottom: 12px;
  }

  .nx-rev-vtrack {
    display: flex;
    align-items: center;
    gap: 30px;
    perspective: 900px;
    perspective-origin: center;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-behavior: smooth;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    margin: 0 -20px;
    padding: 8px calc(50% - 86px) 14px;
  }
  .nx-rev-vtrack::-webkit-scrollbar {
    display: none;
  }
  .nx-rev-showcase.is-compact .nx-rev-vtrack {
    gap: 20px;
    padding: 4px calc(50% - 86px) 12px;
  }

  .nx-rev-vslide {
    flex: 0 0 212px;
    scroll-snap-align: center;
    scroll-snap-stop: always;
    cursor: pointer;
    outline: none;
    transform-style: preserve-3d;
    transform:
      translate3d(var(--rev-shift-x, 0px), 0, var(--rev-depth, -24px))
      rotateY(var(--rev-rotation, 0deg))
      scale(var(--rev-scale, 0.93));
    transition: transform 0.08s linear;
    opacity: 0.62;
  }
  .nx-rev-vslide + .nx-rev-vslide {
    margin-left: -22px;
  }
  .nx-rev-showcase.is-compact .nx-rev-vslide + .nx-rev-vslide {
    margin-left: -28px;
  }
  .nx-rev-vslide.is-active {
    --rev-depth: 0px;
    --rev-rotation: 0deg;
    --rev-scale: 1;
    opacity: 1;
  }
  @media (prefers-reduced-motion: reduce) {
    .nx-rev-vslide {
      transition: none;
    }
  }

  .nx-rev-vcard {
    position: relative;
    width: 100%;
    height: 336px;
    border-radius: 16px;
    border: 1.5px solid rgba(255, 255, 255, 0.42);
    box-shadow:
      0 20px 40px rgba(15, 23, 42, 0.18),
      inset 0 1px 1px rgba(255, 255, 255, 0.35);
    transform-style: preserve-3d;
    color: #FFFFFF;
    box-sizing: border-box;
  }
  .nx-rev-showcase.is-compact .nx-rev-vcard {
    height: 336px;
  }
  .dark .nx-rev-vcard {
    border-color: rgba(255, 255, 255, 0.35);
    box-shadow:
      0 22px 46px rgba(0, 0, 0, 0.68),
      inset 0 1px 1px rgba(255, 255, 255, 0.28);
  }

  .nx-rev-vcard-face,
  .nx-rev-vcard-back {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    backface-visibility: hidden;
  }
  .nx-rev-vcard-face {
    overflow: hidden;
    transform: translateZ(1px);
  }
  .nx-rev-vcard.is-crypto .nx-rev-vcard-face::before {
    display: none;
  }
  .nx-rev-vcard-back {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
    padding: 18px 16px;
    box-sizing: border-box;
    background: inherit;
    transform: rotateY(180deg) translateZ(1px);
  }
  .nx-rev-vcard-back-stripe {
    height: 42px;
    margin: 34px -16px 0;
    background: rgba(0, 0, 0, 0.64);
  }
  .nx-rev-vcard-back-cvv {
    min-height: 34px;
    padding: 0 10px;
    border-radius: 5px;
    background: rgba(255, 255, 255, 0.82);
    color: #252525;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 10px;
    letter-spacing: 0.08em;
  }
  .nx-rev-vcard-back-cvv strong {
    font-size: 12px;
    letter-spacing: 0.18em;
  }
  .nx-rev-vcard-back-footer {
    display: flex;
    flex-direction: column;
    gap: 5px;
    color: rgba(255, 255, 255, 0.86);
  }
  .nx-rev-vcard-back-footer strong {
    font-size: 15px;
    letter-spacing: -0.02em;
  }
  .nx-rev-vcard-back-footer span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 9px;
    letter-spacing: 0.14em;
    opacity: 0.65;
  }

  .nx-rev-vcard-holder {
    position: absolute;
    top: 22px;
    left: 18px;
    max-height: 190px;
    writing-mode: vertical-rl;
    text-orientation: mixed;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.14em;
    color: rgba(255, 255, 255, 0.62);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    z-index: 3;
  }

  .nx-rev-vcard-chip {
    position: absolute;
    top: 34px;
    left: 50%;
    transform: translateX(-50%);
    width: 33px;
    height: 43px;
    border-radius: 7px;
    background: linear-gradient(145deg, #E5E7EB 0%, #CBD5E1 48%, #94A3B8 100%);
    border: 1px solid rgba(255, 255, 255, 0.65);
    box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.8), 0 2px 6px rgba(0, 0, 0, 0.22);
    z-index: 3;
    overflow: hidden;
  }
  .nx-rev-vcard-chip-line {
    position: absolute;
    left: 0;
    right: 0;
    height: 1px;
    background: rgba(51, 65, 85, 0.28);
  }
  .nx-rev-vcard-chip-line.h1 { top: 14px; }
  .nx-rev-vcard-chip-line.h2 { bottom: 14px; }
  .nx-rev-vcard-chip-core {
    position: absolute;
    top: 8px;
    bottom: 8px;
    left: 10px;
    right: 10px;
    border: 1px solid rgba(51, 65, 85, 0.26);
    border-radius: 4px;
  }

  .nx-rev-vcard-brand {
    position: absolute;
    top: 22px;
    right: 17px;
    writing-mode: vertical-rl;
    text-orientation: mixed;
    font-size: 20px;
    font-weight: 800;
    letter-spacing: -0.03em;
    color: rgba(255, 255, 255, 0.9);
    z-index: 3;
  }

  .nx-rev-vcard-net {
    position: absolute;
    bottom: 22px;
    left: 16px;
    z-index: 3;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .nx-rev-vcard-visa {
    writing-mode: vertical-rl;
    text-orientation: mixed;
    font-size: 23px;
    font-weight: 900;
    font-style: italic;
    letter-spacing: -0.04em;
    color: rgba(255, 255, 255, 0.88);
    line-height: 1;
  }

  .nx-rev-vcard-amex {
    writing-mode: vertical-rl;
    text-orientation: mixed;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.1em;
    padding: 6px 3px;
    border-radius: 5px;
    border: 1px solid rgba(255, 255, 255, 0.55);
    color: rgba(255, 255, 255, 0.9);
  }

  .nx-rev-vcard-mc {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
  }
  .nx-rev-vcard-mc i {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.32);
    display: block;
  }

  .nx-rev-meta {
    text-align: center;
    padding: 4px 12px 0;
    margin-bottom: 14px;
  }
  .nx-rev-meta-title {
    display: block;
    font-size: 16.5px;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: #111827;
    margin-bottom: 6px;
  }
  .dark .nx-rev-meta-title {
    color: #FFFFFF;
  }
  .nx-rev-meta-desc {
    margin: 0 auto;
    max-width: 292px;
    font-size: 12.5px;
    line-height: 1.42;
    font-weight: 400;
    color: #6B7280;
    min-height: 36px;
  }
  .dark .nx-rev-meta-desc {
    color: rgba(255, 255, 255, 0.58);
  }

  .nx-rev-swatches {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 12px;
    overflow-x: auto;
    scrollbar-width: none;
    scroll-snap-type: x mandatory;
    width: 100%;
    max-width: 258px;
    box-sizing: border-box;
    padding: 4px 0 6px;
    margin: 0 auto 12px;
  }
  .nx-rev-swatches::-webkit-scrollbar {
    display: none;
  }

  .nx-rev-swatch-ring {
    width: 42px;
    height: 42px;
    border-radius: 999px;
    padding: 3px;
    border: 1px solid transparent;
    background: transparent;
    cursor: pointer;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    scroll-snap-align: center;
    transition: border-color 0.16s ease, transform 0.16s ease;
  }
  .nx-rev-swatch-ring:active {
    transform: scale(0.95);
  }
  .nx-rev-swatch-ring:focus-visible {
    outline: 2px solid #111827;
    outline-offset: 3px;
  }
  .nx-rev-swatch-ring.active {
    border-color: #111827;
  }
  .dark .nx-rev-swatch-ring.active {
    border-color: rgba(255, 255, 255, 0.92);
  }
  .dark .nx-rev-swatch-ring:focus-visible {
    outline-color: #FFFFFF;
  }

  .nx-rev-swatch-fill {
    width: 100%;
    height: 100%;
    border-radius: 999px;
    display: block;
    border: 1px solid rgba(0, 0, 0, 0.1);
  }

  .nx-rev-tier-note {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 500;
    color: #6B7280;
    margin-bottom: 4px;
  }
  .dark .nx-rev-tier-note {
    color: rgba(255, 255, 255, 0.78);
  }
  /* PASARELAS Y BOTONES AUXILIARES EN MODALES (LIGHT Y DARK MODE) */
  .nx-net-pill {
    height: 36px;
    padding: 0 14px;
    border-radius: 999px;
    border: 1px solid #EAECEF;
    background-color: #FFFFFF;
    color: #111827;
    font-size: 12.5px;
    font-weight: 500;
    cursor: pointer;
    font-family: inherit;
    transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease, transform 0.12s ease;
  }
  .nx-net-pill:active {
    transform: scale(0.95);
  }
  .dark .nx-net-pill {
    background-color: #101010;
    border-color: rgba(255, 255, 255, 0.1);
    color: rgba(255, 255, 255, 0.85);
  }
  .nx-net-pill.active {
    background-color: #111827;
    border-color: #111827;
    color: #FFFFFF;
    font-weight: 600;
  }
  .dark .nx-net-pill.active {
    background-color: #FFFFFF;
    border-color: #FFFFFF;
    color: #111827;
  }

  .nx-sheet-circle-btn {
    width: 34px;
    height: 34px;
    border-radius: 999px;
    border: 1px solid #EAECEF;
    background: #FFFFFF;
    color: #111827;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    flex-shrink: 0;
    transition: transform 0.12s ease, background-color 0.15s ease;
  }
  .nx-sheet-circle-btn:active {
    transform: scale(0.92);
  }
  .dark .nx-sheet-circle-btn {
    background: rgba(255, 255, 255, 0.08);
    border-color: rgba(255, 255, 255, 0.14);
    color: #FFFFFF;
  }

  .nx-settings-box {
    background: #FFFFFF;
    border: 1px solid #EAECEF;
    border-radius: 18px;
    padding: 14px 16px;
    margin-bottom: 14px;
  }
  .dark .nx-settings-box {
    background: #080808;
    border-color: rgba(255, 255, 255, 0.09);
  }
`;

const HomeOverview = ({
  query = "",
  onQueryChange,
  onOpenLimits,
  onQuickAction,
  onOpenProfile,
  onLongPressAvatar,
  onOpenMovements,
}) => {
  const {
    transactions,
    monthlyCategoryCaps = {},
    accountsVersion = 0,
    filters,
    activeProfile,
    activeProfileId,
    switchProfile,
    profiles = [],
    getTransactionsForProfile,
    isAmountsHidden,
    setIsAmountsHidden,
    addProfile,
    joinProfile,
    renameProfile,
    deleteActiveProfile,
    exportPdf,
    exportCsv,
    syncUser,
    deleteTransaction,
  } = useFinance();

  const [introStage, setIntroStage] = useState(() => {
    try {
      return sessionStorage.getItem(REVOLUT_INTRO_SESSION_KEY) ? "done" : "hold";
    } catch {
      return "hold";
    }
  });
  const [didHaveSplash] = useState(() => introStage === "hold");

  useEffect(() => {
    if (introStage === "done") return undefined;
    try {
      sessionStorage.setItem(REVOLUT_INTRO_SESSION_KEY, "1");
    } catch {}
    const leaveTimer = window.setTimeout(() => setIntroStage("leaving"), 520);
    const doneTimer = window.setTimeout(() => setIntroStage("done"), 980);
    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [morePopoverStyle, setMorePopoverStyle] = useState(null);
  const [isDarkStage, setIsDarkStage] = useState(false);
  const [isQuickActionsOpen, setIsQuickActionsOpen] = useState(false);

  const moreBtnRef = useRef(null);

  const toggleMoreMenu = () => {
    triggerHaptic();
    if (isMoreMenuOpen) {
      setIsMoreMenuOpen(false);
      return;
    }

    const btnEl = moreBtnRef.current;
    const darkActive = Boolean(
      btnEl?.closest(".dark") || document.documentElement.classList.contains("dark") || document.body.classList.contains("dark"),
    );
    setIsDarkStage(darkActive);

    if (btnEl) {
      const rect = btnEl.getBoundingClientRect();
      const rightOffset = Math.max(12, window.innerWidth - rect.right);
      const openUpwards = rect.top > 310;

      if (openUpwards) {
        setMorePopoverStyle({
          right: `${rightOffset}px`,
          bottom: `${window.innerHeight - rect.top + 10}px`,
          transformOrigin: "bottom right",
        });
      } else {
        setMorePopoverStyle({
          right: `${rightOffset}px`,
          top: `${rect.bottom + 10}px`,
          transformOrigin: "top right",
        });
      }
    }
    setIsMoreMenuOpen(true);
  };

  useEffect(() => {
    if (!isMoreMenuOpen) return undefined;
    const closeOnScrollOrResize = () => setIsMoreMenuOpen(false);
    window.addEventListener("resize", closeOnScrollOrResize);
    window.addEventListener("scroll", closeOnScrollOrResize, true);
    return () => {
      window.removeEventListener("resize", closeOnScrollOrResize);
      window.removeEventListener("scroll", closeOnScrollOrResize, true);
    };
  }, [isMoreMenuOpen]);

  const [walletStyle, setWalletStyle] = useState(() => {
    try {
      return localStorage.getItem(WALLET_STYLE_STORAGE_KEY) === "modern" ? "modern" : "classic";
    } catch {
      return "classic";
    }
  });

  const [walletColorId, setWalletColorId] = useState(() => {
    try {
      return localStorage.getItem(WALLET_LEATHER_STORAGE_KEY) || "saddle-brown";
    } catch {
      return "saddle-brown";
    }
  });
  const [isWalletSlimBarOpen, setIsWalletSlimBarOpen] = useState(false);
  const [isPressingWallet, setIsPressingWallet] = useState(false);

  const walletPressTimerRef = useRef(null);
  const walletPressOriginRef = useRef(null);
  const walletDidLongPressRef = useRef(false);

  const activeLeatherTheme = useMemo(
    () => WALLET_LEATHER_THEMES.find((t) => t.id === walletColorId) || WALLET_LEATHER_THEMES[0],
    [walletColorId],
  );

  const handleSelectWalletStyle = (nextStyle) => {
    triggerHaptic("light");
    setWalletStyle(nextStyle);
    try {
      localStorage.setItem(WALLET_STYLE_STORAGE_KEY, nextStyle);
    } catch {}
  };

  const handleSelectWalletColor = (id) => {
    triggerHaptic("light");
    setWalletColorId(id);
    try {
      localStorage.setItem(WALLET_LEATHER_STORAGE_KEY, id);
    } catch {}
  };

  const leatherCssVars = useMemo(
    () => ({
      "--wallet-img-filter": activeLeatherTheme.imgFilter,
      "--wallet-rim-bg": activeLeatherTheme.rimBg,
      "--wallet-stitch-color": activeLeatherTheme.stitchColor,
      "--wallet-eye-bg": activeLeatherTheme.eyeBg,
      "--wallet-eye-border": activeLeatherTheme.eyeBorder,
      "--modern-wallet-bg": activeLeatherTheme.modernBg,
      "--modern-wallet-pocket": activeLeatherTheme.modernPocket,
    }),
    [activeLeatherTheme],
  );

  const cancelWalletLongPress = () => {
    window.clearTimeout(walletPressTimerRef.current);
    setIsPressingWallet(false);
  };

  const handleWalletPointerDown = (e) => {
    if (e.target.closest(".nx-leather-eye-btn") || e.target.closest(".nx-modern-eye-btn")) return;
    if (e.button && e.button !== 0) return;

    walletDidLongPressRef.current = false;
    walletPressOriginRef.current = { x: e.clientX, y: e.clientY };
    setIsPressingWallet(true);

    window.clearTimeout(walletPressTimerRef.current);
    walletPressTimerRef.current = window.setTimeout(() => {
      walletDidLongPressRef.current = true;
      setIsPressingWallet(false);
      triggerHaptic("medium");
      setIsWalletSlimBarOpen(true);
    }, 550);
  };

  const handleWalletPointerMove = (e) => {
    if (!walletPressOriginRef.current) return;
    const dx = Math.abs(e.clientX - walletPressOriginRef.current.x);
    const dy = Math.abs(e.clientY - walletPressOriginRef.current.y);
    if (dx > 10 || dy > 10) {
      cancelWalletLongPress();
      walletPressOriginRef.current = null;
    }
  };

  const handleWalletPointerEnd = () => {
    cancelWalletLongPress();
    walletPressOriginRef.current = null;
  };

  // CREACIÓN DE CUENTA EN 2 PASOS (1: NOMBRE + PASARELA -> 2: DESLIZADOR VERTICAL REVOLUT)
  const [isNewAccountOpen, setIsNewAccountOpen] = useState(false);
  const [isNewAccountColorOpen, setIsNewAccountColorOpen] = useState(false);
  const [addAccountTab, setAddAccountTab] = useState("create");
  const [newAccountName, setNewAccountName] = useState("");
  const [selectedCardTheme, setSelectedCardTheme] = useState("metal-black");
  const [selectedCardNetwork, setSelectedCardNetwork] = useState("visa");
  const [joinCode, setJoinCode] = useState("");
  const [joinName, setJoinName] = useState("");
  const [newAccountError, setNewAccountError] = useState("");

  const [showSearch, setShowSearch] = useState(false);
  const [showAllTx, setShowAllTx] = useState(false);
  const [selectedTx, setSelectedTx] = useState(null);
  const [hoveredCat, setHoveredCat] = useState(null);
  const [homeWidgetVisibility, setHomeWidgetVisibility] = useState(
    () => getHomeWidgetVisibility(activeProfileId),
  );
  const [summarySlide, setSummarySlide] = useState("expenses");
  const summaryTouchStartRef = useRef(null);

  useEffect(() => {
    setHomeWidgetVisibility(getHomeWidgetVisibility(activeProfileId));
  }, [activeProfileId]);

  const toggleHomeWidget = (widget) => {
    triggerHaptic("light");
    setHomeWidgetVisibility((current) => {
      const next = { ...current, [widget]: !current[widget] };
      saveToLocalStorage(homeWidgetsStorageKey(activeProfileId), next);
      return next;
    });
  };

  const handleSummaryTouchStart = (event) => {
    const touch = event.touches[0];
    summaryTouchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleSummaryTouchEnd = (event) => {
    const start = summaryTouchStartRef.current;
    summaryTouchStartRef.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    if (Math.abs(deltaX) < 35 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
    triggerHaptic("light");
    setSummarySlide(deltaX < 0 ? "income" : "expenses");
  };

  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [previewAccountId, setPreviewAccountId] = useState(activeProfileId);
  const [frozenMap, setFrozenMap] = useState(() => {
    try { return JSON.parse(localStorage.getItem("balance-frozen-accounts") || "{}") || {}; } catch { return {}; }
  });
  const [metaVersion, setMetaVersion] = useState(0);

  const [isPickerSettingsOpen, setIsPickerSettingsOpen] = useState(false);
  const [editAccName, setEditAccName] = useState("");
  const [copiedAccCode, setCopiedAccCode] = useState(false);

  const scrollContainerRef = useRef(null);
  const pickerCarouselRef = useRef(null);
  const pickerScrollTimerRef = useRef(null);
  const longPressRef = useRef(null);
  const didLongPressRef = useRef(false);

  const [txSyncTick, setTxSyncTick] = useState(0);

  useEffect(() => {
    const handleTxUpdated = () => setTxSyncTick((t) => t + 1);
    window.addEventListener("finance:transactions-updated", handleTxUpdated);
    return () => window.removeEventListener("finance:transactions-updated", handleTxUpdated);
  }, []);

  const { pullY, isSnapping, onTouchStart, onTouchMove, onTouchEnd } =
    useElasticScroll(75, 0.35);

  useEffect(() => {
    const settleDelay = didHaveSplash ? 1750 : 1250;
    const settleTimer = window.setTimeout(() => {
      if (!navigator.userActivation || navigator.userActivation.hasBeenActive) {
        triggerHaptic("cardSettle");
      }
    }, settleDelay);
    return () => window.clearTimeout(settleTimer);
  }, [didHaveSplash]);

  useEffect(() => () => {
    window.clearTimeout(pickerScrollTimerRef.current);
    window.clearTimeout(walletPressTimerRef.current);
  }, []);

  const saveAccountMeta = (profileId, { themeId, networkId, createdDate }) => {
    try {
      const themes = JSON.parse(localStorage.getItem("balance-account-themes") || "{}") || {};
      const nets = JSON.parse(localStorage.getItem("balance-account-networks") || "{}") || {};
      const dates = JSON.parse(localStorage.getItem("balance-account-created-dates") || "{}") || {};
      if (themeId) themes[profileId] = themeId;
      if (networkId) nets[profileId] = networkId;
      if (createdDate) dates[profileId] = createdDate;
      localStorage.setItem("balance-account-themes", JSON.stringify(themes));
      localStorage.setItem("balance-account-networks", JSON.stringify(nets));
      localStorage.setItem("balance-account-created-dates", JSON.stringify(dates));
    } catch {}
    setMetaVersion((v) => v + 1);
  };

  const toggleFreezeAccount = (profileId) => {
    triggerHaptic("medium");
    const next = { ...frozenMap, [profileId]: !frozenMap[profileId] };
    setFrozenMap(next);
    try { localStorage.setItem("balance-frozen-accounts", JSON.stringify(next)); } catch {}
  };

  const updateAccountTheme = (profileId, themeId) => {
    triggerHaptic();
    saveAccountMeta(profileId, { themeId });
    try {
      const legacyStickers = JSON.parse(localStorage.getItem("balance-account-stickers") || "{}") || {};
      if (legacyStickers[profileId]) {
        delete legacyStickers[profileId];
        localStorage.setItem("balance-account-stickers", JSON.stringify(legacyStickers));
      }
    } catch {}
  };

  const updateAccountNetwork = (profileId, networkId) => {
    triggerHaptic();
    saveAccountMeta(profileId, { networkId });
  };

  const openAddAccountModal = () => {
    triggerHaptic("medium");
    setAddAccountTab("create");
    setNewAccountName("");
    setSelectedCardTheme("metal-black");
    setSelectedCardNetwork("visa");
    setJoinCode("");
    setJoinName("");
    setNewAccountError("");
    setIsNewAccountColorOpen(false);
    setIsNewAccountOpen(true);
  };

  const handleAdvanceToCardColor = (e) => {
    e.preventDefault();
    setNewAccountError("");
    const trimmed = newAccountName.trim();
    if (!trimmed) {
      setNewAccountError("Escribe un nombre para la cuenta.");
      return;
    }
    const duplicate = profiles.some(
      (p) => p.name.trim().toLowerCase() === trimmed.toLowerCase(),
    );
    if (duplicate) {
      setNewAccountError("Ya existe una cuenta con ese nombre.");
      return;
    }
    triggerHaptic("light");
    setIsNewAccountOpen(false);
    setIsNewAccountColorOpen(true);
  };

  const handleFinalizeCreateAccount = () => {
    setNewAccountError("");
    try {
      const created = addProfile(newAccountName.trim());
      if (created?.id) {
        saveAccountMeta(created.id, {
          themeId: selectedCardTheme,
          networkId: selectedCardNetwork,
          createdDate: getTodayStr(),
        });
      }
      triggerHaptic("success");
      setNewAccountName("");
      setIsNewAccountColorOpen(false);
    } catch (err) {
      setNewAccountError(err.message);
      setIsNewAccountColorOpen(false);
      setIsNewAccountOpen(true);
    }
  };

  const accountsWithCards = useMemo(() => {
    let savedThemes = {};
    let savedNets = {};
    try {
      savedThemes = JSON.parse(localStorage.getItem("balance-account-themes") || "{}") || {};
      savedNets = JSON.parse(localStorage.getItem("balance-account-networks") || "{}") || {};
    } catch {}

    const themeKeys = Object.keys(CARD_THEME_BGS);
    let legacyStickers = {};
    try {
      legacyStickers = JSON.parse(localStorage.getItem("balance-account-stickers") || "{}") || {};
    } catch {}
    const list = profiles.length > 0 ? profiles : activeProfile ? [activeProfile] : [];

    return list.map((p, idx) => {
      const storedTxs = getFromLocalStorage(`finance:${p.id}:transactions`);
      const pTxs = p.id === activeProfileId
        ? transactions
        : (Array.isArray(storedTxs)
          ? storedTxs
          : (getTransactionsForProfile ? getTransactionsForProfile(p.id) : []));

      const bal = (Array.isArray(pTxs) ? pTxs : []).reduce((acc, tx) => {
        const amt = Number(tx?.amount) || 0;
        if (!Number.isFinite(amt)) return acc;
        return tx.type === "Ingreso" ? acc + amt : tx.type === "Gasto" ? acc - amt : acc;
      }, 0);
      const storedThemeId = LEGACY_CRYPTO_CARD_THEMES[legacyStickers[p.id]]
        || savedThemes[p.id]
        || themeKeys[idx % themeKeys.length];
      const themeId = normalizeCryptoThemeId(storedThemeId);

      return {
        ...p,
        balance: bal,
        txs: Array.isArray(pTxs) ? pTxs : [],
        themeId,
        bg: CARD_THEME_BGS[themeId] || CARD_THEME_BGS["revolut-standard"],
        net: savedNets[p.id] || (idx % 2 === 0 ? "mastercard" : "visa"),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profiles, activeProfile, activeProfileId, transactions, getTransactionsForProfile, metaVersion, accountsVersion, txSyncTick]);

  const isActiveFrozen = Boolean(frozenMap[activeProfileId]);

  const openPickerAt = (profileId) => {
    triggerHaptic();
    const targetId = profileId || activeProfileId;
    setPreviewAccountId(targetId);
    setIsPickerOpen(true);
    window.requestAnimationFrame(() => {
      const el = pickerCarouselRef.current;
      if (!el) return;
      const idx = Math.max(0, accountsWithCards.findIndex((a) => a.id === targetId));
      const slide = el.children[idx];
      if (slide) el.scrollTo({ left: slide.offsetLeft - 24, behavior: "auto" });
    });
  };

  const handlePickerScroll = () => {
    const el = pickerCarouselRef.current;
    if (!el || accountsWithCards.length <= 1) return;
    window.clearTimeout(pickerScrollTimerRef.current);
    pickerScrollTimerRef.current = window.setTimeout(() => {
      const center = el.scrollLeft + el.clientWidth / 2;
      let closestIdx = 0;
      let minDist = Infinity;
      Array.from(el.children).forEach((child, idx) => {
        const cCenter = child.offsetLeft + child.clientWidth / 2;
        const d = Math.abs(center - cCenter);
        if (d < minDist) {
          minDist = d;
          closestIdx = idx;
        }
      });
      if (accountsWithCards[closestIdx]) setPreviewAccountId(accountsWithCards[closestIdx].id);
    }, 80);
  };

  const previewAccount = useMemo(
    () => accountsWithCards.find((a) => a.id === previewAccountId) || accountsWithCards[0],
    [accountsWithCards, previewAccountId],
  );

  const previewRecentTxs = useMemo(() => {
    if (!previewAccount) return [];
    return [...previewAccount.txs]
      .sort((a, b) => b.date.localeCompare(a.date) || String(b.id).localeCompare(String(a.id)))
      .slice(0, 3);
  }, [previewAccount]);

  const fanCards = useMemo(() => {
    return [
      ...accountsWithCards.filter((a) => a.id !== activeProfileId),
      ...accountsWithCards.filter((a) => a.id === activeProfileId),
    ].slice(-3);
  }, [accountsWithCards, activeProfileId]);

  const modernStackCards = useMemo(() => {
    const ordered = [
      ...accountsWithCards.filter((a) => a.id !== activeProfileId),
      ...accountsWithCards.filter((a) => a.id === activeProfileId),
    ].slice(-4);

    const posesByCount = {
      1: [{ ty: "60px", rot: "0deg" }],
      2: [{ ty: "42px", rot: "-6deg" }, { ty: "66px", rot: "0deg" }],
      3: [{ ty: "32px", rot: "10deg" }, { ty: "48px", rot: "-5deg" }, { ty: "68px", rot: "0deg" }],
      4: [{ ty: "26px", rot: "-9deg" }, { ty: "38px", rot: "9deg" }, { ty: "52px", rot: "-4deg" }, { ty: "68px", rot: "0deg" }],
    };

    const poses = posesByCount[ordered.length] || posesByCount[1];
    return ordered.map((card, idx) => ({ ...card, ...poses[idx] }));
  }, [accountsWithCards, activeProfileId]);

  const monthPrefix = `${filters.year}-${String(filters.month + 1).padStart(2, "0")}`;
  const monthName = new Intl.DateTimeFormat("es-ES", { month: "long" }).format(
    new Date(filters.year, filters.month, 1),
  );
  const capitalizedMonth = monthName.charAt(0).toUpperCase() + monthName.slice(1);
  const monthlyTransactions = useMemo(
    () => transactions.filter((tx) => typeof tx.date === "string" && tx.date.startsWith(monthPrefix)),
    [transactions, monthPrefix],
  );

  const previewMonthMetrics = useMemo(() => {
    if (!previewAccount) return { expenses: 0, income: 0, net: 0, count: 0 };
    return (previewAccount.txs || []).reduce(
      (acc, tx) => {
        if (typeof tx?.date !== "string" || !tx.date.startsWith(monthPrefix)) return acc;
        const amt = Math.abs(Number(tx.amount) || 0);
        if (!Number.isFinite(amt)) return acc;
        acc.count += 1;
        if (tx.type === "Gasto") {
          acc.expenses += amt;
          acc.net -= amt;
        } else if (tx.type === "Ingreso") {
          acc.income += amt;
          acc.net += amt;
        }
        return acc;
      },
      { expenses: 0, income: 0, net: 0, count: 0 },
    );
  }, [previewAccount, monthPrefix]);

  const previousMonthTotals = useMemo(() => {
    const prevDate = new Date(filters.year, filters.month - 1, 1);
    const prevPrefix = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, "0")}`;
    return transactions.reduce((acc, tx) => {
      if (typeof tx.date !== "string" || !tx.date.startsWith(prevPrefix)) return acc;
      const amt = Number(tx.amount) || 0;
      if (!Number.isFinite(amt) || amt <= 0) return acc;
      if (tx.type === "Ingreso") acc.income += amt;
      if (tx.type === "Gasto") acc.expenses += amt;
      return acc;
    }, { income: 0, expenses: 0 });
  }, [transactions, filters.year, filters.month]);

  const totals = useMemo(
    () => monthlyTransactions.reduce((acc, tx) => {
      const amt = Number(tx.amount);
      if (!Number.isFinite(amt) || amt <= 0) return acc;
      if (tx.type === "Ingreso") acc.income += amt;
      if (tx.type === "Gasto") acc.expenses += amt;
      return acc;
    }, { income: 0, expenses: 0 }),
    [monthlyTransactions],
  );

  const expenseDiff = totals.expenses - previousMonthTotals.expenses;
  const incomeDiff = totals.income - previousMonthTotals.income;

  const availableThisMonth = totals.income - totals.expenses;
  const availableLastMonth = previousMonthTotals.income - previousMonthTotals.expenses;
  const availablePct = useMemo(() => {
    if (availableLastMonth === 0) {
      if (availableThisMonth === 0) return 0;
      return availableThisMonth > 0 ? 100 : -100;
    }
    return Math.round(((availableThisMonth - availableLastMonth) / Math.abs(availableLastMonth)) * 100);
  }, [availableThisMonth, availableLastMonth]);
  const isAvailableUp = availableThisMonth >= availableLastMonth;

  const { spendWidgetChart, incomeWidgetChart } = useMemo(() => {
    const daysInMonth = new Date(filters.year, filters.month + 1, 0).getDate();
    const today = new Date();
    const isCurrentMonth = filters.year === today.getFullYear() && filters.month === today.getMonth();
    const isPastMonth = filters.year < today.getFullYear() || (filters.year === today.getFullYear() && filters.month < today.getMonth());
    const cutoffDay = isCurrentMonth ? Math.min(daysInMonth, Math.max(1, today.getDate())) : (isPastMonth ? daysInMonth : 1);

    const buildChart = (txType) => {
      const daily = Array(daysInMonth).fill(0);
      monthlyTransactions.filter((tx) => tx.type === txType).forEach((tx) => {
        const day = parseInt(tx.date.split("-")[2], 10);
        if (day >= 1 && day <= daysInMonth) daily[day - 1] += Number(tx.amount) || 0;
      });

      let running = 0;
      const cumulative = daily.map((val, idx) => {
        running += val;
        return { day: idx + 1, value: running };
      });

      const currentVal = cumulative[cutoffDay - 1]?.value || 0;
      const maxY = Math.max(currentVal, 1);
      const toCoord = (day, val) => ({
        x: ((day - 1) / Math.max(1, daysInMonth - 1)) * 140,
        y: 42 - (val / maxY) * 32,
      });

      const pts = cumulative.slice(0, cutoffDay).map((item) => toCoord(item.day, item.value));
      const actualPath = pts.map((pt, i) => `${i === 0 ? "M" : "L"}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(" ");
      const last = pts[pts.length - 1] || { x: 0, y: 42 };
      const actualArea = `${actualPath} L${last.x.toFixed(1)} 46 L0 46 Z`;
      return { actualPath, actualArea };
    };

    return {
      spendWidgetChart: buildChart("Gasto"),
      incomeWidgetChart: buildChart("Ingreso"),
    };
  }, [monthlyTransactions, filters.year, filters.month]);

  const summaryMetric = summarySlide === "expenses"
    ? {
      label: "Gastos este mes",
      total: totals.expenses,
      diff: expenseDiff,
      color: "#D93829",
      chart: spendWidgetChart,
      chartId: "nxWhSummarySpendFill",
    }
    : {
      label: "Ingresos este mes",
      total: totals.income,
      diff: incomeDiff,
      color: "#10B981",
      chart: incomeWidgetChart,
      chartId: "nxWhSummaryIncomeFill",
    };

  const walletBalance = availableThisMonth;

  const formattedModernBalance = formatEuro(walletBalance, { minDecimals: 2, maxDecimals: 2 });
  const modernCommaIdx = formattedModernBalance.indexOf(",");
  const modernBalanceInt = isAmountsHidden
    ? "€••••"
    : (modernCommaIdx === -1 ? formattedModernBalance : formattedModernBalance.slice(0, modernCommaIdx));
  const modernBalanceDec = isAmountsHidden || modernCommaIdx === -1
    ? ""
    : formattedModernBalance.slice(modernCommaIdx);

  const { totalWealth, allAccountsMonthlyDelta } = useMemo(() => {
    const accountList = profiles.length > 0 ? profiles : activeProfile ? [activeProfile] : [];
    let wealth = 0;
    let monthlyDelta = 0;

    accountList.forEach((profile) => {
      const storedTxs = getFromLocalStorage(`finance:${profile.id}:transactions`);
      const pTxs = Array.isArray(storedTxs)
        ? storedTxs
        : (getTransactionsForProfile ? getTransactionsForProfile(profile.id) : []);

      (Array.isArray(pTxs) ? pTxs : []).forEach((tx) => {
        const amt = Number(tx?.amount) || 0;
        if (!Number.isFinite(amt)) return;
        if (tx.type === "Ingreso") {
          wealth += amt;
          if (typeof tx.date === "string" && tx.date.startsWith(monthPrefix)) monthlyDelta += amt;
        } else if (tx.type === "Gasto") {
          wealth -= amt;
          if (typeof tx.date === "string" && tx.date.startsWith(monthPrefix)) monthlyDelta -= amt;
        }
      });
    });

    return { totalWealth: wealth, allAccountsMonthlyDelta: monthlyDelta };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profiles, activeProfile, getTransactionsForProfile, monthPrefix, accountsVersion, txSyncTick]);

  const categoryDonut = useMemo(() => {
    const map = {};
    monthlyTransactions
      .filter((tx) => tx.type === "Gasto")
      .forEach((tx) => {
        const cat = tx.category || "Otros";
        map[cat] = (map[cat] || 0) + (Number(tx.amount) || 0);
      });

    const sorted = Object.entries(map)
      .map(([name, amount]) => {
        const limit = Number(monthlyCategoryCaps?.[name]) || 0;
        return {
          name,
          amount,
          limit,
          isOverLimit: limit > 0 && amount > limit,
          color: getCategoryVisuals(name, "Gasto").bg,
        };
      })
      .sort((a, b) => b.amount - a.amount);

    const items = sorted.length > 8
      ? [
          ...sorted.slice(0, 7),
          { name: "Otros", amount: sorted.slice(7).reduce((s, i) => s + i.amount, 0), limit: 0, isOverLimit: false, color: "#6B7280" },
        ]
      : sorted;

    const segments = items.map((item) => ({
      ...item,
      share: totals.expenses > 0 ? Math.round((item.amount / totals.expenses) * 100) : 0,
    }));

    return { items, segments };
  }, [monthlyTransactions, totals.expenses, monthlyCategoryCaps]);

  const displayMoney = (val) => (isAmountsHidden ? "€••••" : formatEuro(val, { minDecimals: 2, maxDecimals: 2 }));

  const displayCompactMoney = (val) => {
    if (isAmountsHidden) return "€••••";
    const num = Number(val) || 0;
    const isWhole = Number.isInteger(num);
    return formatEuro(num, { minDecimals: isWhole ? 0 : 2, maxDecimals: 2 });
  };

  const formatDonutTotal = (val) => {
    if (isAmountsHidden) return "€••••";
    if (Math.abs(val) >= 1000) {
      const kVal = (Math.abs(val) / 1000).toFixed(1).replace(".0", "").replace(".", ",");
      return `${val < 0 ? "-" : ""}€${kVal}K`;
    }
    return displayCompactMoney(val);
  };

  const { groupedMonths, hasMoreToExpand } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = transactions
      .filter((tx) => `${tx.description || ""} ${tx.category} ${tx.paymentMethod || ""}`.toLowerCase().includes(q))
      .sort((a, b) => b.date.localeCompare(a.date) || String(b.id).localeCompare(String(a.id)));

    const map = new Map();
    filtered.forEach((tx) => {
      const key = typeof tx.date === "string" && tx.date.length >= 7 ? tx.date.slice(0, 7) : monthPrefix;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(tx);
    });

    const allGroups = Array.from(map.entries()).map(([ym, list]) => {
      const [yStr, mStr] = ym.split("-");
      const label = new Intl.DateTimeFormat("es-ES", { month: "long" }).format(
        new Date(Number(yStr) || filters.year, (Number(mStr) || 1) - 1, 1),
      );
      return { ym, label, items: list };
    });

    if (showAllTx) return { groupedMonths: allGroups, hasMoreToExpand: allGroups.length > 0 };

    const currentMonthGroup = allGroups.find((g) => g.ym === monthPrefix);
    const totalCount = filtered.length;

    if (!currentMonthGroup) return { groupedMonths: [], hasMoreToExpand: totalCount > 0 };

    return {
      groupedMonths: [{ ...currentMonthGroup, items: currentMonthGroup.items.slice(0, 5) }],
      hasMoreToExpand: totalCount > 5 || allGroups.length > 1,
    };
  }, [transactions, query, showAllTx, monthPrefix, filters.year]);

  const bootOffsetMs = didHaveSplash ? "440ms" : "0ms";

  const selectedNetworkLabel = useMemo(
    () => HOME_CARD_NETWORKS.find((n) => n.id === selectedCardNetwork)?.label || "Visa",
    [selectedCardNetwork],
  );

  const selectedThemeMeta = useMemo(
    () => HOME_CARD_THEMES.find((t) => t.id === selectedCardTheme) || HOME_CARD_THEMES[0],
    [selectedCardTheme],
  );

  return (
    <div
      ref={scrollContainerRef}
      className={`elastic-scroll-wrapper ${isSnapping ? "snapping" : ""}`}
      style={{
        position: "relative",
        transform: pullY ? `translate3d(0, ${pullY}px, 0)` : undefined,
      }}
      onTouchStart={onTouchStart}
      onTouchMove={(e) => onTouchMove(e, scrollContainerRef.current?.closest(".screen-content"))}
      onTouchEnd={onTouchEnd}
      onTouchCancel={onTouchEnd}
    >
      <style>{HOME_WALLET_CSS}</style>

      {introStage !== "done" && createPortal(
        <div className={`nx-rev-splash ${introStage === "leaving" ? "is-leaving" : ""}`} aria-hidden="true">
          <div className="nx-rev-splash-mark-wrap">
            <span className="nx-rev-splash-ring" />
            <div className="nx-rev-splash-glyph">W</div>
          </div>
          <span className="nx-rev-splash-word">Wallet</span>
        </div>,
        document.body,
      )}

      {/* MENÚ MÁS EN PORTAL (SIEMPRE POR ENCIMA DE LA CARTERA Y CABECERA, CON LIQUID GLASS REAL) */}
      {isMoreMenuOpen && createPortal(
        <>
          <div
            className="nx-more-backdrop"
            onClick={() => setIsMoreMenuOpen(false)}
            aria-hidden="true"
          />
          <div
            className={`nx-more-popover ${isDarkStage ? "is-dark" : ""}`}
            style={morePopoverStyle || { right: "18px", bottom: "180px" }}
            role="menu"
          >
            <button
              type="button"
              className="nx-more-item"
              onClick={() => { triggerHaptic(); setIsMoreMenuOpen(false); setShowSearch((prev) => !prev); }}
            >
              <span className="nx-more-icon"><Search size={20} strokeWidth={1.75} /></span>
              <span>Buscar</span>
            </button>

            <div className="nx-more-sep" aria-hidden="true" />
            <div className="nx-more-section-label">Widgets del inicio</div>
            <button
              type="button"
              role="menuitemcheckbox"
              aria-checked={homeWidgetVisibility.expenses}
              className="nx-more-item nx-more-widget-toggle"
              onClick={() => toggleHomeWidget("expenses")}
            >
              <span>Gastos este mes</span>
              <span className="nx-more-widget-toggle-mark" aria-hidden="true" />
            </button>
            <button
              type="button"
              role="menuitemcheckbox"
              aria-checked={homeWidgetVisibility.income}
              className="nx-more-item nx-more-widget-toggle"
              onClick={() => toggleHomeWidget("income")}
            >
              <span>Ingresos este mes</span>
              <span className="nx-more-widget-toggle-mark" aria-hidden="true" />
            </button>

            <div className="nx-more-sep" aria-hidden="true" />
            <button
              type="button"
              className="nx-more-item"
              onClick={() => { triggerHaptic(); setIsMoreMenuOpen(false); onOpenMovements?.(); }}
            >
              <span className="nx-more-icon"><BarChart2 size={20} strokeWidth={1.75} /></span>
              <span>Ver cuentas</span>
            </button>

            <div className="nx-more-sep" aria-hidden="true" />

            <button
              type="button"
              className="nx-more-item"
              onClick={() => { triggerHaptic(); setIsMoreMenuOpen(false); setIsWalletSlimBarOpen(true); }}
            >
              <span className="nx-more-icon">
                {walletStyle === "modern" ? (
                  <Sparkles size={20} strokeWidth={1.75} />
                ) : (
                  <Palette size={20} strokeWidth={1.75} />
                )}
              </span>
              <span>Estilo de cartera</span>
            </button>

            <button
              type="button"
              className="nx-more-item"
              onClick={() => { triggerHaptic(); setIsMoreMenuOpen(false); openAddAccountModal(); }}
            >
              <span className="nx-more-icon"><FolderPlus size={20} strokeWidth={1.75} /></span>
              <span>Nueva cuenta</span>
            </button>

            <div className="nx-more-sep" aria-hidden="true" />

            <button
              type="button"
              className="nx-more-item"
              onClick={() => { triggerHaptic(); setIsMoreMenuOpen(false); exportPdf?.(); }}
            >
              <span className="nx-more-icon"><FileText size={20} strokeWidth={1.75} /></span>
              <span>Extracto PDF</span>
            </button>

            <button
              type="button"
              className="nx-more-item"
              onClick={() => { triggerHaptic(); setIsMoreMenuOpen(false); exportCsv?.(); }}
            >
              <span className="nx-more-icon"><ArrowLeftRight size={20} strokeWidth={1.75} /></span>
              <span>Exportar CSV</span>
            </button>

            {profiles.length > 1 && (
              <>
                <div className="nx-more-sep" aria-hidden="true" />
                <button
                  type="button"
                  className="nx-more-item danger"
                  onClick={() => {
                    triggerHaptic();
                    setIsMoreMenuOpen(false);
                    deleteActiveProfile?.().catch((err) => alert(err.message));
                  }}
                >
                  <span className="nx-more-icon"><Trash2 size={20} strokeWidth={1.75} /></span>
                  <span>Eliminar cuenta</span>
                </button>
              </>
            )}
          </div>
        </>,
        document.body,
      )}

      <div className="nx-wallet-home is-boot-anim" style={{ "--boot-offset": bootOffsetMs }}>
        <div className="nx-wh-header nx-boot-header">
          <button
            type="button"
            className="nx-wh-circle-btn"
            onClick={() => {
              triggerHaptic();
              setIsQuickActionsOpen((prev) => {
                const next = !prev;
                if (!next) setIsMoreMenuOpen(false);
                return next;
              });
            }}
            aria-label="Acciones rápidas"
            aria-expanded={isQuickActionsOpen}
          >
            <Menu size={18} strokeWidth={2.2} />
          </button>

          <div
            className="nx-wh-title-wrap"
            onPointerDown={() => {
              didLongPressRef.current = false;
              longPressRef.current = window.setTimeout(() => {
                didLongPressRef.current = true;
                onLongPressAvatar?.();
              }, 500);
            }}
            onPointerUp={() => window.clearTimeout(longPressRef.current)}
            onPointerLeave={() => window.clearTimeout(longPressRef.current)}
            onClick={() => {
              if (didLongPressRef.current) {
                didLongPressRef.current = false;
                return;
              }
              onOpenProfile?.();
            }}
            style={{ cursor: "pointer" }}
          >
                <img
                  src="/apple-touch-icon-favicon.png"
                  alt=""
                  width={35}
                  className=""
                  draggable={false}
                />            
                <p className="nx-wh-subtitle">{capitalizedMonth} · Mis Tarjetas y Movimientos</p>
          </div>

          <button type="button" className="nx-wh-circle-btn" onClick={openAddAccountModal} aria-label="Nueva cuenta">
            <Plus size={19} strokeWidth={2.3} />
          </button>
        </div>

        {(showSearch || query) && (
          <div className="nx-wh-search">
            <Search size={14} strokeWidth={2} />
            <input
              value={query}
              onChange={(e) => onQueryChange?.(e.target.value)}
              placeholder="Buscar movimientos..."
              autoFocus={showSearch}
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange?.("")}
                style={{ background: "transparent", border: 0, color: "inherit", display: "flex", padding: 0, cursor: "pointer" }}
              >
                <X size={13} />
              </button>
            )}
          </div>
        )}

        {walletStyle === "modern" ? (
          <div
            className={`nx-modern-wallet-outer nx-boot-wallet ${isPressingWallet ? "is-pressing" : ""} ${isWalletSlimBarOpen ? "is-customizing" : ""}`}
            style={leatherCssVars}
            onContextMenu={(e) => e.preventDefault()}
          >
            <div
              className="nx-modern-wallet-card"
              onPointerDown={handleWalletPointerDown}
              onPointerMove={handleWalletPointerMove}
              onPointerUp={handleWalletPointerEnd}
              onPointerCancel={handleWalletPointerEnd}
              onPointerLeave={handleWalletPointerEnd}
              onContextMenu={(e) => e.preventDefault()}
              onClick={() => {
                if (walletDidLongPressRef.current) {
                  walletDidLongPressRef.current = false;
                  return;
                }
                openPickerAt(activeProfileId);
              }}
              role="button"
              tabIndex={0}
              aria-label="Toca para cambiar de tarjeta, mantén pulsado para personalizar"
            >
              <span className="nx-modern-wallet-title">Wallet</span>

              <div className="nx-modern-wallet-stack">
                {modernStackCards.map((card, idx) => {
                  const isLightCard = card.bg.includes("#CBD5E1")
                    || card.bg.includes("#E2E8F0")
                    || card.themeId === "crypto-dogecoin";
                  const isCardFrozen = Boolean(frozenMap[card.id]);
                  const delayMs = (didHaveSplash ? 500 : 60) + idx * 130;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      className="nx-modern-mini-card"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        openPickerAt(card.id);
                      }}
                      style={{
                        background: card.bg,
                        "--ty": card.ty,
                        "--rot": card.rot,
                        "--delay": `${delayMs}ms`,
                        zIndex: idx + 1,
                      }}
                      aria-label={`Ver tarjeta ${card.name}`}
                    >
                      {isCardFrozen && <div className="nx-frost-overlay" />}
                      {card.themeId.startsWith("crypto-") ? (
                        <span className="nx-crypto-network-mark">
                          <ModernNetworkMark net={card.net} isLight={isLightCard} />
                        </span>
                      ) : (
                        <ModernNetworkMark net={card.net} isLight={isLightCard} />
                      )}
                      <span
                        style={{
                          fontSize: "11.5px",
                          fontWeight: 600,
                          position: "relative",
                          zIndex: 3,
                          color: isLightCard ? "rgba(15, 23, 42, 0.78)" : "rgba(255, 255, 255, 0.9)",
                        }}
                      >
                        {card.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="nx-modern-wallet-pocket">
                <span className="nx-modern-balance-label">
                  Disponible · {activeProfile?.name || "Personal"}
                  {isActiveFrozen ? <Snowflake size={12} style={{ color: "#38BDF8" }} /> : null}
                </span>

                <div className="nx-modern-balance-row">
                  <strong className="nx-modern-balance-val privacy-sensitive">
                    {modernBalanceInt}
                    {modernBalanceDec && <span className="nx-modern-balance-dec">{modernBalanceDec}</span>}
                  </strong>

                  {!isAmountsHidden && (
                    <span className={`nx-leather-pct-badge ${isAvailableUp ? "up" : "down"}`}>
                      {availablePct > 0 ? `+${availablePct}%` : `${availablePct}%`}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  className="nx-modern-eye-btn"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerHaptic();
                    setIsAmountsHidden?.((prev) => !prev);
                  }}
                  aria-label={isAmountsHidden ? "Mostrar importes" : "Ocultar importes"}
                >
                  {isAmountsHidden ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div
            className={`nx-leather-stage nx-boot-wallet ${isPressingWallet ? "is-pressing" : ""} ${isWalletSlimBarOpen ? "is-customizing" : ""}`}
            style={leatherCssVars}
            onContextMenu={(e) => e.preventDefault()}
          >
            <div className="nx-leather-back-rim" aria-hidden="true" />

            <div className="nx-leather-fan">
              {fanCards.map((card, idx) => {
                const isCardFrozen = Boolean(frozenMap[card.id]);
                const cardDelayMs = (didHaveSplash ? 520 : 80) + idx * 110;
                return (
                  <button
                    key={card.id}
                    type="button"
                    className="nx-leather-fan-card"
                    onClick={() => openPickerAt(card.id)}
                    style={{
                      background: card.bg,
                      "--ty": `${idx * 13}px`,
                      "--card-delay": `${cardDelayMs}ms`,
                      zIndex: idx + 1,
                    }}
                    aria-label={`Ver tarjeta ${card.name}`}
                  >
                    {isCardFrozen && <div className="nx-frost-overlay" />}
                    <span style={{ position: "relative", zIndex: 3, fontSize: "12.5px", fontWeight: 700, letterSpacing: "-0.01em" }}>
                      {card.name}
                    </span>
                    {card.themeId.startsWith("crypto-") ? (
                      <span className="nx-crypto-network-mark">
                        <ModernNetworkMark net={card.net} isLight={card.themeId === "crypto-dogecoin"} />
                      </span>
                    ) : card.net === "visa" ? (
                      <span style={{ position: "relative", zIndex: 3, fontSize: "13.5px", fontWeight: 800, fontStyle: "italic", letterSpacing: "-0.04em" }}>VISA</span>
                    ) : card.net === "none" ? null : (
                      <span style={{ position: "relative", zIndex: 3, display: "inline-flex", alignItems: "center" }}>
                        <i style={{ width: "15px", height: "15px", borderRadius: "50%", background: "#EB001B", display: "inline-block" }} />
                        <i style={{ width: "15px", height: "15px", borderRadius: "50%", background: "#F79E1B", marginLeft: "-6px", opacity: 0.92, display: "inline-block" }} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div
              className="nx-leather-pouch"
              onPointerDown={handleWalletPointerDown}
              onPointerMove={handleWalletPointerMove}
              onPointerUp={handleWalletPointerEnd}
              onPointerCancel={handleWalletPointerEnd}
              onPointerLeave={handleWalletPointerEnd}
              onContextMenu={(e) => e.preventDefault()}
              onClick={() => {
                if (walletDidLongPressRef.current) {
                  walletDidLongPressRef.current = false;
                  return;
                }
                openPickerAt(activeProfileId);
              }}
              role="button"
              tabIndex={0}
              aria-label="Toca para cambiar de tarjeta o mantén pulsado para personalizar la cartera"
            >
              <img src="/wallet_pouch.png" alt="" className="nx-leather-pouch-img" draggable={false} />

              <div>
                <span className="nx-leather-balance-lbl">
                  Disponible · {activeProfile?.name || "Personal"}
                  {isActiveFrozen ? <Snowflake size={12} style={{ color: "#38BDF8", marginLeft: "5px" }} /> : ""}
                </span>
                <div className="nx-leather-balance-row">
                  <strong className="nx-leather-balance-val privacy-sensitive">{displayMoney(walletBalance)}</strong>
                  {!isAmountsHidden && (
                    <span className={`nx-leather-pct-badge ${isAvailableUp ? "up" : "down"}`}>
                      {availablePct > 0 ? `+${availablePct}%` : `${availablePct}%`}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                className="nx-leather-eye-btn"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  triggerHaptic();
                  setIsAmountsHidden?.((prev) => !prev);
                }}
                aria-label={isAmountsHidden ? "Mostrar importes" : "Ocultar importes"}
              >
                {isAmountsHidden ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>
        )}

        {isQuickActionsOpen && (
          <div className="nx-wh-actions is-open">
            <button
              type="button"
              className="nx-wh-action-btn"
              style={{ opacity: isActiveFrozen ? 0.45 : 1 }}
              onClick={() => {
                if (isActiveFrozen) { triggerHaptic("error"); return; }
                setIsMoreMenuOpen(false);
                onQuickAction?.("income");
              }}
            >
              <span className="nx-wh-action-icon"><Plus size={18} strokeWidth={2.1} /></span>
              <span className="nx-wh-action-lbl">Ingreso</span>
            </button>

            <button
              type="button"
              className="nx-wh-action-btn"
              style={{ opacity: isActiveFrozen ? 0.45 : 1 }}
              onClick={() => {
                if (isActiveFrozen) { triggerHaptic("error"); return; }
                setIsMoreMenuOpen(false);
                onQuickAction?.("expense");
              }}
            >
              <span className="nx-wh-action-icon"><Shuffle size={16} strokeWidth={2.1} /></span>
              <span className="nx-wh-action-lbl">Gasto</span>
            </button>

            <button
              type="button"
              className="nx-wh-action-btn"
              onClick={() => { setIsMoreMenuOpen(false); onOpenLimits?.(); }}
            >
              <span className="nx-wh-action-icon"><Landmark size={16} strokeWidth={2.1} /></span>
              <span className="nx-wh-action-lbl">Topes</span>
            </button>

            <button
              ref={moreBtnRef}
              type="button"
              className="nx-wh-action-btn"
              onClick={toggleMoreMenu}
              aria-expanded={isMoreMenuOpen}
            >
              <span className="nx-wh-action-icon"><MoreHorizontal size={18} strokeWidth={2.1} /></span>
              <span className="nx-wh-action-lbl">Más</span>
            </button>
          </div>
        )}

        {(homeWidgetVisibility.expenses || homeWidgetVisibility.income) && (
        <div
          className="nx-wh-top-duo nx-boot-top-duo"
          style={{ gridTemplateColumns: homeWidgetVisibility.expenses && homeWidgetVisibility.income ? undefined : "1fr" }}
        >
          {homeWidgetVisibility.expenses && (
          <button
            type="button"
            className="nx-wh-mini-stat"
            onClick={() => {
              triggerHaptic("light");
              onOpenMovements?.();
            }}
          >
            <div>
              <span className="nx-wh-mini-lbl">Gastos este mes</span>
              <strong className="nx-wh-mini-val privacy-sensitive">
                {displayMoney(totals.expenses)}
              </strong>
              <span
                className="nx-wh-mini-delta privacy-sensitive"
                style={{ color: expenseDiff >= 0 ? "#D93829" : "#10B981" }}
              >
                {expenseDiff >= 0 ? "▲ " : "▼ "}
                {displayCompactMoney(Math.abs(expenseDiff))}
              </span>
            </div>

            <svg
              viewBox="0 0 140 46"
              preserveAspectRatio="none"
              style={{ width: "100%", height: "32px", marginTop: "8px", overflow: "visible" }}
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="nxWhTopSpendFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D93829" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#D93829" stopOpacity="0.01" />
                </linearGradient>
              </defs>
              <path d={spendWidgetChart.actualArea} fill="url(#nxWhTopSpendFill)" />
              <path
                d={spendWidgetChart.actualPath}
                fill="none"
                stroke="#D93829"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
            </svg>
          </button>
          )}

          {homeWidgetVisibility.income && (
          <button
            type="button"
            className="nx-wh-mini-stat"
            onClick={() => {
              triggerHaptic("light");
              onOpenMovements?.();
            }}
          >
            <div>
              <span className="nx-wh-mini-lbl">Ingresos este mes</span>
              <strong className="nx-wh-mini-val privacy-sensitive">
                {displayMoney(totals.income)}
              </strong>
              <span
                className="nx-wh-mini-delta privacy-sensitive"
                style={{ color: incomeDiff >= 0 ? "#10B981" : "#D93829" }}
              >
                {incomeDiff >= 0 ? "▲ " : "▼ "}
                {displayCompactMoney(Math.abs(incomeDiff))}
              </span>
            </div>

            <svg
              viewBox="0 0 140 46"
              preserveAspectRatio="none"
              style={{ width: "100%", height: "32px", marginTop: "8px", overflow: "visible" }}
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="nxWhTopIncomeFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10B981" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0.01" />
                </linearGradient>
              </defs>
              <path d={incomeWidgetChart.actualArea} fill="url(#nxWhTopIncomeFill)" />
              <path
                d={incomeWidgetChart.actualPath}
                fill="none"
                stroke="#10B981"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
            </svg>
          </button>
          )}
        </div>
        )}

        <div className="nx-boot-feed">
          <h2 className="nx-wh-section-heading">Movimientos</h2>

          {groupedMonths.length > 0 ? (
            <>
              {groupedMonths.map((group) => (
                <div key={group.ym}>
                  <div className="nx-wh-month-label">{group.label}</div>
                  <div className="nx-wh-tx-card">
                    {group.items.map((tx) => (
                      <TransactionItem key={tx.id} transaction={tx} />
                    ))}
                  </div>
                </div>
              ))}

              {hasMoreToExpand && (
                <button
                  type="button"
                  onClick={() => { triggerHaptic(); setShowAllTx((prev) => !prev); }}
                  style={{
                    width: "100%",
                    background: "transparent",
                    border: 0,
                    color: "#6B7280",
                    fontFamily: "inherit",
                    fontSize: "13px",
                    fontWeight: 600,
                    padding: "2px 0 18px",
                    cursor: "pointer",
                  }}
                >
                  {showAllTx ? "Mostrar menos" : "Ver todos los movimientos"}
                </button>
              )}
            </>
          ) : (
            <div className="nx-wh-tx-card" style={{ padding: "22px 16px", textAlign: "center" }}>
              <p style={{ margin: 0, fontSize: "13px", color: "#9CA3AF" }}>Sin movimientos este mes.</p>
              {hasMoreToExpand && (
                <button
                  type="button"
                  onClick={() => { triggerHaptic(); setShowAllTx(true); }}
                  style={{
                    marginTop: "10px",
                    background: "transparent",
                    border: 0,
                    color: "var(--primary)",
                    fontFamily: "inherit",
                    fontSize: "13px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Ver movimientos anteriores
                </button>
              )}
            </div>
          )}
        </div>

        <div className="nx-boot-widgets">
          <h2 className="nx-wh-section-heading">Resumen</h2>

          <div className="nx-wh-widgets-grid">
            <button
              type="button"
              className="nx-wh-widget"
              style={{ minHeight: "168px", order: 2 }}
              onClick={onOpenMovements}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", width: "100%", gap: "12px" }}>
                <div>
                  <span style={{ fontSize: "12px", color: "#9CA3AF", fontWeight: 500, display: "block" }}>
                    Patrimonio total
                  </span>
                  <strong className="privacy-sensitive" style={{ fontSize: "22px", fontWeight: 700, display: "block", marginTop: "5px", letterSpacing: "-0.02em" }}>
                    {displayCompactMoney(totalWealth)}
                  </strong>
                </div>

                <span
                  className="privacy-sensitive"
                  style={{
                    fontSize: "12px",
                    fontWeight: 600,
                    padding: "4px 9px",
                    borderRadius: "999px",
                    background: allAccountsMonthlyDelta >= 0 ? "rgba(16, 185, 129, 0.12)" : "rgba(217, 56, 41, 0.12)",
                    color: allAccountsMonthlyDelta >= 0 ? "#10B981" : "#D93829",
                  }}
                >
                  {allAccountsMonthlyDelta >= 0 ? "▲ " : "▼ "}
                  {displayCompactMoney(Math.abs(allAccountsMonthlyDelta))}
                </span>
              </div>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", marginTop: "12px" }}>
                <span style={{ fontSize: "12px", color: "#9CA3AF" }}>
                  {accountsWithCards.length} {accountsWithCards.length === 1 ? "tarjeta vinculada" : "tarjetas vinculadas"}
                </span>
                <ChevronRight size={14} style={{ color: "#9CA3AF" }} />
              </div>
            </button>

            <div
              className="nx-wh-widget"
              style={{ minHeight: "168px", padding: "14px 12px 10px", cursor: "default", order: 1 }}
              onTouchStart={handleSummaryTouchStart}
              onTouchEnd={handleSummaryTouchEnd}
            >
              <span style={{ fontSize: "11.5px", color: "#9CA3AF", fontWeight: 500, display: "block" }}>
                {summaryMetric.label}
              </span>
              <strong className="privacy-sensitive" style={{ fontSize: "18px", fontWeight: 700, display: "block", marginTop: "3px", letterSpacing: "-0.03em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {displayCompactMoney(summaryMetric.total)}
              </strong>
              <span
                className="privacy-sensitive"
                style={{
                  fontSize: "11px",
                  fontWeight: 600,
                  display: "block",
                  marginTop: "3px",
                  color: (summarySlide === "income" ? summaryMetric.diff >= 0 : summaryMetric.diff < 0) ? "#10B981" : "#D93829",
                }}
              >
                {summaryMetric.diff >= 0 ? "▲ " : "▼ "}
                {displayCompactMoney(Math.abs(summaryMetric.diff))}
              </span>
              <svg
                viewBox="0 0 140 46"
                preserveAspectRatio="none"
                style={{ width: "100%", height: "28px", marginTop: "7px", overflow: "visible" }}
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id={summaryMetric.chartId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={summaryMetric.color} stopOpacity="0.18" />
                    <stop offset="100%" stopColor={summaryMetric.color} stopOpacity="0.01" />
                  </linearGradient>
                </defs>
                <path d={summaryMetric.chart.actualArea} fill={`url(#${summaryMetric.chartId})`} />
                <path
                  d={summaryMetric.chart.actualPath}
                  fill="none"
                  stroke={summaryMetric.color}
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
              </svg>
              <div className="nx-summary-dots" role="group" aria-label="Cambiar resumen mensual">
                <button
                  type="button"
                  aria-label="Ver gastos"
                  aria-current={summarySlide === "expenses"}
                  className="nx-summary-dot"
                  onClick={() => { triggerHaptic("light"); setSummarySlide("expenses"); }}
                />
                <button
                  type="button"
                  aria-label="Ver ingresos"
                  aria-current={summarySlide === "income"}
                  className="nx-summary-dot"
                  onClick={() => { triggerHaptic("light"); setSummarySlide("income"); }}
                />
              </div>
            </div>

            <div
              className="nx-wh-widget"
              style={{ gridColumn: "1 / -1", cursor: "default", padding: "14px 16px 8px", order: 3 }}
              onMouseLeave={() => setHoveredCat(null)}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", marginBottom: "6px" }}>
                <span style={{ fontSize: "12.5px", color: "#9CA3AF", fontWeight: 500 }}>Gastos por categoría</span>
                <button
                  type="button"
                  onClick={onOpenLimits}
                  style={{ background: "transparent", border: 0, padding: 0, fontSize: "12px", fontWeight: 600, color: "var(--primary)", cursor: "pointer", fontFamily: "inherit" }}
                >
                  Topes
                </button>
              </div>

              {categoryDonut.items.length > 0 ? (
                <div style={{ width: "100%" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "8px" }}>
                    <strong className="privacy-sensitive" style={{ fontSize: "19px", fontWeight: 700, letterSpacing: "-0.02em" }}>
                      {hoveredCat ? displayCompactMoney(hoveredCat.amount) : formatDonutTotal(totals.expenses)}
                    </strong>
                    {hoveredCat && (
                      <span style={{ fontSize: "12px", color: "#9CA3AF" }}>
                        {hoveredCat.name} · {hoveredCat.share}%
                      </span>
                    )}
                  </div>

                  <div>
                    {categoryDonut.segments.slice(0, 4).map((cat) => (
                      <button
                        key={cat.name}
                        type="button"
                        className="nx-wh-cat-row"
                        onMouseEnter={() => setHoveredCat(cat)}
                        onClick={() => { triggerHaptic(); setHoveredCat((prev) => (prev?.name === cat.name ? null : cat)); }}
                      >
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "13px", fontWeight: 500, minWidth: 0 }}>
                          <i style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: cat.color, flexShrink: 0 }} />
                          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{cat.name}</span>
                        </span>
                        <span
                          className="privacy-sensitive"
                          style={{
                            fontSize: "13px",
                            fontWeight: 600,
                            color: cat.isOverLimit ? "#D93829" : "inherit",
                            fontVariantNumeric: "tabular-nums",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {displayCompactMoney(cat.amount)}
                          {cat.limit > 0 && (
                            <span style={{ color: "#9CA3AF", fontWeight: 400 }}>
                              /{displayCompactMoney(cat.limit)}
                            </span>
                          )}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <span style={{ fontSize: "13px", color: "#9CA3AF", paddingBottom: "8px" }}>Sin gastos este mes.</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* BARRA INFERIOR DELGADA AL MANTENER PULSADA LA CARTERA */}
      {isWalletSlimBarOpen && createPortal(
        <div
          className="nx-wallet-slim-backdrop"
          onClick={() => { triggerHaptic("light"); setIsWalletSlimBarOpen(false); }}
        >
          <div className="nx-wallet-slim-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="nx-picker-grabber" style={{ marginBottom: "8px" }} />

            <div className="nx-wallet-slim-header">
              <div style={{ display: "flex", alignItems: "baseline", gap: "6px", minWidth: 0 }}>
                <span style={{ fontSize: "13px", fontWeight: 600 }}>Cartera</span>
                <span style={{ fontSize: "12px", color: "#9CA3AF", fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  · {walletStyle === "modern" ? "Moderna" : "Clásica"} · {activeLeatherTheme.label}
                </span>
              </div>

              <button
                type="button"
                onClick={() => { triggerHaptic("light"); setIsWalletSlimBarOpen(false); }}
                aria-label="Cerrar selector de cartera"
                className="nx-sheet-circle-btn"
                style={{ width: "28px", height: "28px" }}
              >
                <X size={14} />
              </button>
            </div>

            <div className="nx-wallet-style-seg" role="tablist" aria-label="Estilo de cartera">
              <button
                type="button"
                role="tab"
                aria-selected={walletStyle === "classic"}
                className={`nx-wallet-style-opt ${walletStyle === "classic" ? "active" : ""}`}
                onClick={() => handleSelectWalletStyle("classic")}
              >
                <span>Clásica · Piel</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={walletStyle === "modern"}
                className={`nx-wallet-style-opt ${walletStyle === "modern" ? "active" : ""}`}
                onClick={() => handleSelectWalletStyle("modern")}
              >
                <Sparkles size={13} strokeWidth={2.2} />
                <span>Moderna · Cristal</span>
              </button>
            </div>

            <div className="nx-wallet-slim-swatches">
              {WALLET_LEATHER_THEMES.map((item) => {
                const active = item.id === walletColorId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`nx-wallet-slim-dot ${active ? "active" : ""}`}
                    style={{ backgroundColor: item.swatch }}
                    onClick={() => handleSelectWalletColor(item.id)}
                    aria-label={`Cartera ${item.label}`}
                    title={item.label}
                  >
                    {active && <Check size={15} strokeWidth={2.8} />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>,
        document.body,
      )}

      {/* POPUP DESLIZABLE DE TARJETAS + ACCIONES + MOVIMIENTOS */}
      {isPickerOpen && previewAccount && createPortal(
        <div className="nx-card-picker-backdrop" onClick={() => setIsPickerOpen(false)}>
          <div className="nx-card-picker-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="nx-picker-grabber" />

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
              <span style={{ fontSize: "15px", fontWeight: 700 }}>Tus tarjetas</span>
              <button
                type="button"
                onClick={() => setIsPickerOpen(false)}
                className="nx-sheet-circle-btn"
                style={{ width: "32px", height: "32px" }}
              >
                <X size={16} />
              </button>
            </div>

            <div ref={pickerCarouselRef} className="nx-picker-carousel" onScroll={handlePickerScroll}>
              {accountsWithCards.map((acc) => {
                const isFrozen = Boolean(frozenMap[acc.id]);
                return (
                  <div key={acc.id} className="nx-picker-slide">
                    <div
                      className="nx-picker-card"
                      style={{
                        background: acc.bg,
                      }}
                    >
                      {isFrozen && <div className="nx-frost-overlay" />}

                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", position: "relative", zIndex: 3 }}>
                        <span style={{ fontSize: "14px", fontWeight: 600 }}>{acc.name}</span>
                        <span className="privacy-sensitive" style={{ fontSize: "18px", fontWeight: 700 }}>
                          {displayMoney(acc.balance)}
                        </span>
                      </div>

                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", position: "relative", zIndex: 3 }}>
                        <span style={{ fontSize: "12px", opacity: 0.85 }}>
                          {isFrozen ? "Tarjeta congelada" : `${acc.txs.length} ${acc.txs.length === 1 ? "movimiento" : "movimientos"}`}
                        </span>
                        {acc.themeId.startsWith("crypto-") ? (
                          <span className="nx-crypto-network-mark">
                            <ModernNetworkMark net={acc.net} isLight={acc.themeId === "crypto-dogecoin"} />
                          </span>
                        ) : acc.net === "visa" ? (
                          <span style={{ fontSize: "16px", fontWeight: 800, fontStyle: "italic" }}>VISA</span>
                        ) : acc.net === "none" ? null : (
                          <span style={{ display: "inline-flex", alignItems: "center" }}>
                            <i style={{ width: "18px", height: "18px", borderRadius: "50%", background: "#EB001B", display: "inline-block" }} />
                            <i style={{ width: "18px", height: "18px", borderRadius: "50%", background: "#F79E1B", marginLeft: "-7px", display: "inline-block" }} />
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="nx-picker-actions">
              <button
                type="button"
                className="nx-picker-action-btn"
                onClick={() => { triggerHaptic(); setIsAmountsHidden?.((prev) => !prev); }}
              >
                <span className="nx-picker-action-circle">
                  {isAmountsHidden ? <EyeOff size={18} /> : <Eye size={18} />}
                </span>
                <span className="nx-picker-action-lbl">{isAmountsHidden ? "Mostrar" : "Ocultar"}</span>
              </button>

              <button
                type="button"
                className="nx-picker-action-btn"
                style={{ color: frozenMap[previewAccount.id] ? "#38BDF8" : "inherit" }}
                onClick={() => toggleFreezeAccount(previewAccount.id)}
              >
                <span className={`nx-picker-action-circle ${frozenMap[previewAccount.id] ? "frozen" : ""}`}>
                  <Snowflake size={18} />
                </span>
                <span className="nx-picker-action-lbl">
                  {frozenMap[previewAccount.id] ? "Descongelar" : "Congelar"}
                </span>
              </button>

              <button
                type="button"
                className="nx-picker-action-btn"
                onClick={() => {
                  triggerHaptic();
                  setEditAccName(previewAccount.name);
                  setCopiedAccCode(false);
                  setIsPickerSettingsOpen(true);
                }}
              >
                <span className="nx-picker-action-circle"><Settings size={18} /></span>
                <span className="nx-picker-action-lbl">Ajustes</span>
              </button>
            </div>

            <div style={{ fontSize: "12.5px", fontWeight: 500, color: "#9CA3AF", margin: "0 0 8px 4px" }}>
              Últimos movimientos · {previewAccount.name}
            </div>
            <div className="nx-picker-tx-box">
              {previewRecentTxs.length > 0 ? (
                previewRecentTxs.map((tx) => (
                  <WalletTxRow key={tx.id} transaction={tx} isAmountsHidden={isAmountsHidden} />
                ))
              ) : (
                <p style={{ margin: 0, padding: "16px 0", textAlign: "center", fontSize: "12.5px", color: "#9CA3AF" }}>
                  Sin movimientos en esta tarjeta.
                </p>
              )}
            </div>

            <div style={{ fontSize: "12.5px", fontWeight: 500, color: "#9CA3AF", margin: "0 0 8px 4px" }}>
              Resumen de {capitalizedMonth.toLowerCase()} · {previewAccount.name}
            </div>
            <div className="nx-picker-metrics-grid">
              <div className="nx-picker-metric-card">
                <span className="nx-picker-metric-lbl">Gasto este mes</span>
                <strong className="nx-picker-metric-val privacy-sensitive" style={{ color: "#D93829" }}>
                  {displayCompactMoney(previewMonthMetrics.expenses)}
                </strong>
                <span className="nx-picker-metric-sub" style={{ color: "#9CA3AF" }}>{previewAccount.name}</span>
              </div>

              <div className="nx-picker-metric-card">
                <span className="nx-picker-metric-lbl">Ingresos este mes</span>
                <strong className="nx-picker-metric-val privacy-sensitive" style={{ color: "#10B981" }}>
                  {displayCompactMoney(previewMonthMetrics.income)}
                </strong>
                <span className="nx-picker-metric-sub" style={{ color: "#9CA3AF" }}>{capitalizedMonth}</span>
              </div>

              <div className="nx-picker-metric-card is-wide">
                <div style={{ minWidth: 0, flex: 1 }}>
                  <span className="nx-picker-metric-lbl">Balance neto del mes</span>
                  <strong className="nx-picker-metric-val privacy-sensitive">{displayMoney(previewMonthMetrics.net)}</strong>
                </div>
                <span style={{ fontSize: "12px", fontWeight: 600, color: "#9CA3AF", whiteSpace: "nowrap" }}>
                  {previewMonthMetrics.count} {previewMonthMetrics.count === 1 ? "operación" : "operaciones"}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="nx-picker-select-btn"
              onClick={() => {
                triggerHaptic();
                switchProfile?.(previewAccount.id);
                setIsPickerOpen(false);
              }}
            >
              <Check size={17} strokeWidth={2.5} />
              <span>
                {previewAccount.id === activeProfileId
                  ? `Seleccionada (${previewAccount.name})`
                  : `Seleccionar ${previewAccount.name}`}
              </span>
            </button>
          </div>
        </div>,
        document.body,
      )}

      {/* SUB-MODAL AJUSTES DE LA TARJETA CON DESLIZADOR VERTICAL ESTILO REVOLUT */}
      {isPickerSettingsOpen && previewAccount && createPortal(
        <div className="sheet-layer" style={{ zIndex: 10040 }} onMouseDown={() => setIsPickerSettingsOpen(false)}>
          <section className="bottom-sheet nx-rev-color-sheet" onMouseDown={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <div>
                <h2 style={{ fontSize: "20px", fontWeight: 700, margin: 0, letterSpacing: "-0.02em" }}>Ajustes de tarjeta</h2>
                <span style={{ fontSize: "12.5px", color: "#9CA3AF" }}>
                  Desliza a los lados para cambiar el acabado de {previewAccount.name}
                </span>
              </div>
              <button
                type="button"
                className="nx-sheet-circle-btn"
                onClick={() => setIsPickerSettingsOpen(false)}
              >
                <X size={17} />
              </button>
            </div>

            <RevolutVerticalCardCarousel
              themes={HOME_CARD_THEMES}
              selectedThemeId={previewAccount.themeId}
              account={{
                ...previewAccount,
                name: (editAccName || "").trim() || previewAccount.name,
              }}
              isFrozen={Boolean(frozenMap[previewAccount.id])}
              compact
              onSelectTheme={(themeId) => updateAccountTheme(previewAccount.id, themeId)}
            />

            <div className="nx-settings-box">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  try {
                    renameProfile?.(previewAccount.id, editAccName);
                    triggerHaptic("success");
                    setIsPickerSettingsOpen(false);
                  } catch {}
                }}
              >
                <label className="nx-label" style={{ display: "block", color: "#9CA3AF", marginBottom: "10px" }}>
                  Nombre de la tarjeta / cuenta
                  <input value={editAccName} onChange={(e) => setEditAccName(e.target.value)} required style={{ marginTop: "6px" }} />
                </label>
                <button type="submit" className="nx-picker-select-btn" style={{ height: "46px", fontSize: "14px" }}>
                  Guardar nombre
                </button>
              </form>
            </div>

            <div className="nx-settings-box">
              <span className="nx-label" style={{ display: "block", color: "#9CA3AF", marginBottom: "10px" }}>Red de pagos</span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {HOME_CARD_NETWORKS.map((net) => {
                  const active = previewAccount.net === net.id;
                  return (
                    <button
                      key={net.id}
                      type="button"
                      onClick={() => updateAccountNetwork(previewAccount.id, net.id)}
                      className={`nx-net-pill ${active ? "active" : ""}`}
                    >
                      {net.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {(previewAccount.id.includes("___") || syncUser) && (
              <div className="nx-settings-box">
                <span className="nx-label" style={{ display: "flex", alignItems: "center", gap: "6px", color: "#9CA3AF", marginBottom: "8px" }}>
                  <Share2 size={13} /> Código para compartir
                </span>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
                  <code style={{ fontSize: "11px", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {previewAccount.id.includes("___") ? previewAccount.id : `${syncUser.uid}___${previewAccount.id}`}
                  </code>
                  <button
                    type="button"
                    className="nx-btn-pill-sm"
                    style={{ color: "var(--primary)" }}
                    onClick={() => {
                      const code = previewAccount.id.includes("___") ? previewAccount.id : `${syncUser.uid}___${previewAccount.id}`;
                      navigator.clipboard?.writeText(code);
                      triggerHaptic("light");
                      setCopiedAccCode(true);
                    }}
                  >
                    {copiedAccCode ? <><Check size={13} /> Copiado</> : <><Copy size={13} /> Copiar</>}
                  </button>
                </div>
              </div>
            )}

            {profiles.length > 1 && previewAccount.id === activeProfileId && (
              <button
                type="button"
                onClick={() => {
                  triggerHaptic("error");
                  deleteActiveProfile?.()
                    .then(() => { setIsPickerSettingsOpen(false); setIsPickerOpen(false); })
                    .catch((err) => alert(err.message));
                }}
                className="nx-btn-soft"
                style={{ width: "100%", color: "#D93829", border: "1px solid #EAECEF" }}
              >
                <Trash2 size={15} /> {previewAccount.id.includes("___") ? "Desvincular cuenta" : "Eliminar cuenta"}
              </button>
            )}
          </section>
        </div>,
        document.body,
      )}

      {/* PASO 1: MODAL NUEVA CUENTA (SOLO NOMBRE Y PASARELA) */}
      {isNewAccountOpen && createPortal(
        <div className="sheet-layer" style={{ zIndex: 10030 }} onMouseDown={() => setIsNewAccountOpen(false)}>
          <section className="bottom-sheet" onMouseDown={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
              <h2 style={{ fontSize: "20px", fontWeight: 600, margin: 0, letterSpacing: "-0.02em" }}>Nueva cuenta</h2>
              <button type="button" className="nx-sheet-circle-btn" onClick={() => setIsNewAccountOpen(false)}>
                <X size={17} />
              </button>
            </div>

            <div className="record-tabs" style={{ marginBottom: "16px" }}>
              <button
                type="button"
                className={addAccountTab === "create" ? "active" : ""}
                onClick={() => { setAddAccountTab("create"); setNewAccountError(""); }}
              >
                Crear cuenta
              </button>
              <button
                type="button"
                className={addAccountTab === "join" ? "active" : ""}
                onClick={() => { setAddAccountTab("join"); setNewAccountError(""); }}
              >
                Vincular compartida
              </button>
            </div>

            {addAccountTab === "create" ? (
              <form onSubmit={handleAdvanceToCardColor}>
                <label className="nx-label" style={{ display: "block", color: "var(--text-mute)", marginBottom: "16px" }}>
                  Nombre de la cuenta
                  <input
                    required
                    autoFocus
                    value={newAccountName}
                    onChange={(e) => setNewAccountName(e.target.value)}
                    placeholder="Ej. Ahorro, Viajes, Trabajo..."
                    style={{ marginTop: "6px" }}
                  />
                </label>

                <span className="nx-label" style={{ display: "block", color: "var(--text-mute)", marginBottom: "10px" }}>
                  Pasarela / Red de pagos
                </span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "22px" }}>
                  {HOME_CARD_NETWORKS.map((net) => {
                    const active = selectedCardNetwork === net.id;
                    return (
                      <button
                        key={net.id}
                        type="button"
                        onClick={() => {
                          triggerHaptic("light");
                          setSelectedCardNetwork(net.id);
                        }}
                        className={`nx-net-pill ${active ? "active" : ""}`}
                      >
                        {net.label}
                      </button>
                    );
                  })}
                </div>

                {newAccountError && <p style={{ color: "var(--danger-red)", fontSize: "12px", marginBottom: "10px" }}>{newAccountError}</p>}

                <button type="submit" className="nx-picker-select-btn">
                  <span>Elegir diseño de tarjeta</span>
                  <ArrowRight size={16} />
                </button>
              </form>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setNewAccountError("");
                  try {
                    const joined = joinProfile?.(joinCode, joinName);
                    if (joined?.id) {
                      saveAccountMeta(joined.id, {
                        themeId: "cobalt",
                        networkId: "mastercard",
                        createdDate: getTodayStr(),
                      });
                    }
                    triggerHaptic("success");
                    setJoinCode("");
                    setJoinName("");
                    setIsNewAccountOpen(false);
                  } catch (err) {
                    setNewAccountError(err.message);
                  }
                }}
              >
                <label className="nx-label" style={{ display: "block", color: "var(--text-mute)", marginBottom: "14px" }}>
                  Código de invitación
                  <input required value={joinCode} onChange={(e) => setJoinCode(e.target.value)} placeholder="uid___default" style={{ marginTop: "6px" }} />
                </label>
                <label className="nx-label" style={{ display: "block", color: "var(--text-mute)", marginBottom: "18px" }}>
                  Nombre para esta cuenta
                  <input required value={joinName} onChange={(e) => setJoinName(e.target.value)} placeholder="Ej. Gastos Casa" style={{ marginTop: "6px" }} />
                </label>
                {newAccountError && <p style={{ color: "var(--danger-red)", fontSize: "12px", marginBottom: "10px" }}>{newAccountError}</p>}
                <button type="submit" className="nx-picker-select-btn">
                  <span>Vincular cuenta</span>
                  <ArrowRight size={16} />
                </button>
              </form>
            )}
          </section>
        </div>,
        document.body,
      )}

      {/* PASO 2: DESLIZADOR VERTICAL ESTILO REVOLUT (LIGHT & DARK MODE) */}
      {isNewAccountColorOpen && createPortal(
        <div
          className="sheet-layer"
          style={{ zIndex: 10035 }}
          onMouseDown={() => setIsNewAccountColorOpen(false)}
        >
          <section
            className="bottom-sheet nx-rev-color-sheet"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="sheet-handle" />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
              <button
                type="button"
                className="nx-sheet-circle-btn"
                onClick={() => {
                  triggerHaptic("light");
                  setIsNewAccountColorOpen(false);
                  setIsNewAccountOpen(true);
                }}
                aria-label="Volver al nombre y pasarela"
              >
                <ArrowLeft size={16} />
              </button>

              <div style={{ flex: 1, minWidth: 0, textAlign: "center" }}>
                <span style={{ fontSize: "13px", fontWeight: 600, opacity: 0.72 }}>
                  {newAccountName.trim() || "Nueva tarjeta"} · {selectedNetworkLabel}
                </span>
              </div>

              <button
                type="button"
                className="nx-sheet-circle-btn"
                onClick={() => setIsNewAccountColorOpen(false)}
                aria-label="Cerrar"
              >
                <X size={16} />
              </button>
            </div>

            <RevolutVerticalCardCarousel
              themes={HOME_CARD_THEMES}
              selectedThemeId={selectedCardTheme}
              account={{
                name: newAccountName.trim() || "CARDHOLDER NAME",
                net: selectedCardNetwork,
              }}
              isFrozen={false}
              onSelectTheme={(themeId) => setSelectedCardTheme(themeId)}
            />

            <button
              type="button"
              className="nx-picker-select-btn"
              onClick={handleFinalizeCreateAccount}
            >
              <span>Elegir {selectedThemeMeta.label}</span>
            </button>
          </section>
        </div>,
        document.body,
      )}

      {/* MODAL DETALLE DEL MOVIMIENTO */}
      {selectedTx && createPortal(
        <div className="sheet-layer" style={{ zIndex: 10050 }} onMouseDown={() => setSelectedTx(null)}>
          <section className="bottom-sheet" onMouseDown={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h2 style={{ fontSize: "19px", fontWeight: 600, margin: 0 }}>Detalle del movimiento</h2>
              <button type="button" className="nx-sheet-circle-btn" onClick={() => setSelectedTx(null)}>
                <X size={17} />
              </button>
            </div>

            {(() => {
              const isExpense = selectedTx.type === "Gasto";
              const visuals = getCategoryVisuals(selectedTx.category, selectedTx.type);
              const IconComp = visuals?.icon;
              const title = (selectedTx.description || "").trim() || selectedTx.category || "Movimiento";

              return (
                <>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", marginBottom: "18px" }}>
                    <div
                      className="nx-wtx-avatar"
                      style={{ width: "52px", height: "52px", backgroundColor: visuals?.bg || "#ECEEF2", color: "#FFFFFF", marginBottom: "10px" }}
                    >
                      {React.isValidElement(IconComp)
                        ? React.cloneElement(IconComp, { size: 22, strokeWidth: 2.1 })
                        : typeof IconComp === "function"
                          ? <IconComp size={22} strokeWidth={2.1} />
                          : title.charAt(0).toUpperCase()}
                    </div>

                    <strong style={{ fontSize: "17px", fontWeight: 600 }}>{title}</strong>
                    <strong
                      className="privacy-sensitive"
                      style={{ fontSize: "28px", fontWeight: 700, marginTop: "6px", color: isExpense ? "#D93829" : "inherit", letterSpacing: "-0.02em" }}
                    >
                      {isAmountsHidden ? "€••••" : `${isExpense ? "- " : "+ "}${displayMoney(Math.abs(Number(selectedTx.amount) || 0))}`}
                    </strong>
                  </div>

                  <div className="nx-wh-tx-card" style={{ marginBottom: "16px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 14px", fontSize: "13.5px" }}>
                      <span style={{ color: "#9CA3AF" }}>Categoría</span>
                      <span style={{ fontWeight: 500 }}>{selectedTx.category || "Sin categoría"}</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 14px", fontSize: "13.5px", borderTop: "1px solid #F1F3F5" }}>
                      <span style={{ color: "#9CA3AF" }}>Fecha</span>
                      <span style={{ fontWeight: 500 }}>{selectedTx.time ? `${selectedTx.time} · ` : ""}{formatTxDateMeta(selectedTx.date)}</span>
                    </div>
                    {selectedTx.paymentMethod && (
                      <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 14px", fontSize: "13.5px", borderTop: "1px solid #F1F3F5" }}>
                        <span style={{ color: "#9CA3AF" }}>Método</span>
                        <span style={{ fontWeight: 500 }}>{selectedTx.paymentMethod}</span>
                      </div>
                    )}
                    <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 14px", fontSize: "13.5px", borderTop: "1px solid #F1F3F5" }}>
                      <span style={{ color: "#9CA3AF" }}>Tipo</span>
                      <span style={{ fontWeight: 500 }}>{selectedTx.type}</span>
                    </div>
                  </div>

                  {deleteTransaction && (
                    <button
                      type="button"
                      className="nx-btn-soft"
                      style={{ width: "100%", color: "var(--danger-red)", marginBottom: "8px" }}
                      onClick={() => { triggerHaptic(); deleteTransaction(selectedTx.id); setSelectedTx(null); }}
                    >
                      <Trash2 size={15} /> Eliminar movimiento
                    </button>
                  )}

                  <button type="button" className="nx-picker-select-btn" onClick={() => setSelectedTx(null)}>
                    Cerrar
                  </button>
                </>
              );
            })()}
          </section>
        </div>,
        document.body,
      )}
      {/* GUÍA INTERACTIVA DE BIENVENIDA (Y REPETIBLE DESDE AJUSTES) */}
      <AppTourOverlay bootDelayMs={didHaveSplash ? 1350 : 550} />
    </div>
  );
};
 

export default HomeOverview;