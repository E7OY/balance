import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { triggerHaptic } from "../utils/haptics";

export const APP_TOUR_STORAGE_KEY = "balance-app-onboarding-completed-v1";
export const APP_TOUR_START_EVENT = "balance:start-app-tour";

export const startAppTour = () => {
  window.dispatchEvent(new CustomEvent(APP_TOUR_START_EVENT));
};

const TOUR_STEPS = [
  {
    id: "welcome",
    selector: null,
    stepLabel: "Wallet",
    title: "Todo en un solo lugar.",
    desc: "Tus tarjetas, saldos y gastos del mes, siempre a mano.",
    hint: null,
  },
  {
    id: "wallet-tap",
    selector: ".nx-leather-stage, .nx-modern-wallet-outer",
    padding: 10,
    radius: 28,
    stepLabel: "1 de 7",
    title: "Cambia de tarjeta al instante.",
    desc: "Toca la cartera para deslizar entre tus cuentas, congelar una tarjeta o revisar sus últimos cargos.",
    hint: "Un toque para abrir tus tarjetas",
  },
  {
    id: "wallet-customize",
    selector: ".nx-wallet-slim-sheet",
    fallbackSelector: ".nx-leather-stage, .nx-modern-wallet-outer",
    interactiveTarget: true,
    padding: 6,
    radius: 26,
    stepLabel: "2 de 7",
    title: "Piel clásica o cristal.",
    desc: "Mantén pulsada la cartera para elegir acabado y cambiar el color cuando quieras. Pruébalo aquí abajo.",
    hint: "Toca cualquier color o estilo ahora",
  },
  {
    id: "add-card",
    selector: ".nx-wh-header .nx-wh-circle-btn:last-child",
    padding: 8,
    radius: 999,
    stepLabel: "3 de 7",
    title: "Añade una nueva tarjeta.",
    desc: "Elige un nombre y la red de pago, desliza para escoger el diseño metálico y empieza a usarla.",
    hint: "También puedes vincular cuentas compartidas",
  },
  {
    id: "add-expense",
    selector: ".nx-wh-actions .nx-wh-action-btn:nth-child(2)",
    fallbackSelector: ".bottom-nav .fab, .nav-fab, .fab-add, .nx-wh-header .nx-wh-circle-btn:first-child",
    needsQuickActions: true,
    interactiveTarget: true,
    guideExpenseModal: true,
    padding: 10,
    radius: 22,
    stepLabel: "4 de 7",
    title: "Añade un gasto al momento.",
    desc: "Toca «Gasto» para registrar cualquier pago con su importe y categoría. Se descuenta al instante de tu disponible.",
    hint: "Toca «Gasto» ahora para probarlo o pulsa Siguiente",
  },
  {
    id: "quick-actions",
    selector: ".nx-wh-actions",
    fallbackSelector: ".nx-wh-header .nx-wh-circle-btn:first-child",
    needsQuickActions: true,
    padding: 10,
    radius: 24,
    stepLabel: "5 de 7",
    title: "Ingresos, topes y extractos.",
    desc: "En la misma barra sumas ingresos, fijas límites de gasto por categoría o exportas en PDF y CSV desde «Más».",
    hint: null,
  },
  {
    id: "month-summary",
    selector: ".nx-wh-top-duo",
    padding: 8,
    radius: 22,
    stepLabel: "6 de 7",
    title: "Sigue el ritmo del mes.",
    desc: "Compara lo que llevas gastado e ingresado frente al mes pasado de un vistazo.",
    hint: null,
  },
  {
    id: "settings-entry",
    selector: ".nx-wh-title-wrap",
    padding: 10,
    radius: 18,
    stepLabel: "7 de 7",
    title: "Ajustes y copia en la nube.",
    desc: "Toca «Wallet» arriba para cambiar entre modo claro, oscuro o automático y sincronizar tus dispositivos.",
    hint: null,
  },
];

const APP_TOUR_CSS = `
  @keyframes nxTourFade {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @keyframes nxTourSheetIn {
    from {
      opacity: 0;
      transform: translate3d(0, 12px, 0) scale(0.97);
    }
    to {
      opacity: 1;
      transform: translate3d(0, 0, 0) scale(1);
    }
  }

  .nx-tour-root {
    position: fixed;
    inset: 0;
    z-index: 10120;
    pointer-events: none;
    user-select: none;
    -webkit-user-select: none;
    animation: nxTourFade 0.24s ease both;
  }

  .nx-tour-backdrop-full {
    position: fixed;
    inset: 0;
    pointer-events: auto;
    background: rgba(0, 0, 0, 0.54);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
  }

  .nx-tour-shield {
    position: fixed;
    inset: 0;
    pointer-events: auto;
    background: transparent;
  }

  .nx-tour-spotlight {
    position: fixed;
    pointer-events: none;
    box-shadow:
      0 0 0 9999px rgba(0, 0, 0, 0.56),
      0 0 0 1.5px rgba(255, 255, 255, 0.9);
    transition:
      top 0.42s cubic-bezier(0.32, 0.72, 0, 1),
      left 0.42s cubic-bezier(0.32, 0.72, 0, 1),
      width 0.42s cubic-bezier(0.32, 0.72, 0, 1),
      height 0.42s cubic-bezier(0.32, 0.72, 0, 1),
      border-radius 0.42s cubic-bezier(0.32, 0.72, 0, 1);
    z-index: 1;
  }

  .nx-tour-card-wrap {
    position: fixed;
    left: 0;
    right: 0;
    display: flex;
    justify-content: center;
    padding: 0 16px;
    z-index: 3;
    pointer-events: none;
    transition: top 0.38s cubic-bezier(0.32, 0.72, 0, 1), bottom 0.38s cubic-bezier(0.32, 0.72, 0, 1);
  }
  .nx-tour-card-wrap.pos-bottom {
    bottom: calc(22px + env(safe-area-inset-bottom, 0px));
  }
  .nx-tour-card-wrap.pos-top {
    top: calc(16px + env(safe-area-inset-top, 0px));
  }
  .nx-tour-card-wrap.pos-center {
    top: 50%;
    transform: translateY(-50%);
  }

  .nx-tour-card {
    width: 100%;
    max-width: 376px;
    pointer-events: auto;
    border-radius: 26px;
    padding: 20px 20px 18px;
    box-sizing: border-box;
    background: rgba(255, 255, 255, 0.92);
    backdrop-filter: blur(36px) saturate(190%);
    -webkit-backdrop-filter: blur(36px) saturate(190%);
    border: 1px solid rgba(255, 255, 255, 0.85);
    color: #111827;
    box-shadow:
      0 22px 54px rgba(0, 0, 0, 0.26),
      inset 0 1px 0 rgba(255, 255, 255, 0.95);
    animation: nxTourSheetIn 0.3s cubic-bezier(0.32, 0.72, 0, 1) both;
  }

  .nx-tour-card.is-compact-coach {
    padding: 14px 16px;
    border-radius: 22px;
  }

  .nx-tour-card.is-dark,
  .dark .nx-tour-card {
    background: rgba(28, 29, 35, 0.9);
    border: 1px solid rgba(255, 255, 255, 0.14);
    color: #F9FAFB;
    box-shadow:
      0 24px 58px rgba(0, 0, 0, 0.62),
      inset 0 1px 0 rgba(255, 255, 255, 0.14);
  }

  .nx-tour-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;
  }

  .nx-tour-step-lbl {
    font-size: 12px;
    font-weight: 600;
    letter-spacing: -0.01em;
    color: #8E929B;
  }
  .nx-tour-card.is-dark .nx-tour-step-lbl,
  .dark .nx-tour-card .nx-tour-step-lbl {
    color: rgba(255, 255, 255, 0.5);
  }

  .nx-tour-close {
    width: 28px;
    height: 28px;
    border-radius: 999px;
    border: 0;
    background: rgba(17, 24, 39, 0.07);
    color: #6B7280;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    transition: transform 0.12s ease, background-color 0.15s ease;
  }
  .nx-tour-close:active {
    transform: scale(0.9);
  }
  .nx-tour-card.is-dark .nx-tour-close,
  .dark .nx-tour-card .nx-tour-close {
    background: rgba(255, 255, 255, 0.1);
    color: rgba(255, 255, 255, 0.72);
  }

  .nx-tour-title {
    margin: 0 0 6px;
    font-size: 19px;
    font-weight: 700;
    letter-spacing: -0.028em;
    line-height: 1.18;
  }

  .nx-tour-desc {
    margin: 0 0 16px;
    font-size: 14px;
    line-height: 1.44;
    letter-spacing: -0.01em;
    color: #6B7280;
  }
  .nx-tour-card.is-dark .nx-tour-desc,
  .dark .nx-tour-card .nx-tour-desc {
    color: rgba(255, 255, 255, 0.68);
  }

  .nx-tour-hint {
    display: block;
    font-size: 12px;
    font-weight: 500;
    color: #8E929B;
    margin: -8px 0 16px;
  }
  .nx-tour-card.is-dark .nx-tour-hint,
  .dark .nx-tour-card .nx-tour-hint {
    color: rgba(255, 255, 255, 0.5);
  }

  .nx-tour-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .nx-tour-dots {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .nx-tour-dot {
    width: 6px;
    height: 6px;
    border-radius: 999px;
    border: 0;
    padding: 0;
    background: rgba(17, 24, 39, 0.18);
    cursor: pointer;
    transition: width 0.24s cubic-bezier(0.32, 0.72, 0, 1), background-color 0.2s ease;
  }
  .nx-tour-dot.active {
    width: 16px;
    background: #111827;
  }
  .nx-tour-card.is-dark .nx-tour-dot,
  .dark .nx-tour-card .nx-tour-dot {
    background: rgba(255, 255, 255, 0.22);
  }
  .nx-tour-card.is-dark .nx-tour-dot.active,
  .dark .nx-tour-card .nx-tour-dot.active {
    background: #FFFFFF;
  }

  .nx-tour-nav {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .nx-tour-btn-ghost {
    height: 38px;
    padding: 0 12px;
    border-radius: 999px;
    border: 0;
    background: rgba(17, 24, 39, 0.06);
    color: inherit;
    font-family: inherit;
    font-size: 13.5px;
    font-weight: 500;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.12s ease, background-color 0.15s ease;
  }
  .nx-tour-btn-ghost:active {
    transform: scale(0.95);
  }
  .nx-tour-card.is-dark .nx-tour-btn-ghost,
  .dark .nx-tour-card .nx-tour-btn-ghost {
    background: rgba(255, 255, 255, 0.1);
  }

  .nx-tour-btn-pri {
    height: 38px;
    padding: 0 18px;
    border-radius: 999px;
    border: 0;
    background: #111827;
    color: #FFFFFF;
    font-family: inherit;
    font-size: 13.5px;
    font-weight: 600;
    letter-spacing: -0.01em;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    transition: transform 0.12s ease;
  }
  .nx-tour-btn-pri:active {
    transform: scale(0.96);
  }
  .nx-tour-card.is-dark .nx-tour-btn-pri,
  .dark .nx-tour-card .nx-tour-btn-pri {
    background: #FFFFFF;
    color: #0B0C10;
  }
`;

const openRealWalletStyleSheet = () => {
  if (document.querySelector(".nx-wallet-slim-sheet")) return null;
  const target = document.querySelector(".nx-leather-pouch, .nx-modern-wallet-card");
  if (!target) return null;

  const rect = target.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  target.dispatchEvent(
    new PointerEvent("pointerdown", {
      bubbles: true,
      cancelable: true,
      clientX: cx,
      clientY: cy,
      button: 0,
    }),
  );

  return window.setTimeout(() => {
    target.dispatchEvent(
      new PointerEvent("pointercancel", {
        bubbles: true,
        cancelable: true,
      }),
    );
  }, 590);
};

const closeRealWalletStyleSheet = () => {
  const backdrop = document.querySelector(".nx-wallet-slim-backdrop");
  if (backdrop) backdrop.click();
};

const AppTourOverlay = ({ bootDelayMs = 1250 }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [spotRect, setSpotRect] = useState(null);
  const [isDark, setIsDark] = useState(false);
  const [isGuidingExpenseForm, setIsGuidingExpenseForm] = useState(false);

  const swipeStartRef = useRef(null);
  const openedQuickActionsRef = useRef(false);

  const currentStep = TOUR_STEPS[stepIdx] || TOUR_STEPS[0];

  const detectDarkTheme = useCallback(() => {
    const darkActive = Boolean(
      document.querySelector(".stage.dark") ||
      document.documentElement.classList.contains("dark") ||
      document.body.classList.contains("dark"),
    );
    setIsDark(darkActive);
  }, []);

  const finishTour = useCallback(() => {
    triggerHaptic("success");
    closeRealWalletStyleSheet();
    setIsGuidingExpenseForm(false);
    try {
      localStorage.setItem(APP_TOUR_STORAGE_KEY, "1");
    } catch {}
    setIsOpen(false);
  }, []);

  const measureElement = useCallback((step) => {
    detectDarkTheme();
    if (!step?.selector) {
      setSpotRect(null);
      return;
    }

    const el =
      document.querySelector(step.selector) ||
      (step.fallbackSelector ? document.querySelector(step.fallbackSelector) : null);

    if (!el) {
      setSpotRect(null);
      return;
    }

    if (!step.interactiveTarget) {
      el.scrollIntoView?.({ behavior: "smooth", block: "center", inline: "nearest" });
    }

    window.setTimeout(() => {
      const targetEl =
        document.querySelector(step.selector) ||
        (step.fallbackSelector ? document.querySelector(step.fallbackSelector) : null);
      if (!targetEl) return;

      const rect = targetEl.getBoundingClientRect();
      const pad = step.padding ?? 8;
      setSpotRect({
        top: Math.max(4, rect.top - pad),
        left: Math.max(4, rect.left - pad),
        width: Math.min(window.innerWidth - 8, rect.width + pad * 2),
        height: rect.height + pad * 2,
        radius: step.radius ?? 20,
        centerY: rect.top + rect.height / 2,
      });
    }, 110);
  }, [detectDarkTheme]);

  const goNext = useCallback(() => {
    setIsGuidingExpenseForm(false);
    if (stepIdx < TOUR_STEPS.length - 1) {
      triggerHaptic("light");
      setStepIdx((i) => i + 1);
    } else {
      finishTour();
    }
  }, [stepIdx, finishTour]);

  const goPrev = useCallback(() => {
    setIsGuidingExpenseForm(false);
    if (stepIdx > 0) {
      triggerHaptic("light");
      setStepIdx((i) => i - 1);
    }
  }, [stepIdx]);

  // Cuando el usuario abre el modal real de Gasto durante el paso 4, si guarda una transacción avanzamos solos al paso 5
  useEffect(() => {
    if (!isOpen || !isGuidingExpenseForm) return undefined;

    const onTxCreated = () => {
      triggerHaptic("success");
      setIsGuidingExpenseForm(false);
      window.setTimeout(() => {
        setStepIdx((i) => Math.min(TOUR_STEPS.length - 1, i + 1));
      }, 320);
    };

    window.addEventListener("finance:transactions-updated", onTxCreated);
    return () => window.removeEventListener("finance:transactions-updated", onTxCreated);
  }, [isOpen, isGuidingExpenseForm]);

  // Efectos interactivos sobre la interfaz real en cada paso
  useEffect(() => {
    if (!isOpen) return undefined;
    let holdTimer = null;
    let measureTimer = null;
    let detachTargetClick = null;

    setIsGuidingExpenseForm(false);

    if (currentStep.id === "wallet-customize") {
      holdTimer = openRealWalletStyleSheet();
      measureTimer = window.setTimeout(() => {
        measureElement(currentStep);
      }, 640);
    } else {
      closeRealWalletStyleSheet();
    }

    if (currentStep.needsQuickActions) {
      const actionsRow = document.querySelector(".nx-wh-actions");
      const menuBtn = document.querySelector(".nx-wh-header .nx-wh-circle-btn:first-child");
      if (!actionsRow && menuBtn) {
        menuBtn.click();
        openedQuickActionsRef.current = true;
      }

      measureTimer = window.setTimeout(() => {
        measureElement(currentStep);

        if (currentStep.guideExpenseModal) {
          const liveExpenseBtn = document.querySelector(currentStep.selector);
          if (liveExpenseBtn) {
            const onExpenseBtnClick = () => {
              triggerHaptic("light");
              setIsGuidingExpenseForm(true);
            };
            liveExpenseBtn.addEventListener("click", onExpenseBtnClick);
            detachTargetClick = () => liveExpenseBtn.removeEventListener("click", onExpenseBtnClick);
          }
        }
      }, 240);
    } else if (openedQuickActionsRef.current) {
      const actionsRow = document.querySelector(".nx-wh-actions");
      const menuBtn = document.querySelector(".nx-wh-header .nx-wh-circle-btn:first-child");
      if (actionsRow && menuBtn) {
        menuBtn.click();
      }
      openedQuickActionsRef.current = false;
    }

    measureElement(currentStep);

    const onReflow = () => {
      if (!isGuidingExpenseForm) measureElement(currentStep);
    };
    window.addEventListener("resize", onReflow);
    window.addEventListener("scroll", onReflow, true);

    return () => {
      window.clearTimeout(holdTimer);
      window.clearTimeout(measureTimer);
      if (detachTargetClick) detachTargetClick();
      window.removeEventListener("resize", onReflow);
      window.removeEventListener("scroll", onReflow, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, stepIdx, currentStep, measureElement]);

  // Auto-inicio solo la primera vez que se entra a la app
  useEffect(() => {
    let seen = false;
    try {
      seen = Boolean(localStorage.getItem(APP_TOUR_STORAGE_KEY));
    } catch {}

    if (seen) return undefined;

    const timer = window.setTimeout(() => {
      detectDarkTheme();
      setStepIdx(0);
      setIsOpen(true);
    }, bootDelayMs);

    return () => window.clearTimeout(timer);
  }, [bootDelayMs, detectDarkTheme]);

  // Reinicio manual desde Ajustes
  useEffect(() => {
    const handleManualStart = () => {
      triggerHaptic("medium");
      detectDarkTheme();
      setIsGuidingExpenseForm(false);
      setStepIdx(0);
      setIsOpen(true);
    };
    window.addEventListener(APP_TOUR_START_EVENT, handleManualStart);
    return () => window.removeEventListener(APP_TOUR_START_EVENT, handleManualStart);
  }, [detectDarkTheme]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") finishTour();
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, finishTour, goNext, goPrev]);

  if (!isOpen) return null;

  const isFirst = stepIdx === 0;
  const isLast = stepIdx === TOUR_STEPS.length - 1;
  const allowLiveClicks = Boolean(currentStep.interactiveTarget) || isGuidingExpenseForm;

  // Si el usuario acaba de abrir el formulario real de Gasto, mostramos una píldora compacta arriba sin tapar el teclado ni el modal
  if (isGuidingExpenseForm) {
    return createPortal(
      <div className="nx-tour-root" role="dialog" aria-label="Asistente para añadir gasto">
        <style>{APP_TOUR_CSS}</style>
        <div className="nx-tour-card-wrap pos-top">
          <div className={`nx-tour-card is-compact-coach ${isDark ? "is-dark" : ""}`}>
            <div className="nx-tour-header" style={{ marginBottom: "4px" }}>
              <span className="nx-tour-step-lbl">Prueba en vivo · Nuevo gasto</span>
              <button
                type="button"
                className="nx-tour-close"
                onClick={goNext}
                aria-label="Saltar al siguiente paso"
              >
                <X size={14} strokeWidth={2.3} />
              </button>
            </div>
            <p className="nx-tour-desc" style={{ margin: "0 0 10px", fontSize: "13px" }}>
              Introduce un importe, elige la categoría abajo y guarda. Al terminar seguiremos con el siguiente paso.
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button type="button" className="nx-tour-btn-pri" style={{ height: "32px", padding: "0 14px", fontSize: "12.5px" }} onClick={goNext}>
                <span>Siguiente paso</span>
                <ArrowRight size={13} />
              </button>
            </div>
          </div>
        </div>
      </div>,
      document.body,
    );
  }

  const cardPositionClass = !spotRect
    ? "pos-center"
    : spotRect.centerY > window.innerHeight * 0.52
      ? "pos-top"
      : "pos-bottom";

  return createPortal(
    <div
      className="nx-tour-root"
      role="dialog"
      aria-modal="true"
      aria-label="Guía de Wallet"
    >
      <style>{APP_TOUR_CSS}</style>

      {spotRect ? (
        <>
          {!allowLiveClicks && (
            <div
              className="nx-tour-shield"
              onPointerDown={(e) => {
                swipeStartRef.current = { x: e.clientX, y: e.clientY };
              }}
              onPointerUp={(e) => {
                if (!swipeStartRef.current) return;
                const dx = e.clientX - swipeStartRef.current.x;
                const dy = Math.abs(e.clientY - swipeStartRef.current.y);
                swipeStartRef.current = null;
                if (Math.abs(dx) > 45 && dy < 60) {
                  if (dx < 0) goNext();
                  else goPrev();
                }
              }}
            />
          )}
          <div
            className="nx-tour-spotlight"
            style={{
              top: `${spotRect.top}px`,
              left: `${spotRect.left}px`,
              width: `${spotRect.width}px`,
              height: `${spotRect.height}px`,
              borderRadius: `${spotRect.radius}px`,
            }}
            aria-hidden="true"
          />
        </>
      ) : (
        <div className="nx-tour-backdrop-full" onClick={goNext} aria-hidden="true" />
      )}

      <div className={`nx-tour-card-wrap ${cardPositionClass}`}>
        <div
          key={currentStep.id}
          className={`nx-tour-card ${isDark ? "is-dark" : ""}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="nx-tour-header">
            <span className="nx-tour-step-lbl">{currentStep.stepLabel}</span>

            <button
              type="button"
              className="nx-tour-close"
              onClick={finishTour}
              aria-label="Cerrar guía"
            >
              <X size={14} strokeWidth={2.3} />
            </button>
          </div>

          <h3 className="nx-tour-title">{currentStep.title}</h3>
          <p className="nx-tour-desc">{currentStep.desc}</p>

          {currentStep.hint && (
            <span className="nx-tour-hint">{currentStep.hint}</span>
          )}

          <div className="nx-tour-footer">
            <div className="nx-tour-dots" aria-label="Pasos">
              {TOUR_STEPS.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  className={`nx-tour-dot ${idx === stepIdx ? "active" : ""}`}
                  onClick={() => {
                    triggerHaptic("light");
                    setStepIdx(idx);
                  }}
                  aria-label={`Paso ${idx + 1}`}
                />
              ))}
            </div>

            <div className="nx-tour-nav">
              {!isFirst ? (
                <button
                  type="button"
                  className="nx-tour-btn-ghost"
                  onClick={goPrev}
                  aria-label="Anterior"
                >
                  <ArrowLeft size={15} />
                </button>
              ) : (
                <button
                  type="button"
                  className="nx-tour-btn-ghost"
                  onClick={finishTour}
                >
                  Omitir
                </button>
              )}

              <button
                type="button"
                className="nx-tour-btn-pri"
                onClick={goNext}
              >
                {isFirst ? (
                  <>
                    <span>Continuar</span>
                    <ArrowRight size={15} />
                  </>
                ) : isLast ? (
                  <>
                    <Check size={15} strokeWidth={2.5} />
                    <span>Empezar</span>
                  </>
                ) : (
                  <>
                    <span>Siguiente</span>
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default AppTourOverlay;