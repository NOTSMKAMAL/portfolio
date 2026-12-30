import Image from "next/image";
import { imageWidths } from "./imageWidths.mjs";

const images = {
  "soccer-match-list": [1096, 689, "Upcoming soccer fixtures"],
  "soccer-prediction": [1096, 612, "Aston Villa vs Liverpool prediction"],
  "rxstock-inventory": [2200, 1300, "RxStock pharmacy inventory"],
  "fridgy-home": [480, 964, "Fridgy home screen"],
  "fridgy-section": [480, 964, "Drinks in Fridgy"],
  "fridgy-grocery": [720, 1443, "Fridgy grocery list"],
  "feature-selection-output": [2200, 1568, "Feature selection terminal output"],
} as const;

export function Screenshot({ name }: { name: keyof typeof images }) {
  const [width, height, alt] = images[name];
  const path = (size: number) => `/projects/${name}-${size}.webp`;
  const phone = name.startsWith("fridgy");
  const sizes = imageWidths(width);
  const slot = phone
    ? "(min-width: 1200px) 14vw, (min-width: 768px) 214px, 31vw"
    : name.startsWith("soccer")
      ? "(min-width: 1200px) 40vw, (min-width: 768px) 360px, 100vw"
      : "(min-width: 1200px) max(800px, 40vw), (min-width: 768px) 720px, 100vw";
  return <a className="screenshot" href={path(width)} aria-label={`Open full image: ${alt}`}>
    <picture>
      <source type="image/webp" srcSet={sizes.map(w => `${path(w)} ${w}w`).join(", ")}
        sizes={slot} />
      <Image src={path(width)} alt={alt} width={width} height={height} loading="lazy" />
    </picture>
  </a>;
}
