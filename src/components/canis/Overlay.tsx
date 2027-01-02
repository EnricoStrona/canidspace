// Cornice dell'app: barra in alto, introduzione e crediti, pannelli attorno allo spazio.
import { useEffect, useRef, useState } from "react";
import { Box, Clock, Dog, HelpCircle, RotateCcw, Search, Table2 } from "lucide-react";
import { About } from "@/components/canis/About";
import { Atlas } from "@/components/canis/Atlas";
import { Dossier } from "@/components/canis/Dossier";
import { HoverCard } from "@/components/canis/HoverCard";
import { flightStick } from "@/components/canis/input";
import { focusTaxonById } from "@/components/canis/navigate";
import { useCanis, type CameraPreset } from "@/components/canis/store";
import { TimelineRail } from "@/components/canis/TimelineRail";
import { TAXA, taxonColor, taxonGroupLabel, taxonName } from "@/data/dataset";
import { loadDistances } from "@/data/distances";
import { PAST_BY_ID } from "@/data/past";
import { version } from "../../../package.json";
import { MESSAGES } from "@/i18n/messages";
import { loadEnglish } from "@/i18n/tr";

export function Overlay({ webglFailed }: { webglFailed: string | null }) {
  const lang = useCanis((s) => s.lang);
  const intro = useCanis((s) => s.intro);
  const viewMode = useCanis((s) => s.viewMode);
  const navMode = useCanis((s) => s.navMode);
  const mobileSheet = useCanis((s) => s.mobileSheet);
  const selected = useCanis((s) => s.selected);
  const compared = useCanis((s) => s.compared.length);
  const past = useCanis((s) => s.selectedGhostId);
  const mutt = useCanis((s) => s.muttOpen);
  const colorScheme = useCanis((s) => s.colorScheme);
  const en = lang === "en";

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = lang === "en" ? "CanidSpace: dog breeds by their DNA" : "CanidSpace: le razze dei cani secondo il DNA";
    if (lang === "en") void loadEnglish().then(() => useCanis.setState({ englishReady: true }));
  }, [lang]);

  useEffect(() => {
    loadDistances().then(() => useCanis.setState({ distancesReady: true })).catch(() => { /* il confronto lo dice */ });
  }, []);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("canis-v2-intro") === "1") useCanis.setState({ intro: false });
    } catch {
      /* senza memoria di sessione l'introduzione si rivede */
    }
  }, []);

  const taxon = selected != null ? TAXA[selected] : undefined;
  const entity = past ? PAST_BY_ID.get(past) : undefined;
  const dossierOpen = taxon != null || compared >= 2 || entity != null || mutt;
  const chip = mutt
    ? { color: "#ffd97a", name: en ? "Your mutt" : "Il tuo meticcio" }
    : entity
      ? { color: entity.color, name: entity.name[lang] }
      : taxon
        ? { color: taxonColor(taxon, colorScheme), name: taxonName(taxon, lang) }
        : null;

  return (
    <div className={dossierOpen ? "hud has-dossier" : "hud"}>
      {intro ? (
        <About />
      ) : (
        <>
          <TopBar webglFailed={webglFailed} />
          {mobileSheet !== "none" ? (
            <button className="scrim" type="button" aria-label={en ? "Close the panel" : "Chiudi il pannello"} onClick={() => useCanis.getState().setMobileSheet("none")} />
          ) : null}
          {viewMode === "3d" ? (
            <>
              <Atlas open={mobileSheet === "atlas"} />
              <TimelineRail dossierOpen={dossierOpen} mobileOpen={mobileSheet === "timeline"} onSelectTaxonById={(id) => focusTaxonById(id, false)} />
              <PlaneDock />
              {navMode === "fly" ? <div className="crosshair" aria-hidden="true" /> : null}
              {navMode === "fly" && mobileSheet === "none" ? <FlyDock /> : null}
            </>
          ) : null}
          {viewMode === "3d" || viewMode === "table" ? <Dossier open={mobileSheet === "dossier"} /> : null}
          <HoverCard />
          {chip && mobileSheet === "none" ? (
            <button className="selection-chip" type="button" onClick={() => useCanis.getState().setMobileSheet("dossier")}>
              <i className="swatch" style={{ background: chip.color }} /> {chip.name}
            </button>
          ) : null}
        </>
      )}
      <p className="sr-only" aria-live="polite">{taxon ? `${taxonName(taxon, lang)}. ${taxonGroupLabel(taxon, colorScheme, lang)}.` : (entity?.name[lang] ?? "")}</p>
    </div>
  );
}

function TopBar({ webglFailed }: { webglFailed: string | null }) {
  const lang = useCanis((s) => s.lang);
  const viewMode = useCanis((s) => s.viewMode);
  const navMode = useCanis((s) => s.navMode);
  const sheet = useCanis((s) => s.mobileSheet);
  const mutt = useCanis((s) => s.muttOpen);
  const api = useCanis.getState;
  const en = lang === "en";
  const toggle = (which: "atlas" | "timeline") => api().setMobileSheet(sheet === which ? "none" : which);

  return (
    <header className="topbar">
      <div className="brand-box">
        <p className="kicker">{en ? "Genetic field" : "Campo genetico"}</p>
        <div className="brand-row">
          <button type="button" className="brand" title={en ? "What CanidSpace is" : "Che cos'è CanidSpace"} onClick={() => api().openIntro()}>CanidSpace</button>
          <button type="button" className="version" title={en ? "Version, credits and sources" : "Versione, crediti e fonti"} onClick={() => api().openIntro()}>v{version}</button>
        </div>
      </div>
      {viewMode === "3d" ? (
        <p className="hint">
          {navMode === "orbit"
            ? en ? "Drag to rotate · scroll or Q/E to zoom · WASD to move" : "Trascina per ruotare · scroll o Q/E per lo zoom · WASD per spostarti"
            : en ? "Click the field, then look with the mouse · WASD · Space up · C down" : "Clicca il campo, poi guarda con il mouse · WASD · Spazio sale · C scende"}
        </p>
      ) : null}

      <div className="top-actions">
        {viewMode === "3d" ? (
          <>
            <button className="btn ghost mobile-only" type="button" aria-pressed={sheet === "atlas"} onClick={() => toggle("atlas")}>
              <Search size={15} aria-hidden="true" /> <span>{en ? "Dogs" : "Cani"}</span>
            </button>
            <button className="btn ghost mobile-only" type="button" aria-pressed={sheet === "timeline"} onClick={() => toggle("timeline")}>
              <Clock size={15} aria-hidden="true" /> <span>{en ? "Time" : "Tempo"}</span>
            </button>
          </>
        ) : null}

        <div className="seg view-seg" role="group" aria-label={en ? "View" : "Vista"}>
          {webglFailed ? null : (
            <button className={viewMode !== "table" ? "is-on" : ""} type="button" aria-pressed={viewMode === "3d"} aria-label={en ? "3D space" : "Spazio 3D"} onClick={() => api().setViewMode("3d")}>
              <Box size={14} aria-hidden="true" /> <span>{en ? "3D space" : "Spazio 3D"}</span>
            </button>
          )}
          <button className={viewMode === "table" ? "is-on" : ""} type="button" aria-pressed={viewMode === "table"} aria-label={en ? "List" : "Elenco"} onClick={() => api().setViewMode("table")}>
            <Table2 size={14} aria-hidden="true" /> <span>{en ? "List" : "Elenco"}</span>
          </button>
        </div>

        {webglFailed ? null : (
          <button className="btn mutt-btn" type="button" aria-pressed={mutt} onClick={() => api().setMuttOpen(!mutt)}>
            <Dog size={15} aria-hidden="true" /> <span className="long">{en ? "Place your mutt" : "Trova il tuo meticcio"}</span><span className="short">{en ? "Mutt" : "Meticcio"}</span>
          </button>
        )}

        {viewMode === "3d" ? (
          <button className="btn ghost icon-only" type="button" title={en ? "Back to the whole space" : "Torna a tutto lo spazio"} aria-label={en ? "Back to the whole space" : "Torna a tutto lo spazio"} onClick={() => api().home()}>
            <RotateCcw size={15} aria-hidden="true" />
          </button>
        ) : null}
        <div className="seg lang-seg" role="group" aria-label={en ? "Language" : "Lingua"}>
          {(["it", "en"] as const).map((l) => (
            <button key={l} type="button" className={lang === l ? "is-on" : ""} aria-pressed={lang === l} onClick={() => api().setLang(l)}>{l.toUpperCase()}</button>
          ))}
        </div>
        <button className="btn ghost icon-only" type="button" title={en ? "Help, credits and sources" : "Aiuto, crediti e fonti"} aria-label={en ? "Help, credits and sources" : "Aiuto, crediti e fonti"} onClick={() => api().openIntro()}>
          <HelpCircle size={16} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}

function PlaneDock() {
  const lang = useCanis((s) => s.lang);
  const active = useCanis((s) => s.cameraPreset);
  const setPreset = useCanis((s) => s.setCameraPreset);
  const home = useCanis((s) => s.home);
  const t = MESSAGES[lang];
  const planes: { id: CameraPreset; label: string; keyHint: string }[] = [
    { id: "front", label: t.planes.front, keyHint: "1" },
    { id: "back", label: t.planes.back, keyHint: "2" },
    { id: "right", label: t.planes.right, keyHint: "3" },
    { id: "left", label: t.planes.left, keyHint: "4" },
    { id: "top", label: t.planes.top, keyHint: "5" },
    { id: "bottom", label: t.planes.bottom, keyHint: "6" },
  ];

  return (
    <div className="plane-dock" role="group" aria-label="Camera planes">
      {planes.map((p) => (
        <button
          key={p.id}
          type="button"
          className={active === p.id ? "is-on" : ""}
          aria-pressed={active === p.id}
          title={`${p.label} (${p.keyHint})`}
          onClick={() => setPreset(p.id)}
        >
          {p.label}
        </button>
      ))}
      <button
        type="button"
        className={active === "iso" ? "is-on" : ""}
        aria-pressed={active === "iso"}
        title="3D (0)"
        onClick={() => home()}
      >
        {t.planes.iso}
      </button>
    </div>
  );
}
function FlyDock() {
  const lang = useCanis((s) => s.lang);
  return (
    <div className="fly-dock is-on">
      <Stick />
      <div className="lift">
        <HoldButton
          label={lang === "en" ? "Up" : "Sale"}
          onHold={(down) => (flightStick.lift = down ? 1 : 0)}
        />
        <HoldButton
          label={lang === "en" ? "Down" : "Scende"}
          onHold={(down) => (flightStick.lift = down ? -1 : 0)}
        />
        <HoldButton
          label={lang === "en" ? "Boost" : "Rapido"}
          onHold={(down) => (flightStick.boost = down)}
        />
      </div>
    </div>
  );
}

function HoldButton({ label, onHold }: { label: string; onHold: (down: boolean) => void }) {
  return (
    <button
      className="btn lift-btn"
      type="button"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        onHold(true);
      }}
      onPointerUp={() => onHold(false)}
      onPointerCancel={() => onHold(false)}
    >
      {label}
    </button>
  );
}

function Stick() {
  const ref = useRef<HTMLDivElement>(null);
  const pointer = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const move = (clientX: number, clientY: number) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    let x = (clientX - (rect.left + rect.width / 2)) / (rect.width * 0.42);
    let y = (clientY - (rect.top + rect.height / 2)) / (rect.height * 0.42);
    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }
    flightStick.x = x;
    flightStick.y = -y;
    setKnob({ x, y });
  };

  const release = () => {
    pointer.current = null;
    flightStick.x = 0;
    flightStick.y = 0;
    setKnob({ x: 0, y: 0 });
  };

  return (
    <div
      ref={ref}
      className="stick"
      role="slider"
      aria-label="Flight stick"
      aria-valuemin={-1}
      aria-valuemax={1}
      aria-valuenow={Number(knob.x.toFixed(2))}
      onPointerDown={(e) => {
        pointer.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (pointer.current !== e.pointerId) return;
        move(e.clientX, e.clientY);
      }}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <span
        className="stick-knob"
        style={{ transform: `translate(${knob.x * 32}px, ${knob.y * 32}px)` }}
      />
    </div>
  );
}
