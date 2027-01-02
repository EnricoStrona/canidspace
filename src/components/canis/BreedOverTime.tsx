// "Cosa succede alla razza nel tempo": a sinistra la storia (date documentate, nessuna curva),
// a destra, separate, le misure genetiche di oggi. Le due parti non hanno la stessa unità.
import { TAXA } from "@/data/dataset";
import type { Taxon } from "@/data/types";
import type { Lang } from "@/i18n/messages";
import { evidenceDate } from "@/data/timeline";
import { tr } from "@/i18n/tr";

const DOMESTIC = TAXA.filter((t) => t.plink && t.gruppo !== "selvatico");
const HO = DOMESTIC.map((t) => t.plink!.ho_osservata);
const HO_MIN = Math.min(...HO);
const HO_MAX = Math.max(...HO);
const NOW = 2027;

export function BreedOverTime({ taxon, lang }: { taxon: Taxon; lang: Lang }) {
  const en = lang === "en";
  const h = taxon.storia;
  const points: { year: number; text: string; kind: "tipo" | "evento" | "libro" }[] = [];
  const type = taxon.ancora_2_tipo_storico;
  if (type?.anno_ce_approx != null) points.push({ year: type.anno_ce_approx, text: tr(type.etichetta, lang), kind: "tipo" });
  for (const e of h?.eventi ?? []) points.push({ year: e.anno, text: `${tr(e.periodo, lang)}: ${tr(e.testo, lang)}`, kind: e.libro ? "libro" : "evento" });
  const std = taxon.ancora_3_standard_moderno;
  if (std?.anno_ce != null && !points.some((p) => p.kind === "libro")) points.push({ year: std.anno_ce, text: tr(std.etichetta, lang), kind: "libro" });
  points.sort((a, b) => a.year - b.year);
  const ho = taxon.plink?.ho_osservata;
  if (points.length === 0 && ho == null) return null;

  // tratto finale in scala dal 1700; ciò che è più antico sta compresso all'inizio, oltre una rottura d'asse
  const x = (y: number) => (y >= 1700 ? 34 + ((y - 1700) / (NOW - 1700)) * 160 : 8 + (points.length > 1 && points[0]!.year < 1700 ? ((y - points[0]!.year) / (1700 - points[0]!.year)) * 18 : 0));
  const known = points.length ? x(points[0]!.year) : 194;
  const colors = { tipo: "#d39b5b", evento: "#e06c6c", libro: "#efe9da" };
  const hoY = ho == null ? null : 78 - Math.max(0, Math.min(1, (ho - HO_MIN) / (HO_MAX - HO_MIN))) * 62;

  return (
    <section className="edu over-time">
      <h4>{en ? "What happens to the breed over time" : "Cosa succede alla razza nel tempo"}</h4>
      <svg viewBox="0 0 280 100" role="img" aria-label={en ? "History on the left, today's genetics on the right" : "Storia a sinistra, genetica di oggi a destra"} style={{ width: "100%", height: "auto" }}>
        <defs>
          <pattern id="nd" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="2" height="6" fill="#ffffff22" />
          </pattern>
        </defs>
        <rect x="4" y="40" width={Math.max(0, known - 4)} height="14" fill="url(#nd)" />
        <rect x={known} y="40" width={Math.max(0, 196 - known)} height="14" fill="#ffffff1c" />
        {points.map((p, i) => (
          <g key={i}>
            <line x1={x(p.year)} y1="34" x2={x(p.year)} y2="56" stroke={colors[p.kind]} strokeWidth="2" />
            <text x={x(p.year)} y={i % 2 ? 68 : 28} fill={colors[p.kind]} fontSize="9" textAnchor="middle">{i + 1}</text>
            <title>{p.text}</title>
          </g>
        ))}
        {[1700, 1800, 1900, 2000].map((y) => (
          <text key={y} x={x(y)} y="88" fill="#ffffff77" fontSize="8" textAnchor="middle">{y}</text>
        ))}
        <line x1="208" y1="6" x2="208" y2="94" stroke="#ffffff55" strokeDasharray="3 3" />
        <line x1="236" y1="16" x2="236" y2="78" stroke="#ffffff55" strokeWidth="3" />
        {hoY != null ? (
          <>
            <circle cx="236" cy={hoY} r="5" fill="#7fd1a8" />
            <text x="245" y={hoY + 3} fill="#7fd1a8" fontSize="9">{ho!.toFixed(3)}</text>
          </>
        ) : (
          <text x="244" y="50" fill="#ffffff99" fontSize="9" textAnchor="middle">–</text>
        )}
        <text x="244" y="94" fill="#ffffff99" fontSize="8" textAnchor="middle">{en ? "Ho today" : "Ho oggi"}</text>
      </svg>
      {taxon.plink && (taxon.plink.n_campioni ?? 0) < 5 ? <p className="edu-warn">{en ? `Ho today was measured on ${taxon.plink.n_campioni} ${taxon.plink.n_campioni === 1 ? "animal" : "animals"} only: it may not represent the whole population.` : `Ho di oggi è misurata ${taxon.plink.n_campioni === 1 ? "su un solo animale" : `solo su ${taxon.plink.n_campioni} animali`}: può non rappresentare tutta la popolazione.`}</p> : null}
      <ol className="over-time-list">
        {points.map((p, i) => (
          <li key={i} style={{ color: colors[p.kind] }}>
            <span>{p.kind === "tipo" && type ? `${evidenceDate(type, lang)}: ` : ""}{p.text}</span>
          </li>
        ))}
      </ol>
      {h?.fondatori ? <p><b>{en ? `Documented founders: ${h.fondatori.n} (${h.fondatori.anno}).` : `Fondatori documentati: ${h.fondatori.n} (${h.fondatori.anno}).`}</b> {tr(h.fondatori.testo, lang)}</p> : null}
      {(h?.trasformazioni ?? []).map((c) => (
        <p key={c.periodo + c.da.it}>
          <b>{en ? `From ${c.da.en} to ${c.a.en}` : `Da ${c.da.it} a ${c.a.it}`}</b> ({tr(c.periodo, lang)}). {tr(c.causa, lang).replace(/\.$/, "")}.
        </p>
      ))}
      {h?.mantello ? (
        <>
          <p>{en ? "Coat colour in British advertisements (one gene, not overall diversity): share of solid black dogs." : "Colore del mantello negli annunci britannici (un solo gene, non la diversità generale): quota di cani neri a tinta unita."}</p>
          {h.mantello.map((m) => (
            <div key={m.periodo} style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <small style={{ width: 70 }}>{m.periodo}</small>
              <i style={{ height: 8, width: `${m.nero * 1.6}px`, minWidth: 1, background: "#efe9da" }} />
              <small>{m.nero}%</small>
            </div>
          ))}
        </>
      ) : null}
      <p className="edu-warn">
        {en
          ? "History and genetics are different measures: no past diversity values exist, so no curve is drawn. Hatched: no dated information here. Registry dates are not the origin of the breed."
          : "Storia e genetica sono misure diverse: per il passato non esistono valori di diversità, quindi non c'è nessuna curva. Tratteggio: qui non ci sono notizie datate. Le date dei registri non sono l'origine della razza."}
      </p>
    </section>
  );
}
