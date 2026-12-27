import { AncientShape } from "@/components/canis/AncientShape";
import { SHAPES, X, Z, type Note } from "@/components/canis/ancient";
import { isMatch } from "@/components/canis/filter";
import { useCanis } from "@/components/canis/store";
import { BREEDS } from "@/data/breeds";
import { DICTIONARIES, type Lang } from "@/lib/i18n";

const WOLVES = BREEDS.map((breed, index) => ({ breed, index })).filter(({ breed }) => breed.clade === "selvatico");
const NOTE: Record<Lang, Note> = { it: DICTIONARIES.it.ancients.ancestor, en: DICTIONARIES.en.ancients.ancestor };

/** Progenitore ipotetico di cane e lupo. In vista c’è solo il nome: le note si aprono con un clic (AncientCard). */
export function Ancestors() {
  const groups = useCanis((state) => state.groups);
  const query = useCanis((state) => state.query);
  // Segue i lupi: se filtri o ricerca li tolgono, sparisce con loro.
  if (!WOLVES.some(({ index }) => isMatch(index, { groups, query }))) return null;
  return <AncientShape id="ancestor" x={X} z={Z} {...SHAPES.ancestor} note={NOTE} />;
}
