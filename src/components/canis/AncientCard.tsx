import { useCanis } from "@/components/canis/store";
import { MARKS } from "@/components/canis/ancient";
import { useLang, useT } from "@/lib/i18n";

/** Le note di un antenato, aperte con un clic sulla sua sagoma o sul nome. */
export function AncientCard() {
  const t = useT();
  const open = useCanis((state) => state.ancient);
  const close = useCanis((state) => state.setAncient);
  const lang = useLang();
  const card = open ? MARKS.get(open)?.note[lang] : undefined;
  if (!card) return null;
  return (
    <aside className="ancient-card" aria-label={card.name}>
      <header>
        <h2>{card.name}</h2>
        <button type="button" className="btn" onClick={() => close(null)}>
          {t.close}
        </button>
      </header>
      <p className="ancient-when">{card.when}</p>
      {card.notes.map((note) => (
        <p key={note}>{note}</p>
      ))}
      <a href={card.source.url} target="_blank" rel="noreferrer">
        {card.source.label}
      </a>
    </aside>
  );
}
