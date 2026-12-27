import type { ReactNode } from "react";
import { CLADES, type Breed } from "@/data/breeds";
import { ancientTypeOf } from "@/data/ancient-types";
import { SOURCES, provenance, type Status } from "@/components/canis/catalog";
import { ageText, breedText, useLang, useT } from "@/lib/i18n";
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
  const sources = [
    { title: t.sourceAbout, ...breed.aboutSource },
    ...(breed.ageSource ? [{ title: t.sourceAge, ...breed.ageSource }] : []),
    ...(breed.branchSources ?? []).map((source) => ({ title: t.sourceBranch, ...source })),
    ...(info.sources ?? []).flatMap((key) => (SOURCES[key] ? [{ title: t.sourceDna, ...SOURCES[key] }] : [])),
  ];

  return (
    <div className="profile-text">
      <p className="profile-about">{text.about}</p>

      <Part title={t.relatives} aside={info.samples ? t.samples(info.samples) : undefined} status={info.positionStatus}>
        <p>{text.note}</p>
      </Part>

      <Part title={breed.ageKind === "type" ? t.documentedSince : t.lineageAntiquity} aside={ageText(breed, t)} bar={{ value: breed.antiquity, color }}>
        <p className="profile-kind">
          <b className={`status is-${AGE_TAG[breed.ageKind]}`}>{t.ageKind[breed.ageKind]}</b>
        </p>
        {text.ageKnown ? (
          <p>
            <b className="profile-tag is-known">{breed.ageKind === "lineage" ? t.fromDna : t.documented}</b>
            {text.ageKnown}
          </p>
        ) : null}
        {text.ageGuess ? (
          <p>
            <b className="profile-tag is-guess">{t.hypothesis}</b>
            {text.ageGuess}
          </p>
        ) : null}
        {parent ? (
          <p>
            {t.descendsFrom}:{" "}
            <button type="button" className="text-link" onClick={() => onAncient(parent.id)}>
              {parent.note[lang].name}
            </button>
          </p>
        ) : null}
      </Part>

      {text.branchNote ? (
        <Part title={t.branch} aside={t.branchSeparate} status={breed.branch === "data" ? "uncertain" : "measured"}>
          <p>{text.branchNote}</p>
        </Part>
      ) : null}

      <Part title={t.internalDiversity} aside={breed.diversity.toLocaleString(t.locale, { minimumFractionDigits: 2 })} bar={{ value: breed.diversity, color }} status={info.diversityStatus}>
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

function Part({ title, aside, bar, status, children }: { title: string; aside?: string; bar?: { value: number; color: string }; status?: Status; children: ReactNode }) {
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
