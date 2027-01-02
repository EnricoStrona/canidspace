// Introduzione, modo di lettura, crediti e fonti.
import { Sources } from "@/components/canis/Dossier";
import { useCanis } from "@/components/canis/store";
import { DATASET, FONTI, TAXA, isMeasuredApart } from "@/data/dataset";

const GENETIC_SOURCES = Object.values((DATASET as unknown as { fonti_1_16: Record<string, { label: string; url: string }> }).fonti_1_16);
const PHOTOS = TAXA.filter((t) => t.foto).length;

export function About() {
  const lang = useCanis((s) => s.lang);
  const en = lang === "en";
  const c = DATASET.counts;
  const literature = Object.values(FONTI).filter((f) => !f.sintesi).sort((a, b) => (a.autori ?? "").localeCompare(b.autori ?? ""));
  const fromDna = c.calcolati_totali + TAXA.filter(isMeasuredApart).length;

  return (
    <div className="intro-layer">
      <section className="panel intro-card" aria-labelledby="intro-title">
        <div className="intro-top-row">
          <p className="kicker">{en ? "Breed atlas · version 2.0, work in progress" : "Atlante delle razze · versione 2.0, lavoro in corso"}</p>
          <div className="seg lang-seg" role="group" aria-label={en ? "Language" : "Lingua"}>
            {(["it", "en"] as const).map((l) => (
              <button key={l} type="button" className={lang === l ? "is-on" : ""} aria-pressed={lang === l} onClick={() => useCanis.getState().setLang(l)}>{l.toUpperCase()}</button>
            ))}
          </div>
        </div>
        <h1 id="intro-title">CanidSpace</h1>
        <p className="lede">
          {en
            ? "An interactive 3D atlas exploring genetic relationships and diversity among domestic dogs, village dogs and wolves."
            : "Un atlante 3D interattivo per esplorare le relazioni genetiche e la diversità tra cani domestici, cani di villaggio e lupi."}
        </p>
        <p className="signature">{en ? "A project by" : "Un progetto di"} <a href="https://www.iltartufaiogentile.it/home/" target="_blank" rel="noopener">Enrico Strona, Il Tartufaio Gentile</a></p>
        <button className="btn primary" type="button" onClick={() => useCanis.getState().dismissIntro()}>{en ? "Explore" : "Esplora"}</button>

        <ol className="encodings">
          <li><span>{en ? "Near means related" : "Vicino vuol dire parente"}</span>{en ? "Dogs that are close have similar DNA. Three dimensions cannot show everything, so distances are faithful but not perfect." : "I cani vicini hanno un DNA simile. Tre dimensioni non bastano a mostrare tutto, quindi le distanze sono fedeli ma non perfette."}</li>
          <li><span>{en ? "Bigger means more varied" : "Più grande vuol dire più vario"}</span>{en ? "The size of a cloud shows how varied the DNA is inside that population." : "La grandezza della nube dice quanto è vario il DNA dentro quella popolazione."}</li>
          <li><span>{en ? "Time is on the right" : "Il tempo sta a destra"}</span>{en ? "Choose a dog: lines join it to its dates and to the populations it may come from. Solid: documented. Dashed: probable." : "Scegli un cane: le linee lo uniscono alle sue date e alle popolazioni da cui può venire. Piene: documentato. Tratteggiate: probabile."}</li>
          <li><span>{en ? "Wireframes have no DNA" : "Le sagome vuote non hanno il DNA"}</span>{en ? "Populations of the past sit near their possible descendants, only as an indication." : "Le popolazioni del passato stanno vicino ai possibili discendenti, solo come indicazione."}</li>
        </ol>
        <p className="quiet">{en
          ? `${c.totale} entries: ${fromDna} computed from DNA, ${c.totale - fromDna} from a study, inferred from relatives or indicative.`
          : `${c.totale} voci: ${fromDna} calcolate dal DNA, ${c.totale - fromDna} da uno studio, ipotizzate dai parenti o indicative.`}</p>

        <details className="fold">
          <summary>{en ? "Why some dogs are near wolves" : "Perché alcuni cani stanno vicino ai lupi"}</summary>
          <p>{en
            ? "Wolves form a group of their own. The nearest dogs are some Asian and Arctic breeds. Breeds made by crossing dogs with wolves in the last century, such as the Czechoslovakian Wolfdog, sit beside the German Shepherds: about a quarter of their DNA is wolf."
            : "I lupi formano un gruppo a parte. I cani più vicini sono alcune razze asiatiche e artiche. Le razze nate nell'ultimo secolo incrociando cani e lupi, come il Cane lupo cecoslovacco, stanno accanto ai Pastori tedeschi: circa un quarto del loro DNA è di lupo."}</p>
        </details>
        <details className="fold">
          <summary>{en ? "How faithful the map is" : "Quanto è fedele la mappa"}</summary>
          <p>{en
            ? "We compared the map with the real DNA distances (1 would be perfect). Between near dogs it scores 0.97, at middle distance 0.91, between far ones 0.86. Far away it is less reliable for some groups: Africa and the Middle East 0.55, Asia and the Arctic 0.56, Village dogs 0.68, Scandinavian spitz 0.70, German Shepherd and allies 0.71, Wolves and wild relatives 0.72."
            : "Abbiamo confrontato la mappa con le distanze vere nel DNA (1 sarebbe perfetto). Fra cani vicini vale 0,97, a media distanza 0,91, fra lontani 0,86. Da lontano è meno affidabile per alcuni gruppi: Africa e Medio Oriente 0,55, Asia e Artico 0,56, Cani di villaggio 0,68, Spitz scandinavi 0,70, Pastore tedesco e affini 0,71, Lupi e parenti selvatici 0,72."}</p>
          <p>{en
            ? "When a dog finds no faithful place in three dimensions, its card says so. The list of relatives and the comparison use the DNA distances, not the map."
            : "Quando un cane non trova un posto fedele in tre dimensioni, la sua scheda lo dice. L'elenco dei parenti e il confronto usano le distanze nel DNA, non la mappa."}</p>
        </details>
        <details className="fold">
          <summary>{en ? "A few words explained" : "Qualche parola spiegata"}</summary>
          <p><b>{en ? "Earliest evidence:" : "Testimonianza più antica:"}</b> {en ? "the oldest bones, picture or text we use for that type of dog. It may come from another country: it does not say when the breed began." : "le ossa, la figura o il testo più antico che usiamo per quel tipo di cane. Può venire da un altro paese: non dice quando è nata la razza."}</p>
          <p><b>{en ? "Modern breed:" : "Razza moderna:"}</b> {en ? "the year of a club, a standard or a registry. It is not the birth of the dogs." : "l'anno di un club, di uno standard o di un registro. Non è la nascita di quei cani."}</p>
          <p><b>{en ? "Declared function:" : "Funzione dichiarata:"}</b> {en ? "what a registry or a source we could not check says a breed is for. It does not prove the work." : "ciò che un registro, o una fonte che non abbiamo potuto controllare, dice della razza. Non prova che facesse quel lavoro."}</p>
          <p><b>{en ? "Probable:" : "Probabile:"}</b> {en ? "an old author describes dogs of that type, without naming today's breed." : "un autore antico descrive cani di quel tipo, senza nominare la razza di oggi."}</p>
          <p><b>F1, F2:</b> {en ? "first and second generation of a cross." : "prima e seconda generazione di un incrocio."}</p>
        </details>
        <details className="fold">
          <summary>{en ? "Credits" : "Crediti"}</summary>
          <p>{en ? "A project by Enrico Strona," : "Un progetto di Enrico Strona,"} <a href="https://www.iltartufaiogentile.it/home/" target="_blank" rel="noreferrer">Il Tartufaio Gentile</a>. {en ? "Corrections and sources are welcome:" : "Correzioni e fonti sono benvenute:"} <a href="https://github.com/EnricoStrona/canidspace" target="_blank" rel="noreferrer">GitHub</a>.</p>
          <p>{en ? `${PHOTOS} photos from Wikimedia Commons: author and licence are under each one.` : `${PHOTOS} foto da Wikimedia Commons: autore e licenza sono sotto ciascuna.`}</p>
          <p>{en ? "Genetic data from these studies:" : "Dati genetici da questi studi:"}</p>
          <ul className="source-list">{GENETIC_SOURCES.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer"><strong>{s.label}</strong></a></li>)}</ul>
        </details>
        <details className="fold">
          <summary>{en ? "History and research sources" : "Fonti storiche e di ricerca"} <em>{literature.length}</em></summary>
          <Sources ids={literature.map((f) => f.id)} lang={lang} />
        </details>
      </section>
    </div>
  );
}
