import { useState } from "react";
import "@/components/canis/breed-photo.css";
import { PHOTOS } from "@/data/photos";
import { useT } from "@/lib/i18n";

/** Foto della razza, servita dal sito stesso, con autore, licenza e pagina d'origine. */
export function BreedPhoto({ id, name }: { id: string; name: string }) {
  const t = useT();
  const [failed, setFailed] = useState<string | null>(null);
  const photo = PHOTOS[id];
  if (!photo || failed === id) return <p className="breed-photo-none">{t.photoNone}</p>;
  return (
    <figure className="breed-photo">
      <img
        // Nuovo elemento a ogni razza: non resta a schermo la foto della precedente.
        key={id}
        src={`./photos/${id}.webp`}
        width={photo.width}
        height={photo.height}
        alt={t.photoAlt(name)}
        decoding="async"
        onError={() => setFailed(id)}
      />
      <figcaption>
        {t.photoBy}{" "}
        <a href={photo.page} target="_blank" rel="noreferrer">
          {photo.author}
        </a>
        {", "}
        {photo.licenseUrl ? (
          <a href={photo.licenseUrl} target="_blank" rel="noreferrer">
            {photo.license}
          </a>
        ) : (
          photo.license
        )}
        , {t.photoResized}
      </figcaption>
    </figure>
  );
}
