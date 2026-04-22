import { useEffect, useState, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useTutorial } from "@/contexts/TutorialContext";
import { ChevronLeft, ChevronRight, X, Sparkles, Rocket } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

const PAD = 8;
const GAP = 14;
const EDGE = 12;

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(v, hi));
}

export function TutorialOverlay() {
  const {
    isOpen,
    currentStep,
    totalSteps,
    step,
    nextStep,
    prevStep,
    goToStep,
    skipTutorial,
  } = useTutorial();
  const navigate = useNavigate();
  const location = useLocation();

  const [targetRect, setTargetRect] = useState<Rect | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [viewportSize, setViewportSize] = useState({ w: window.innerWidth, h: window.innerHeight });

  // Track viewport size
  useEffect(() => {
    const onResize = () => setViewportSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Route navigation
  useEffect(() => {
    if (!isOpen || !step.route) return;
    if (location.pathname !== step.route) navigate(step.route);
  }, [isOpen, step.route, location.pathname, navigate]);

  // Measure target
  const measure = useCallback(() => {
    if (!step.targetSelector) {
      setTargetRect(null);
      return;
    }
    const el = document.querySelector(
      `[data-tutorial="${step.targetSelector}"]`
    ) as HTMLElement | null;
    if (!el) {
      setTargetRect(null);
      return;
    }
    el.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
    requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      setTargetRect({
        top: r.top - PAD,
        left: r.left - PAD,
        width: r.width + PAD * 2,
        height: r.height + PAD * 2,
      });
    });
  }, [step.targetSelector]);

  useEffect(() => {
    if (!isOpen) return;
    const t = setTimeout(measure, step.route ? 600 : 200);
    const i = setInterval(measure, 1000);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      clearTimeout(t);
      clearInterval(i);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [isOpen, currentStep, location.pathname, measure, step.route]);

  if (!isOpen) return null;

  const { w: vw, h: vh } = viewportSize;
  const isMobile = vw < 768;
  const progress = ((currentStep + 1) / totalSteps) * 100;
  const isLast = currentStep === totalSteps - 1;
  const isFirst = currentStep === 0;

  // On desktop with a target: compute placement
  let useAbsolutePos = false;
  let absStyle: React.CSSProperties = {};

  if (!isMobile && targetRect) {
    const tooltipW = Math.min(370, vw - EDGE * 2);
    const tH = tooltipRef.current?.offsetHeight || 280;
    const below = vh - (targetRect.top + targetRect.height + GAP);
    const above = targetRect.top - GAP;
    const right = vw - (targetRect.left + targetRect.width + GAP);

    let side: "right" | "bottom" | "top" | null = null;
    if (targetRect.left < 280 && right >= tooltipW + EDGE) side = "right";
    else if (below >= tH + EDGE) side = "bottom";
    else if (above >= tH + EDGE) side = "top";
    else if (right >= tooltipW + EDGE) side = "right";
    else if (below > 100) side = "bottom"; // Fallback to bottom if at least some room
    else if (right > 100) side = "right";
    else if (above > 100) side = "top";

    if (side) {
      useAbsolutePos = true;
      absStyle = { position: "fixed", zIndex: 10002, width: tooltipW, maxHeight: vh - EDGE * 2, overflowY: "auto" };
      switch (side) {
        case "right":
          absStyle.left = clamp(targetRect.left + targetRect.width + GAP, EDGE, vw - tooltipW - EDGE);
          absStyle.top = clamp(targetRect.top + targetRect.height / 2 - tH / 2, EDGE, vh - tH - EDGE);
          break;
        case "top":
          absStyle.left = clamp(targetRect.left, EDGE, vw - tooltipW - EDGE);
          absStyle.bottom = clamp(vh - targetRect.top + GAP, EDGE, vh - tH);
          break;
        case "bottom":
          absStyle.left = clamp(targetRect.left, EDGE, vw - tooltipW - EDGE);
          absStyle.top = clamp(targetRect.top + targetRect.height + GAP, EDGE, vh - tH - EDGE);
          break;
      }
    }
  }

  const showSpotlight = !!targetRect;

  const handleFinish = () => {
    skipTutorial();
    navigate("/dashboard/projects");
  };

  // ── The card content (shared between mobile & desktop) ──
  const cardContent = (
    <div
      className="clay-card"
      style={{
        overflow: "hidden",
        borderRadius: 16,
        width: "100%",
      }}
    >
      {/* progress */}
      <div style={{ height: 3, width: "100%", background: "hsl(0 0% 50%/0.15)" }}>
        <motion.div
          style={{
            height: "100%",
            borderRadius: 4,
            background: "linear-gradient(90deg, hsl(25 95% 53%), hsl(310 85% 60%))",
          }}
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.35 }}
        />
      </div>

      {/* header */}
      <div style={{ padding: "12px 14px 0" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 18 }}>{step.icon}</span>
            <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase" as const, color: "hsl(25 95% 53%)" }}>
              Step {currentStep + 1}/{totalSteps}
            </span>
          </div>
          <button
            onClick={skipTutorial}
            style={{ border: "none", background: "transparent", cursor: "pointer", padding: 4, borderRadius: 8, color: "hsl(0 0% 60%)", lineHeight: 0 }}
          >
            <X size={14} />
          </button>
        </div>
        <h3 style={{ fontSize: 14, fontWeight: 700, marginTop: 6, lineHeight: 1.3, color: "var(--foreground, #fff)" }}>
          {step.title}
        </h3>
      </div>

      {/* body */}
      <div style={{ padding: "4px 14px 10px" }}>
        <p style={{ fontSize: 12, lineHeight: 1.55, color: "hsl(0 0% 60%)", margin: 0, wordBreak: "break-word" as const }}>
          {step.description}
        </p>
      </div>

      {/* dots */}
      <div style={{ display: "flex", justifyContent: "center", gap: 3, flexWrap: "wrap" as const, padding: "0 14px 8px" }}>
        {Array.from({ length: totalSteps }).map((_, i) => (
          <button
            key={i}
            onClick={() => goToStep(i)}
            style={{
              border: "none", cursor: "pointer", borderRadius: 99, padding: 0, transition: "all 0.3s",
              width: i === currentStep ? 16 : 5, height: 5,
              background: i === currentStep ? "hsl(25 95% 53%)" : i < currentStep ? "hsl(25 95% 53%/0.4)" : "hsl(0 0% 50%/0.2)",
            }}
          />
        ))}
      </div>

      {/* actions */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 10px", borderTop: "1px solid hsl(0 0% 50%/0.1)" }}>
        <button
          onClick={skipTutorial}
          style={{ fontSize: 10, color: "hsl(0 0% 60%)", background: "transparent", border: "none", cursor: "pointer", padding: "4px 6px", borderRadius: 6 }}
        >
          Skip tour
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          {!isFirst && (
            <button
              onClick={prevStep}
              className="flex items-center gap-0.5 text-xs font-medium px-2 py-1 rounded-lg border border-border/50 hover:bg-muted/30 text-foreground transition-all"
            >
              <ChevronLeft size={12} />
              Back
            </button>
          )}
          {isLast ? (
            <button
              onClick={handleFinish}
              className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg clay-btn"
              style={{ whiteSpace: "nowrap" }}
            >
              <Rocket size={12} />
              Start Building
            </button>
          ) : (
            <button
              onClick={nextStep}
              className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg clay-btn"
              style={{ whiteSpace: "nowrap" }}
            >
              {isFirst ? (
                <>
                  <Sparkles size={12} />
                  Let's Go
                </>
              ) : (
                <>
                  Next
                  <ChevronRight size={12} />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );

  const overlay = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="tutorial-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          style={{ position: "fixed", inset: 0, zIndex: 10000, pointerEvents: "auto" }}
        >
          {/* dark backdrop + spotlight */}
          <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
            <defs>
              <mask id="tut-mask">
                <rect x="0" y="0" width="100%" height="100%" fill="white" />
                {showSpotlight && targetRect && (
                  <rect x={targetRect.left} y={targetRect.top} width={targetRect.width} height={targetRect.height} rx={14} ry={14} fill="black" />
                )}
              </mask>
            </defs>
            <rect x="0" y="0" width="100%" height="100%" fill="rgba(0,0,0,0.72)" mask="url(#tut-mask)" />
          </svg>

          {/* glow ring */}
          {showSpotlight && targetRect && (
            <motion.div
              key={`ring-${currentStep}`}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, type: "spring", stiffness: 200 }}
              style={{
                position: "absolute", top: targetRect.top, left: targetRect.left,
                width: targetRect.width, height: targetRect.height, borderRadius: 14, pointerEvents: "none",
                boxShadow: "0 0 0 3px hsl(25 95% 53%/0.6), 0 0 20px 4px hsl(25 95% 53%/0.25), 0 0 40px 8px hsl(25 95% 53%/0.1)",
              }}
            />
          )}

          {/* click-away */}
          <div style={{ position: "absolute", inset: 0 }} onClick={(e) => { if (e.target === e.currentTarget) skipTutorial(); }} />

          {/* ── TOOLTIP ── */}
          {useAbsolutePos ? (
            // Desktop: absolutely positioned near target
            <AnimatePresence mode="wait">
              <motion.div
                ref={tooltipRef}
                key={`tip-${currentStep}`}
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                transition={{ duration: 0.25, type: "spring", stiffness: 280, damping: 24 }}
                style={absStyle}
              >
                {cardContent}
              </motion.div>
            </AnimatePresence>
          ) : (
            // Mobile / fallback: CSS flexbox centered — BULLETPROOF
            <div
              style={{
                position: "fixed",
                inset: 0,
                zIndex: 10002,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 16,
                pointerEvents: "none",
              }}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  ref={tooltipRef}
                  key={`tip-${currentStep}`}
                  initial={{ opacity: 0, y: 20, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.94 }}
                  transition={{ duration: 0.3, type: "spring", stiffness: 260, damping: 22 }}
                  style={{
                    width: "100%",
                    maxWidth: 360,
                    maxHeight: "calc(100vh - 32px)",
                    overflowY: "auto",
                    pointerEvents: "auto",
                  }}
                >
                  {cardContent}
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );

  return createPortal(overlay, document.body);
}
