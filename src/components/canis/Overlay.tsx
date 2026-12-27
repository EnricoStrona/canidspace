import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Compass, Navigation, RotateCcw, Search, X } from "lucide-react";
import {
  BREEDS,
  BREED_INDEX,
  CLADES,
  CLADE_ORDER,
  INSIGHTS,
  MAX_PLANE_DISTANCE,
  PARTICLE_TOTAL,
  breedPosition,
  distanceWord,
  diversityWord,
  nearestBreeds,
  planeDistance,
} from "@/data/breeds";
import { GENETIC_NEIGHBOURS, POSITION_COUNTS, SOURCES, provenance, type Status } from "@/components/canis/catalog";
import { isHidden, isMatch } from "@/components/canis/filter";
import { useGeneticDistance } from "@/components/canis/genetic";
import { flightStick } from "@/components/canis/input";
import { linkedBreeds, type LinkedBreed } from "@/components/canis/links";
import { ANCIENT_TYPES, ancientTypeOf, descendants } from "@/data/ancient-types";
import { APP_NAME, REPO_URL } from "@/lib/app-info";
import { RELEASES, VERSION } from "@/lib/changelog";
import {
  LANGS,
  ageDetail,
  ageShort,
  ageText,
  breedText,
  cladeHint,
  cladeLabel,
  initLang,
  insightText,
  setLang,
  useLang,
  useT,
  word,
  type Dictionary,
} from "@/lib/i18n";
import { useCanis, type LinkMode, type SortKey } from "@/components/canis/store";

function showBreed(id: string): void {
  const index = BREED_INDEX[id];
  if (index === undefined) return;
  const api = useCanis.getState();
  api.reveal(index);
  // La riga premuta può sparire senza "mouseleave".
  api.setHovered(null);
  api.select(index, true);
  if (window.matchMedia("(max-width: 860px)").matches) api.setSheet("dossier");
}

const LINK_MODES: readonly LinkMode[] = ["nascosti", "discreti", "evidenti"];

function LangSwitch({ className = "" }: { className?: string }) {
  const t = useT();
  const lang = useLang();
  return (
    <div className={`seg lang-switch ${className}`} role="group" aria-label={t.language}>
      {LANGS.map((id) => (
        <button
          key={id}
          className={lang === id ? "is-on" : ""}
          type="button"
          lang={id}
          aria-label={id === "it" ? "Italiano" : "English"}
          aria-pressed={lang === id}
          onClick={() => setLang(id)}
        >
          {id.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

function SourceList({ keys }: { keys: readonly string[] }) {
  const t = useT();
  const known = keys.flatMap((key) => (SOURCES[key] ? [{ key, ...SOURCES[key] }] : []));
  if (known.length === 0) return null;
  return (
    <details className="sources">
      <summary>
        {t.sources} ({known.length})
      </summary>
      <ul>
        {known.map(({ key, label, url }) => (
          <li key={key}>
            <a href={url} target="_blank" rel="noreferrer">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}

/** Versione attuale; aprendola, l'elenco delle modifiche. */
function VersionNotes() {
  const t = useT();
  const lang = useLang();
  const day = (date: string) =>
    new Date(`${date}T12:00:00`).toLocaleDateString(lang, { day: "numeric", month: "long", year: "numeric" });
  return (
    <details className="sources">
      <summary>
        {t.version} {VERSION} · {day(RELEASES[0]!.date)}
      </summary>
      <ul>
        {RELEASES.map((release) => (
          <li key={release.version}>
            <b>{release.version}</b> · {day(release.date)}. {release[lang].join(" ")}
          </li>
        ))}
      </ul>
    </details>
  );
}

export function Overlay() {
  const t = useT();
  const lang = useLang();
  const intro = useCanis((state) => state.intro);
  const mode = useCanis((state) => state.mode);
  const sheet = useCanis((state) => state.sheet);
  const selected = useCanis((state) => state.selected);
  const hovered = useCanis((state) => state.hovered);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    initLang();
    try {
      if (sessionStorage.getItem("canis-intro") === "1") useCanis.getState().dismissIntro();
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    const sync = () => setLocked(document.pointerLockElement != null);
    document.addEventListener("pointerlockchange", sync);
    return () => document.removeEventListener("pointerlockchange", sync);
  }, []);

  const selectedBreed = selected != null ? BREEDS[selected] : undefined;
  const hoveredBreed = hovered != null ? BREEDS[hovered] : undefined;
  const hoverDistance = useGeneticDistance(selectedBreed?.id, hoveredBreed?.id);
  const live = selectedBreed ? `${breedText(selectedBreed, lang).name}. ${ageText(selectedBreed, t)}.` : "";

  return (
    <div className="hud">
      {intro ? (
        <Intro />
      ) : (
        <>
          <TopBar locked={locked} />
          {sheet !== "none" ? (
            <button className="scrim" type="button" aria-label={t.closePanel} onClick={() => useCanis.getState().setSheet("none")} />
          ) : null}
          <Atlas open={sheet === "atlas"} />
          <Dossier open={sheet === "dossier"} />
          {hoveredBreed && hovered !== selected ? (
            <div className="hover-chip" aria-hidden="true">
              <i className="swatch" style={{ background: CLADES[hoveredBreed.clade].color }} />
              <strong>{breedText(hoveredBreed, lang).name}</strong>
              <span>
                {selectedBreed && hoverDistance != null
                  ? `${t.geneticDistance} ${hoverDistance.toFixed(3)}`
                  : selectedBreed
                  ? `${planeDistance(selectedBreed, hoveredBreed).toFixed(1)} u · ${word(distanceWord(planeDistance(selectedBreed, hoveredBreed)), lang)}`
                  : cladeLabel(hoveredBreed.clade, lang)}
              </span>
            </div>
          ) : null}
          {mode === "fly" ? <div className="crosshair" aria-hidden="true" /> : null}
          {mode === "fly" && sheet === "none" ? <FlyDock /> : null}
          {selectedBreed && sheet !== "dossier" ? (
            <button className="selection-chip" type="button" onClick={() => useCanis.getState().setSheet("dossier")}>
              <i className="swatch" style={{ background: CLADES[selectedBreed.clade].color }} />
              {breedText(selectedBreed, lang).name}
            </button>
          ) : null}
        </>
      )}
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
    </div>
  );
}

function Intro() {
  const t = useT();
  const lang = useLang();
  return (
    <div className="intro-layer">
      <section className="panel intro-card" aria-labelledby="intro-title">
        <div className="intro-top">
          <p className="kicker">{t.introKicker}</p>
          <LangSwitch />
        </div>
        <h1 id="intro-title">{APP_NAME}</h1>
        <p className="lede">{t.description}</p>
        <ol className="encodings">
          <li>
            <span>{t.distance}</span>
            {t.distanceIntro}
          </li>
          <li>
            <span>{t.diversity}</span>
            {t.diversityIntro}
          </li>
          <li>
            <span>{t.antiquity}</span>
            {t.antiquityIntro}
          </li>
        </ol>
        <p className="fine-print">
          {POSITION_COUNTS
            ? t.introCounts(POSITION_COUNTS.measured, POSITION_COUNTS.uncertain, POSITION_COUNTS.estimate)
            : t.introDraft}{" "}
          {POSITION_COUNTS ? `${t.planeLimits} ` : null}
          {t.introTotal(BREEDS.length, PARTICLE_TOTAL.toLocaleString(lang))}
        </p>
        <SourceList keys={Object.keys(SOURCES)} />
        <VersionNotes />
        <p className="sources">
          <a href={REPO_URL} target="_blank" rel="noreferrer">
            {t.repoLink}
          </a>
        </p>
        <button className="btn primary intro-enter" type="button" onClick={() => useCanis.getState().dismissIntro()}>
          {t.enter}
        </button>
      </section>
    </div>
  );
}

function TopBar({ locked }: { locked: boolean }) {
  const t = useT();
  const mode = useCanis((state) => state.mode);
  const setMode = useCanis((state) => state.setMode);
  const home = useCanis((state) => state.home);
  const sheet = useCanis((state) => state.sheet);
  const setSheet = useCanis((state) => state.setSheet);
  return (
    <header className="topbar">
      <div className="brand">
        <p className="kicker">{t.fieldKicker}</p>
        <div className="brand-row">
          <h1>{APP_NAME}</h1>
          <button
            className="version"
            type="button"
            title={t.versionHint}
            aria-label={`${t.versionHint}: ${VERSION}`}
            onClick={() => useCanis.getState().openIntro()}
          >
            v{VERSION}
          </button>
        </div>
      </div>
      <p className="hint">
        {mode === "orbit"
          ? t.hintOrbit
          : locked
            ? t.hintFly
            : t.hintFlyUnlocked}
      </p>
      <div className="top-actions">
        <LangSwitch className="desktop-only" />
        <button
          className="btn ghost mobile-only"
          type="button"
          aria-pressed={sheet === "atlas"}
          onClick={() => setSheet(sheet === "atlas" ? "none" : "atlas")}
        >
          {t.atlas}
        </button>
        <div className="seg" role="group" aria-label={t.navigation}>
          <button
            className={mode === "orbit" ? "is-on" : ""}
            type="button"
            aria-pressed={mode === "orbit"}
            onClick={() => setMode("orbit")}
          >
            <Compass size={16} strokeWidth={1.75} aria-hidden="true" />
            {t.orbit}
          </button>
          <button
            className={mode === "fly" ? "is-on" : ""}
            type="button"
            aria-pressed={mode === "fly"}
            onClick={() => setMode("fly")}
          >
            <Navigation size={16} strokeWidth={1.75} aria-hidden="true" />
            {t.fly}
          </button>
        </div>
        <button className="btn ghost icon-btn" type="button" aria-label={t.wholeView} onClick={() => home()}>
          <RotateCcw size={16} strokeWidth={1.75} aria-hidden="true" />
          <span>{t.wholeView}</span>
        </button>
      </div>
    </header>
  );
}

function Atlas({ open }: { open: boolean }) {
  const t = useT();
  const lang = useLang();
  const query = useCanis((state) => state.query);
  const groups = useCanis((state) => state.groups);
  const hideOthers = useCanis((state) => state.hideOthers);
  const sort = useCanis((state) => state.sort);
  const selected = useCanis((state) => state.selected);
  const hovered = useCanis((state) => state.hovered);
  const antiquityScale = useCanis((state) => state.antiquityScale);
  const diversityScale = useCanis((state) => state.diversityScale);
  const linkMode = useCanis((state) => state.linkMode);
  const listRef = useRef<HTMLDivElement>(null);

  const rows = useMemo(() => {
    const items = BREEDS.map((breed, index) => ({ breed, index })).filter(({ index }) =>
      isMatch(index, { groups, query }),
    );
    const selectedBreed = selected != null ? BREEDS[selected] : undefined;
    items.sort((a, b) => {
      if (sort === "name") return breedText(a.breed, lang).name.localeCompare(breedText(b.breed, lang).name, lang);
      if (sort === "diversity") return b.breed.diversity - a.breed.diversity;
      if (sort === "distance" && selectedBreed) {
        if (a.index === selected) return -1;
        if (b.index === selected) return 1;
        return planeDistance(selectedBreed, a.breed) - planeDistance(selectedBreed, b.breed);
      }
      return b.breed.antiquity - a.breed.antiquity;
    });
    return items;
  }, [groups, lang, query, selected, sort]);

  useEffect(() => {
    if (selected == null || !listRef.current) return;
    const node = listRef.current.querySelector<HTMLElement>(`#breed-${selected}`);
    const parent = listRef.current;
    if (!node) return;
    const parentRect = parent.getBoundingClientRect();
    const nodeRect = node.getBoundingClientRect();
    if (nodeRect.top < parentRect.top) parent.scrollTop -= parentRect.top - nodeRect.top;
    else if (nodeRect.bottom > parentRect.bottom) parent.scrollTop += nodeRect.bottom - parentRect.bottom;
  }, [selected]);

  return (
    <aside className={open ? "panel panel-atlas is-open" : "panel panel-atlas"} aria-label={t.atlas}>
      <div className="panel-head">
        <h2>{t.howToRead}</h2>
        <LangSwitch className="mobile-only" />
        <button className="icon-x mobile-only" type="button" aria-label={t.close} onClick={() => useCanis.getState().setSheet("none")}>
          <X size={18} strokeWidth={1.75} />
        </button>
      </div>
      <div className="panel-scroll" ref={listRef}>
        <ul className="legend-list">
          <li>
            <b>{t.plane}</b> {POSITION_COUNTS ? t.planeLegendData : t.planeLegend}
          </li>
          <li>
            <b>{t.radius}</b> {POSITION_COUNTS ? t.radiusLegendData : t.radiusLegend}
          </li>
          <li>
            <b>{t.height}</b> {t.heightLegend}
          </li>
        </ul>
        <div className="chips">
          {INSIGHTS.map((insight) => (
            <button key={insight.id} className="chip" type="button" onClick={() => showBreed(insight.id)}>
              <small>{insightText(insight, lang).label}</small>
              {insightText(insight, lang).detail}
            </button>
          ))}
        </div>
        <label className="slider">
          <span>
            {t.antiquityScale}
            <em>{antiquityScale.toFixed(2)}</em>
          </span>
          <input
            type="range"
            min={0}
            max={1.5}
            step={0.01}
            value={antiquityScale}
            onChange={(event) => useCanis.getState().setAntiquityScale(Number(event.target.value))}
          />
        </label>
        <label className="slider">
          <span>
            {t.diversityScale}
            <em>{diversityScale.toFixed(2)}</em>
          </span>
          <input
            type="range"
            min={0.2}
            max={1.8}
            step={0.01}
            value={diversityScale}
            onChange={(event) => useCanis.getState().setDiversityScale(Number(event.target.value))}
          />
        </label>
        <p className="caption">
          {antiquityScale < 0.08
            ? t.captionFlat
            : diversityScale < 0.35
              ? t.captionPoint
              : t.captionDefault}
        </p>
        <section className="control" aria-labelledby="links-title">
          <h3 id="links-title">{t.linksTitle}</h3>
          <div className="seg" role="group" aria-labelledby="links-title">
            {LINK_MODES.map((id) => (
              <button
                key={id}
                className={linkMode === id ? "is-on" : ""}
                type="button"
                aria-pressed={linkMode === id}
                onClick={() => useCanis.getState().setLinkMode(id)}
              >
                {t.linkModes[id]}
              </button>
            ))}
          </div>
          <ul className="link-legend">
            <li>
              <i className="line-key" /> {t.legendConfirmed}
            </li>
            <li>
              <i className="line-key is-dashed" /> {t.legendUnconfirmed}
            </li>
            <li>
              <i className="line-key is-descent" /> {t.legendDescent}
            </li>
          </ul>
          <p className="caption">{t.linksHint}</p>
        </section>
        <section className="control" aria-labelledby="ancient-title">
          <h3 id="ancient-title">{t.ancientTypes}</h3>
          <ul className="ancient-list">
            {ANCIENT_TYPES.map(({ id, note }) => (
              <li key={id}>
                <button type="button" className="text-link" onClick={() => showAncient(id)}>
                  {note[lang].name}
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section className="control" aria-labelledby="groups-title">
          <h3 id="groups-title">{t.groupsTitle}</h3>
          <div className="clade-row" role="group" aria-labelledby="groups-title">
            <button
              className={groups.length === 0 ? "chip is-on" : "chip"}
              type="button"
              aria-pressed={groups.length === 0}
              onClick={() => useCanis.getState().clearGroups()}
            >
              {t.all}
            </button>
            {CLADE_ORDER.map((id) => (
              <button
                key={id}
                className={groups.includes(id) ? "chip is-on" : "chip"}
                type="button"
                aria-pressed={groups.includes(id)}
                onClick={() => useCanis.getState().toggleGroup(id)}
              >
                <i className="swatch" style={{ background: CLADES[id].color }} />
                {cladeLabel(id, lang)}
              </button>
            ))}
          </div>
          {groups.length > 0 && groups.length <= 3 ? (
            <ul className="group-hints">
              {groups.map((id) => (
                <li key={id}>
                  <b>{cladeLabel(id, lang)}</b> {cladeHint(id, lang)}
                </li>
              ))}
            </ul>
          ) : null}
          {groups.length > 0 ? (
            <div className="isolate-row">
              <label>
                <input
                  type="checkbox"
                  checked={!hideOthers}
                  onChange={(event) => useCanis.getState().setHideOthers(!event.target.checked)}
                />
                {t.dimOthers}
              </label>
              <button
                className="btn ghost"
                type="button"
                onClick={() => {
                  const api = useCanis.getState();
                  api.frameBreeds(BREEDS.flatMap((breed, index) => (groups.includes(breed.clade) ? [index] : [])));
                  api.setSheet("none");
                }}
              >
                {t.frame}
              </button>
            </div>
          ) : null}
        </section>
        <label className="search">
          <Search size={16} strokeWidth={1.75} aria-hidden="true" />
          <input
            id="breed-search"
            type="search"
            placeholder={t.search}
            aria-label={t.search}
            value={query}
            onChange={(event) => useCanis.getState().setQuery(event.target.value)}
            autoComplete="off"
          />
        </label>
        <div className="list-meta">
          <span>
            {t.breedCount(rows.length)}
          </span>
          <label>
            <span className="sr-only">{t.sort}</span>
            <select value={sort} onChange={(event) => useCanis.getState().setSort(event.target.value as SortKey)}>
              <option value="antiquity">{t.antiquity}</option>
              <option value="diversity">{t.diversity}</option>
              <option value="name">{t.sortName}</option>
              <option value="distance">{t.distance}</option>
            </select>
          </label>
        </div>
        <ul className="breed-list">
          {rows.length === 0 ? <li className="empty">{t.noResults}</li> : null}
          {rows.map(({ breed, index }) => {
            const active = index === selected;
            const hot = index === hovered;
            return (
              <li key={breed.id} id={`breed-${index}`}>
                <button
                  className={active ? "breed is-on" : hot ? "breed is-hot" : "breed"}
                  type="button"
                  onMouseEnter={() => useCanis.getState().setHovered(index)}
                  onMouseLeave={() => {
                    if (useCanis.getState().hovered === index) useCanis.getState().setHovered(null);
                  }}
                  onFocus={() => useCanis.getState().setHovered(index)}
                  onClick={() => showBreed(breed.id)}
                >
                  <i className="swatch" style={{ background: CLADES[breed.clade].color }} />
                  <span className="breed-copy">
                    <strong>{breedText(breed, lang).name}</strong>
                    <small>
                      {breedText(breed, lang).origin} · {cladeLabel(breed.clade, lang)}
                    </small>
                  </span>
                  <span className="breed-nums">
                    <b title={t.ageKind[breed.ageKind]}>{ageShort(breed, t)}</b>
                    <small>{breed.diversity.toFixed(2)}</small>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {t.atlasNote.map(([title, text]) => (
          <p key={title} className="fine-print">
            <b>{title}.</b> {text}
          </p>
        ))}
      </div>
    </aside>
  );
}

/** Apre un tipo antico e lo inquadra con le razze che ne discendono. */
function showAncient(id: string) {
  const api = useCanis.getState();
  api.setAncient(id);
  api.frameBreeds(descendants(id));
  api.setSheet("none");
}

function Dossier({ open }: { open: boolean }) {
  const t = useT();
  const lang = useLang();
  const selected = useCanis((state) => state.selected);
  const hovered = useCanis((state) => state.hovered);
  const antiquityScale = useCanis((state) => state.antiquityScale);
  const breed = selected != null ? BREEDS[selected] : undefined;
  const other = hovered != null && hovered !== selected ? BREEDS[hovered] : undefined;
  const groups = useCanis((state) => state.groups);
  const hideOthers = useCanis((state) => state.hideOthers);
  const geneticDistance = useGeneticDistance(breed?.id, other?.id);
  if (!breed || selected == null) return null;
  const linked = linkedBreeds(selected);
  const parent = ancientTypeOf(selected);
  const text = breedText(breed, lang);
  const info = provenance(breed);
  // Un piano non può rispettare tutte le distanze: se ci sono, valgono quelle genetiche.
  const genetic = GENETIC_NEIGHBOURS?.[breed.id];
  const near = genetic
    ? genetic.flatMap(({ id, distance }) => (BREED_INDEX[id] === undefined ? [] : [{ index: BREED_INDEX[id], distance }]))
    : nearestBreeds(selected, 3);

  return (
    <aside className={open ? "panel panel-dossier is-open" : "panel panel-dossier"} aria-label={t.dossier}>
      <div className="panel-head">
        <h2>{t.dossier}</h2>
        <button className="icon-x mobile-only" type="button" aria-label={t.close} onClick={() => useCanis.getState().setSheet("none")}>
          <X size={18} strokeWidth={1.75} />
        </button>
      </div>
      <div className="panel-scroll">
          <p className="clade-line">
            <i className="swatch" style={{ background: CLADES[breed.clade].color }} />
            {cladeLabel(breed.clade, lang)}
          </p>
          <h3 className="breed-title">{text.name}</h3>
          <p className="meta">
            {text.origin} · {text.formed}
          </p>
          {info.positionStatus ? (
            <p className="provenance">
              {t.position}: <StatusTag status={info.positionStatus} />
              {info.samples != null ? ` · ${t.samples(info.samples)}` : null}
            </p>
          ) : null}
          <Meter
            label={t.lineageAntiquity}
            value={breed.antiquity}
            shown={ageText(breed, t)}
            word={ageDetail(breed, t, lang)}
            tag={<b className={`status is-${AGE_TAG[breed.ageKind]}`}>{t.ageKind[breed.ageKind]}</b>}
            color={CLADES[breed.clade].color}
          />
          {breed.ageKind !== "founding" && breed.ageEvent && breed.ageYear ? (
            <p className="provenance">
              {t.papers}: {t.ageEvent[breed.ageEvent]} {breed.ageYear}
            </p>
          ) : null}
          {breed.ageSource ? (
            <p className="provenance">
              {t.ageSource}: <a href={breed.ageSource.url} target="_blank" rel="noreferrer">{breed.ageSource.label}</a>
            </p>
          ) : null}
          {breed.ageKind === "type" && breed.ageCertainty && breed.ageContinuity ? (
            <p className="provenance">
              {t.ageCertaintyLabel}: {t.ageCertainty[breed.ageCertainty]}
              <br />
              {t.ageContinuityLabel}: {breed.ageContinuity === "dna" ? t.ageDna(t.years(breed.ageDnaYears ?? 0)) : t.ageContinuity[breed.ageContinuity]}
            </p>
          ) : null}
          {breed.ageKind === "founding" && breed.ageCertainty ? (
            <p className="provenance">
              {t.yearCertaintyLabel}: {t.yearCertainty[breed.ageCertainty]}
            </p>
          ) : null}
          {parent ? (
            <p className="provenance">
              {t.descendsFrom}:{" "}
              <button type="button" className="text-link" onClick={() => showAncient(parent.id)}
              >
                {parent.note[lang].name}
              </button>
            </p>
          ) : null}
          <Meter label={t.internalDiversity} value={breed.diversity} word={word(diversityWord(breed.diversity), lang)} status={info.diversityStatus} color={CLADES[breed.clade].color} />
          <p className="note">{text.note}</p>
          <SourceList keys={info.sources ?? []} />
          <div className="compare">
            <h4>
              {t.links} ({linked.length})
            </h4>
            {linked.length === 0 ? <p className="empty">{t.noLinks}</p> : null}
            <ul className="near-list">
              {linked.map((item) => {
                const { index } = item;
                const target = BREEDS[index]!;
                return (
                  <li key={target.id}>
                    <button
                      type="button"
                      className={index === hovered ? "is-hot" : ""}
                      onMouseEnter={() => {
                        if (!isHidden(index, { groups, hideOthers })) useCanis.getState().setHovered(index);
                      }}
                      onMouseLeave={() => {
                        if (useCanis.getState().hovered === index) useCanis.getState().setHovered(null);
                      }}
                      onClick={() => showBreed(target.id)}
                    >
                      <i className="swatch" style={{ background: CLADES[target.clade].color }} />
                      <span>{breedText(target, lang).name}</span>
                      <em>
                        {isHidden(index, { groups, hideOthers })
                          ? t.hiddenGroup
                          : linkNote(item, t)}
                      </em>
                    </button>
                  </li>
                );
              })}
            </ul>
            {linked.length > 0 ? (
              <button
                className="btn ghost frame-links"
                type="button"
                onClick={() => {
                  const api = useCanis.getState();
                  api.frameBreeds([
                    selected,
                    ...linked.map((item) => item.index).filter((index) => !isHidden(index, { groups, hideOthers })),
                  ]);
                  api.setSheet("none");
                }}
              >
                {t.frameLinks}
              </button>
            ) : null}
          </div>
          {other ? (
            <div className="compare">
              <h4>{t.comparedWith(breedText(other, lang).name)}</h4>
              {geneticDistance != null ? (
                <>
                  <CompareRow label={t.geneticDistance} value={geneticDistance.toFixed(3)} />
                  <p className="caption">{t.geneticNote}</p>
                </>
              ) : null}
              <CompareRow
                label={t.planeDistance}
                value={`${planeDistance(breed, other).toFixed(1)} u · ${word(distanceWord(planeDistance(breed, other)), lang)}`}
              />
              <CompareRow
                label={t.fieldIndex}
                value={`${Math.round((planeDistance(breed, other) / MAX_PLANE_DISTANCE) * 100)} / 100`}
              />
              <CompareRow
                label={t.antiquityGap}
                value={ageRatio(breed.age, other.age, t)}
              />
              <CompareRow
                label={t.diversityGap}
                value={Math.abs(breed.diversity - other.diversity).toFixed(2)}
              />
            </div>
          ) : (
            <div className="compare">
              <h4>{genetic ? t.nearestGenetic : t.nearestPlane}</h4>
              {genetic ? <p className="caption">{t.geneticNote}</p> : null}
              <ul className="near-list">
                {near.map((item) => {
                  const neighbor = BREEDS[item.index];
                  if (!neighbor) return null;
                  return (
                    <li key={neighbor.id}>
                      <button type="button" onClick={() => showBreed(neighbor.id)}>
                        <i className="swatch" style={{ background: CLADES[neighbor.clade].color }} />
                        <span>{breedText(neighbor, lang).name}</span>
                        <em>
                          {genetic
                            ? item.distance.toFixed(3)
                            : `${item.distance.toFixed(1)} u · ${word(distanceWord(item.distance), lang)}`}
                        </em>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
          <div className="row-actions">
            <button className="btn primary" type="button" onClick={() => useCanis.getState().frameSelected()}>
              {t.frame}
            </button>
            <button className="btn ghost" type="button" onClick={() => useCanis.getState().select(null, false)}>
              {t.deselect}
            </button>
          </div>
          <p className="fine-print">
            {t.heightNote(breedPosition(breed, antiquityScale)[1].toFixed(1))}
          </p>
      </div>
    </aside>
  );
}

function linkNote(item: LinkedBreed, t: Dictionary): string {
  return t.linkStatus[item.status ?? "estimate"];
}

/** Le età usano i colori degli stati: dato certo, stima, ipotesi. */
const AGE_TAG = { founding: "measured", type: "uncertain", lineage: "uncertain", assumed: "estimate" } as const;

function ageRatio(a: number, b: number, t: Dictionary): string {
  const ratio = Math.max(a, b) / Math.min(a, b);
  if (ratio < 1.1) return t.ageSame;
  return t.ageTimes(ratio.toLocaleString(t.locale, { maximumFractionDigits: ratio < 10 ? 1 : 0 }));
}

function StatusTag({ status }: { status: Status }) {
  const t = useT();
  return <b className={`status is-${status}`}>{t.status[status]}</b>;
}

function Meter({
  label,
  value,
  word: reading,
  color,
  status,
  shown,
  tag,
}: {
  label: string;
  value: number;
  /** Testo al posto del numero da 0 a 1. */
  shown?: string;
  tag?: ReactNode;
  word: string;
  color: string;
  status?: Status;
}) {
  return (
    <div className="meter-block">
      <div className="meter-label">
        <span>{label}</span>
        <strong>{shown ?? value.toFixed(2)}</strong>
      </div>
      <div
        className="meter"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value * 100)}
      >
        <span style={{ width: `${Math.round(value * 100)}%`, background: color }} />
      </div>
      <small>
        {reading}
        {tag || status ? (
          <>
            {reading ? " · " : null}
            {tag ?? <StatusTag status={status!} />}
          </>
        ) : null}
      </small>
    </div>
  );
}

function CompareRow({ label, value }: { label: string; value: string }) {
  return (
    <p className="compare-row">
      <span>{label}</span>
      <strong>{value}</strong>
    </p>
  );
}

function FlyDock() {
  const t = useT();
  return (
    <div className="fly-dock is-on">
      <Stick />
      <div className="lift">
        <HoldButton label={t.up} onHold={(down) => { flightStick.lift = down ? 1 : 0; }} />
        <HoldButton label={t.down} onHold={(down) => { flightStick.lift = down ? -1 : 0; }} />
        <HoldButton label={t.fast} onHold={(down) => { flightStick.boost = down; }} />
      </div>
    </div>
  );
}

function HoldButton({ label, onHold }: { label: string; onHold: (down: boolean) => void }) {
  return (
    <button
      className="btn lift-btn"
      type="button"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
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
  const t = useT();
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
      aria-label={t.flightStick}
      aria-valuemin={-1}
      aria-valuemax={1}
      aria-valuenow={Number(knob.x.toFixed(2))}
      onPointerDown={(event) => {
        pointer.current = event.pointerId;
        event.currentTarget.setPointerCapture(event.pointerId);
        move(event.clientX, event.clientY);
      }}
      onPointerMove={(event) => {
        if (pointer.current !== event.pointerId) return;
        move(event.clientX, event.clientY);
      }}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <span className="stick-knob" style={{ transform: `translate(${knob.x * 32}px, ${knob.y * 32}px)` }} />
    </div>
  );
}
