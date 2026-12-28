import type { ReactNode } from "react";
import { CLADES, type Breed } from "@/data/breeds";
import { ancientTypeOf } from "@/data/ancient-types";
import { SOURCES, provenance, type Status } from "@/components/canis/catalog";
import { ageText, breedText, decimal, diversityWord, firstSeen, useLang, useT } from "@/lib/i18n";
import "./profile-text.css";

const AGE_TAG = { founding: "measured", type: "uncertain", lineage: "uncertain", assumed: "estimate" } as const;

/**
 * Il testo della scheda, dal più semplice al più tecnico: che cane è, i parenti, l'età, la diversità.
 * Ogni parte dice se il dato è misurato, documentato o ipotizzato.
 */
export function ProfileText({ breed, index, onAncient }: { breed: Breed; index: number; onAncient: (id: string) => void }) {
  const t = useT();
  const lang = useLang();
  const text = breedText(breed, lang);
  const info = provenance(breed);
  const parent = ancientTypeOf(index);
  const color = CLADES[breed.clade].color;
  // Prima testimonianza, origine e razza moderna sono tre date diverse: valgono solo per i tipi.
  const isType = breed.ageKind === "type";
  const sources = [
    { title: t.sourceAbout, ...breed.aboutSource },
    ...(breed.ageSource ? [{ title: t.sourceAge, ...breed.ageSource }] : []),
    ...(breed.startSources ?? []).map((source) => ({ title: t.start, ...source })),
    ...(breed.modernSource ? [{ title: t.modernBreed, ...breed.modernSource }] : []),
    ...(info.sources ?? []).flatMap((key) => (SOURCES[key] ? [{ title: t.sourceDna, ...SOURCES[key] }] : [])),
  ];

  return (
    <div className="profile-text">
      <p className="profile-about">{text.about}</p>

      <Part title={t.relatives} aside={info.samples ? t.samples(info.samples) : undefined} status={info.positionStatus}>
        <p>{text.note}</p>
      </Part>

      <Part title={isType ? t.existedAlready : t.lineageAntiquity} aside={isType ? firstSeen(breed, t) : ageText(breed, t)} bar={{ value: breed.antiquity, color, open: isType }}>
        <p className="profile-kind">
          <b className={`status is-${AGE_TAG[breed.ageKind]}`}>{t.ageKind[breed.ageKind]}</b>
        </p>
        <Fact label={isType ? t.firstEvidence : breed.ageKind === "lineage" ? t.fromDna : t.documented} text={text.ageKnown} />
        <Fact label={t.start} text={text.startNote} open={breed.startStatus === "unknown"} />
        <Fact label={t.modernBreed} text={text.modernNote} />
        <Fact label={t.hypothesis} text={text.ageGuess} open />
        {parent ? (
          <p>
            {t.descendsFrom}:{" "}
            <button type="button" className="text-link" onClick={() => onAncient(parent.id)}>
              {parent.note[lang].name}
            </button>
          </p>
        ) : null}
      </Part>

      <Part title={t.internalDiversity} aside={`${decimal(breed.diversity, 2, t)} · ${diversityWord(breed.diversity, t)}`} bar={{ value: breed.diversity, color }} status={info.diversityStatus}>
        <p>{text.divNote}</p>
      </Part>

      <details className="sources">
        <summary>
          {t.sources} ({sources.length})
        </summary>
        <ul>
          {sources.map(({ title, label, url }) => (
            <li key={`${title}${url}`}>
              {title}:{" "}
              <a href={url} target="_blank" rel="noreferrer">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </details>
      <details className="sources">
        <summary>{t.glossaryTitle}</summary>
        <dl className="glossary">
          {t.glossary.map(([term, meaning]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{meaning}</dd>
            </div>
          ))}
        </dl>
      </details>
    </div>
  );
}

/** Una riga con etichetta. Pallino vuoto = non dimostrato o non noto. */
function Fact({ label, text, open }: { label: string; text?: string; open?: boolean }) {
  if (!text) return null;
  return (
    <p>
      <b className={`profile-tag is-${open ? "guess" : "known"}`}>{label}</b>
      {text}
    </p>
  );
}

function Part({ title, aside, bar, status, children }: { title: string; aside?: string; bar?: { value: number; color: string; open?: boolean }; status?: Status; children: ReactNode }) {
  const t = useT();
  const percent = bar ? Math.round(bar.value * 100) : 0;
  return (
    <section className="profile-part">
      <div className="profile-head">
        <h4>{title}</h4>
        {aside ? <strong>{aside}</strong> : null}
      </div>
      {bar ? (
        <div className="meter" role="meter" aria-label={title} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
          <span style={{ width: `${percent}%`, background: bar.color }} />
          {bar.open ? <i style={{ background: `linear-gradient(to right, ${bar.color}, transparent)` }} /> : null}
        </div>
      ) : null}
      {status ? (
        <p className="profile-kind">
          <b className={`status is-${status}`}>{t.status[status]}</b>
        </p>
      ) : null}
      {children}
    </section>
  );
}
