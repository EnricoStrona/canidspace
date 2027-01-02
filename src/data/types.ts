export type TaxonCategory =
  | "selvatico"
  | "paleogenomico"
  | "villaggio"
  | "razza-moderna"
  | "ibrido-recente";

export type DatasetScope = "plink-170" | "storico-205" | "master-399";

export type CoordinateState =
  | "calcolate-da-plink-parker-2017"
  | "calcolate-proiezione-spatola-2022"
  | "proiettate-da-clade-o-letteratura"
  | "paleogenomico-riferimento"
  | "calcolate-dna"
  | "indicativa";

export type ScientificCoordKind = "calculated" | "interpolated" | "none";

export type ScientificCoordinates = {
  kind: ScientificCoordKind;
  space_version: string | null;
  xyz: [number, number, number] | null;
  method: string;
  references: string[];
  uncertainty_note: string | null;
};

export type GraphicalTransformKind =
  | "identity-scientific"
  | "clade-or-bridge-layout"
  | "historical-schematic";

export type GraphicalCoordinates = {
  xyz: [number, number, number];
  transform_kind: GraphicalTransformKind;
  transform_note: string;
  reversible: boolean;
  alters_distances: boolean;
  /** Solo per le voci senza una posizione misurata nella mappa: da data-2.0/posizioni.json. */
  posto?: "misurata" | "studio" | "ipotizzata" | "grafica";
  motivo?: { it: string; en: string };
};

export type ContinuityCertainty =
  | "non-applicabile-selvatico"
  | "campione-antico"
  | "alta"
  | "moderata"
  | "bassa"
  | "molto-bassa"
  | "recente-documentata"
  | "da-verificare-storicamente"
  | string;

export type AnchorStatus = "present" | "N/A" | "ND";

export type PredecessorCertainty =
  | "certo"
  | "documentato-storicamente"
  | "apparente-probabile"
  | "tradizione-non-provata"
  | "non-determinabile";

export type HistoricalTestimony = {
  tipo: string;
  opera: string;
  autore: string;
  data_approx: string;
  luogo: string;
  nota_critica: string;
};

export type PredecessorEntry = {
  id: string;
  nome: string;
  nome_en: string;
  epoca_prima_attestazione_ce: number;
  etichetta_prima_attestazione: string;
  area_geografica: string;
  funzione_originaria: string;
  grado_certezza_tipico: PredecessorCertainty;
  testimonianze_artistiche_letterarie: HistoricalTestimony[];
  nota_epistemologica: string;
  fonti: string[];
  taxa_derivati: string[];
  /** Solo coordinate grafiche per il livello storico dedicato (MAI coordinate genetiche). */
  graphical_coords: GraphicalCoordinates;
};

export type PredecessorLink = {
  predecessor_id: string;
  certainty: PredecessorCertainty;
  basis: string;
};

export type PastLink = { id: string; tipo: "caso-particolare" | "precedente-possibile" };

export type GhostEntity = {
  id: string;
  nome: string;
  nome_en: string;
  nome_breve: string;
  nome_breve_en: string;
  /** Anni delle testimonianze, non dell'origine. */
  periodo: { da: number; a: number; /** L'inizio come lo dà la fonte, da mostrare al posto dell'anno. */ quando?: { it: string; en: string }; inizio_incerto: boolean; margine_inizio: { da: number; a: number; tipo: string } };
  /** Popolazione, oppure una sola testimonianza antica. */
  tipo: "popolazione" | "testimonianza-antica";
  collegata_a?: PastLink;
  /** Id dei vecchi "tipi antichi" riuniti in questa voce. */
  unisce?: string[];
  certezza_unione?: "certa" | "probabile";
  epoca_etichetta: string;
  anno_ce_approx: number;
  area_geografica: string;
  funzione_originaria: string;
  grado_certezza: PredecessorCertainty;
  nota_epistemologica: string;
  /** Le entità fantasma NON hanno mai coordinate genetiche (Flusso 2 §5). */
  scientific_coords: null;
  graphical_coords: GraphicalCoordinates;
  relazioni_derivate: Array<{
    target_taxon_id: string;
    nature: RelationNature;
    certainty: PredecessorCertainty;
  }>;
  fonti: string[];
};

export type SourceEntry = {
  id: string;
  categoria: string;
  stato_locale: string;
  titolo: string;
  autori: string;
  anno: number | string | null;
  sede: string;
  doi: string | null;
  url_doi: string | null;
  url_diretto: string | null;
  dati_chiave: string[];
  /** Testo di un assistente AI: non è una fonte, non si mostra. */
  sintesi?: boolean;
};

export type EpochEntry = {
  id: string;
  label: string;
  da_anno_ce: number;
  a_anno_ce: number;
};

export type MilestoneLevel =
  | "divergenza-genetica"
  | "attestazione-archeologica"
  | "attestazione-storica"
  | "standard-moderno";

export type MilestoneEntry = {
  id: string;
  epoca: string;
  anno_ce: number;
  etichetta_data: string;
  livello_temporale: MilestoneLevel;
  titolo: string;
  titolo_en: string;
  taxa_correlati: string[];
  sintesi: string;
  sintesi_en: string;
  fonti: string[];
};

export type ParkerCladeEntry = {
  id: string;
  nome: string;
  macro_area: string;
  nota_filogenetica: string;
  color: string;
};

export type DutrowLineageEntry = {
  id: string;
  nome: string;
  tratti_funzionali: string;
  color: string;
};

export type AncestralPopulationEntry = {
  id: string;
  nome: string;
  tipo: string;
  epoca_attiva: string;
  ampiezza_indice: number;
  fenotipi_tollerati_in_origine: string;
  meccanismo_restrizione: string;
  taxa_associati: string[];
  fonti: string[];
  color: string;
  cx: number;
  cy: number;
  cz: number;
};

export type LineageAnchor = {
  anno_ce_approx: number;
  /** La data come la dà la fonte. Senza, si mostra l'anno. */
  quando?: { it: string; en: string };
  etichetta: string;
  nota: string | null;
};

export type TypeHistoryAnchor = {
  anno_ce_approx: number;
  quando?: { it: string; en: string };
  /** Dove è stata trovata la testimonianza: spesso non è il paese della razza. */
  dove?: { it: string; en: string };
  etichetta: string;
  continuita_genetica_provata: boolean;
  nota: string | null;
};

export type StandardAnchor = {
  anno_ce: number;
  /** Quando l'anno è solo indicativo: `anno_ce` serve allora solo per il posto sulla linea del tempo. */
  quando?: { it: string; en: string };
  etichetta: string;
  ente_o_evento: string;
};

export type PlinkNeighbor = {
  fid: string;
  nome: string;
  affinita_genetica_coseno: number;
  hudson_fst: number;
  distanza_nei: number;
};

export type InternalDispersion = {
  n_individui: number;
  sd_xyz: [number, number, number];
  raggio_medio_3d: number;
  raggio_max_3d: number;
};

export type PlinkMetrics = {
  fid_primario: string;
  n_campioni: number | null;
  rappresentativita_campione: string | null;
  sorgente_spazio: string;
  ho_osservata: number;
  he_attesa_unbiased: number;
  fis_stimato: number;
  distanza_media_da_lupi_fst: number | null;
  distanza_da_sciacallo_fst: number | null;
  dispersione_interna: InternalDispersion | null;
  vicini_genetici_top5: PlinkNeighbor[];
  distanti_genetici_top5: PlinkNeighbor[];
};

export type TaxonTexts = {
  formed: string;
  about: string;
  note: string;
  ageKnown: string;
  ageGuess: string;
  divNote: string;
  startNote: string | null;
  modernNote: string | null;
};

export type SourceLink = { label: string; url: string };

export type TaxonPhoto = {
  luogo?: string;
  luogo_en?: string;
  file: string;
  author: string;
  license: string;
  licenseUrl?: string;
  page: string;
  width: number;
  height: number;
  /** Che cosa si vede: fossile, animale imbalsamato, illustrazione. */
  didascalia?: Record<"it" | "en", string>;
  /** La licenza chiede di dirlo. */
  ritagliata?: boolean;
};

export type Taxon = {
  /** Dati portati da CanidSpace 1.16. */
  gruppo: string;
  origin_en: string;
  vicini: readonly { id: string; distance: number }[];
  /** Immagini, nomi e leggende antiche: non provano una discendenza. */
  tradizioni?: { cosa: Record<"it" | "en", string>; quando: Record<"it" | "en", string>; esito: "dna" | "aperto" | "nome"; testo: Record<"it" | "en", string>; fonti: string[] }[];
  storia?: {
    eventi: { anno: number; periodo: string; testo: string; libro: boolean }[];
    trasformazioni: { da: { it: string; en: string }; a: { it: string; en: string }; periodo: string; causa: string }[];
    fondatori: { n: number; anno: number; testo: string } | null;
    mantello: { periodo: string; nero: number }[] | null;
  };
  animali: number;
  posizione_incerta: boolean;
  posizione_motivo?: "pochi-animali" | "posto-non-fedele" | "senza-dna" | null;
  /** Nomi comuni usati solo dalla ricerca. */
  altri_nomi?: string;
  foto: TaxonPhoto | null;
  testi: { it: TaxonTexts; en: TaxonTexts | null };
  fonte_testo: SourceLink;
  fonte_eta: SourceLink | null;
  id: string;
  nome: string;
  nome_en: string;
  presente_in_v1_16: boolean;
  livello_storico: "completo-3-ancore" | "base-dog10k-da-arricchire" | "paleogenomico";
  coordinate_stato: CoordinateState;
  /** Livello A/B (scientifico): mai sovrascritto da layout grafici o anti-collisione. */
  scientific_coords: ScientificCoordinates;
  /** Livello C (grafico): coordinate visualizzate nel 3D, tracciabili e reversibili. */
  graphical_coords: GraphicalCoordinates;
  provenienza_genomica: string[];
  categoria: TaxonCategory;
  status_cinofilo: string;
  certezza_continuita: ContinuityCertainty;
  /** Alias rapido delle coordinate grafiche 3D (mantenuto per il renderer WebGL). */
  x: number;
  y: number;
  z: number;
  /** Coordinate PCA globale (177 pop. inclusi lupi/sciacallo), se disponibili. */
  xg: number | null;
  yg: number | null;
  zg: number | null;
  /** 0 = collo di bottiglia estremo, 1 = eterozigosi / ampiezza alta. */
  diversity: number;
  /** Indice di ampiezza fenotipica vs popolazione ancestrale (0..1). */
  ampiezza_fenotipica: number;
  ampiezza_classe: string | null;
  /** Valore F di consanguineità (Talenti 2018 / Vasiliadis 2020), se disponibile. */
  inbreeding_F: number | null;
  plink: PlinkMetrics | null;
  origin: string;
  clade_parker: string;
  lignaggio_dutrow: string;
  popolazione_ancestrale: string | null;
  lignaggio_olocenico: string | null;
  sottoramo: string | null;
  epoca_primaria: string | null;
  anno_principale: number | null;
  /** Stato esplicito delle 4 ancore (Flusso 2 §6): distingue N/A da ND. */
  ancore_stato: {
    lignaggio_genetico: AnchorStatus;
    predecessore: AnchorStatus;
    tipo_storico: AnchorStatus;
    standard_moderno: AnchorStatus;
  };
  collegata_a?: PastLink;
  ancora_1_lignaggio: LineageAnchor | null;
  ancora_predecessore: PredecessorLink | null;
  ancora_2_tipo_storico: TypeHistoryAnchor | null;
  ancora_3_standard_moderno: StandardAnchor | null;
  anno_standard_verificato: boolean;
  note: string;
  note_extra: string | null;
  ponti: string[];
  fonti: string[];
};

export type EdgeKind =
  | "filogenesi"
  | "ponte-aplotipico"
  | "ibridazione-recente"
  | "radice-paleogenomica"
  | "preistorico";

export type EdgeCertainty = "certo" | "ipotetico";

export type PhylogeneticEdge = {
  a: string;
  b: string;
  kind: EdgeKind;
  certainty: EdgeCertainty;
  /** Da dove viene il legame: le nostre misure, uno studio pubblicato, una stima. */
  prova?: "misurato" | "studio" | "stima";
  studio?: { label: string; url: string };
  /** Che cosa dice la prova, in una frase. */
  motivo?: string;
};

export type RelationNature =
  | "genetica"
  | "genealogica-documentata"
  | "storica-probabile"
  | "apparente"
  | "morfologica"
  | "funzionale"
  | "nominale-culturale";

export type RelationRecord = {
  id: string;
  source_id: string;
  source_kind: "taxon" | "predecessor" | "ghost";
  target_id: string;
  target_kind: "taxon" | "predecessor" | "ghost";
  nature: RelationNature;
  certainty: PredecessorCertainty;
  period_label: string | null;
  note: string;
  fonti: string[];
  /** Legame fra canidi preistorici: che cosa indica, e il testo in inglese. */
  preistorico?: { tipo: string; tipo_en: string; testo_en: string };
};

export type FunctionValue = 1 | 0 | "ND";

export type CanineFunctionCategory = {
  id: string;
  label_it: string;
  label_en: string;
  group_it: string;
  group_en: string;
  group_id: string;
  /** Nomi brevi usati nell'interfaccia. */
  short_it: string;
  short_en: string;
  note_it: string;
};

export type FunctionalCell = {
  taxon_id: string;
  function_id: string;
  period: "storico" | "moderno";
  area: string;
  value: FunctionValue;
  /** Perché no, quando `value` è 0. Una funzione "non-riuscita" non è mai stata un suo mestiere. */
  esito?: "cessata" | "vietata" | "non-riuscita";
  evidence_level: "documentato-storicamente" | "standard-moderno" | "probabile" | "attitudine-dichiarata" | "non-determinabile";
  /** Razza da cui è copiata la riga, quando mancano fonti proprie. */
  ripresa_da?: string;
  fonti: string[];
  note: string;
};

export type FunctionalMatrixData = {
  source_status: "flusso3-completo" | "provvisorio-da-predecessori-in-attesa-flusso3";
  disclaimer_it: string;
  disclaimer_en: string;
  categories: CanineFunctionCategory[];
  /** Solo associazioni esplicitamente documentate (valore 1 o 0); l'assenza di cella significa ND, MAI 0! */
  cells: FunctionalCell[];
};

export type InsightCard = {
  id: string;
  label_it: string;
  label_en: string;
  detail_it: string;
  detail_en: string;
};

export type AncientNote = { name: string; when: string; notes: readonly string[]; source: { label: string; url: string } };
export type AncientType = { id: string; breeds: readonly string[]; note: { it: AncientNote; en: AncientNote } };

export type CanisDataset = {
  /** Voci tolte perché fatte con gli stessi animali di altre: il vecchio id porta a quelle. */
  voci_unite?: Record<string, { nome: string; nome_en: string; voci: string[] }>;
  tipi_antichi: AncientType[];
  schema_version: "3.0";
  gruppi: Record<string, { id: string; nome: string; nome_en: string; nota: string; nota_en: string; color: string }>;
  gruppi_order: string[];
  generated_at: string;
  genetic_space_version: string;
  coordinate_source: string;
  counts: {
    totale: number;
    plink_reali: number;
    spatola_proiettati: number;
    calcolati_totali: number;
    interpolati_o_grafici: number;
    storico_completo: number;
    master_viventi: number;
    paleogenomici: number;
    predecessori_condivisi: number;
    entita_fantasma: number;
    relazioni_tipizzate: number;
  };
  epoche: EpochEntry[];
  tappe: MilestoneEntry[];
  cladi_parker: Record<string, ParkerCladeEntry>;
  cladi_parker_order: string[];
  lignaggi_dutrow: Record<string, DutrowLineageEntry>;
  lignaggi_dutrow_order: string[];
  popolazioni_ancestrali: Record<string, AncestralPopulationEntry>;
  popolazioni_ancestrali_order: string[];
  predecessori: Record<string, PredecessorEntry>;
  predecessori_order: string[];
  ghost_entities: GhostEntity[];
  relations: RelationRecord[];
  functional_matrix: FunctionalMatrixData;
  fonti: Record<string, SourceEntry>;
  taxa: Taxon[];
  edges: PhylogeneticEdge[];
  insights: InsightCard[];
};
