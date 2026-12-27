import { AncientShape } from "@/components/canis/AncientShape";
import { isMatch } from "@/components/canis/filter";
import { useCanis } from "@/components/canis/store";
import { ANCIENT_TYPES, descendants, type AncientType, DESCENT_COLOR } from "@/data/ancient-types";
import { ANTIQUITY_SPAN, BREEDS, ageHeight, breedPosition, cloudRadius } from "@/data/breeds";

/**
 * Larghezza di tutti i tipi antichi: la diversità mediana dei cani di villaggio di oggi, che non hanno
 * registri chiusi. È una stima, perché di questi tipi non abbiamo campioni: vedi docs/METHOD.md.
 */
const village = BREEDS.filter(({ clade }) => clade === "villaggio").map(({ diversity }) => diversity).sort((a, b) => a - b);
const WIDTH = cloudRadius(village[village.length >> 1]!) * 0.95;

/** Sopra le razze derivate: la base è la prima descrizione, la cima il limite più antico. */
function shapeOf({ id, youngest, oldest, aside = [0, 0] }: AncientType) {
  const points = descendants(id).map((index) => breedPosition(BREEDS[index]!, 1));
  const mean = (axis: 0 | 2) => points.reduce((sum, point) => sum + point[axis], 0) / points.length;
  const low = ageHeight(youngest) * ANTIQUITY_SPAN;
  const high = ageHeight(oldest) * ANTIQUITY_SPAN;
  return { x: mean(0) + aside[0], z: mean(2) + aside[1], low, widest: low + (high - low) * 0.45, high };
}

const SHAPES = ANCIENT_TYPES.map((type) => ({ type, shape: shapeOf(type) }));

/** I tipi antichi da cui discendono alcune razze. Se filtri o ricerca tolgono le razze, spariscono con loro. */
export function AncientTypes() {
  const groups = useCanis((state) => state.groups);
  const query = useCanis((state) => state.query);
  const diversityScale = useCanis((state) => state.diversityScale);
  return SHAPES.filter(({ type }) => descendants(type.id).some((index) => isMatch(index, { groups, query }))).map(({ type, shape }) => (
    <AncientShape key={type.id} id={type.id} color={DESCENT_COLOR} minor {...shape} radius={WIDTH * diversityScale} note={type.note} />
  ));
}
