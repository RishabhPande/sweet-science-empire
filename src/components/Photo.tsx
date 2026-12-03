import type { IconicImage } from "../lib/details";

// Shared rendering for the v9 Commons photography layer: the photo,
// treated with the house duotone, plus the discreet credit line with
// a link back to the Commons file page. Mirrors the Venues pattern so
// every photograph in the atlas is credited the same way.

export function PhotoCredit({ image, dark }: { image: IconicImage; dark?: boolean }) {
  return (
    <figcaption
      className={`px-3 py-1.5 font-mono text-[10px] leading-relaxed ${
        dark ? "bg-black/60 text-bone/70" : "bg-coal text-faded"
      }`}
    >
      {image.imageCredit}
      {" · "}
      <a
        href={image.imageSource}
        target="_blank"
        rel="noreferrer"
        className="underline decoration-gold/50 underline-offset-2 transition-colors hover:text-gold"
        onClick={(e) => e.stopPropagation()}
      >
        Wikimedia Commons
      </a>
    </figcaption>
  );
}

export function PhotoFigure({
  image,
  heightClass,
  eager = false,
  duotone = true,
}: {
  image: IconicImage;
  heightClass?: string;
  eager?: boolean;
  duotone?: boolean;
}) {
  return (
    <figure className="border-b border-line">
      <div
        className={heightClass ?? "w-full"}
        style={heightClass ? undefined : { aspectRatio: `${image.width} / ${image.height}` }}
      >
        <img
          src={image.image}
          alt={`${image.title}. ${image.caption}`}
          loading={eager ? "eager" : "lazy"}
          width={image.width}
          height={image.height}
          className={`h-full w-full object-cover ${duotone ? "photo-duotone" : ""}`}
        />
      </div>
      <PhotoCredit image={image} />
    </figure>
  );
}

// A quiet photographic backdrop for a section header: the photo sits
// under a heavy night gradient at low opacity, so headlines stay
// readable and the image reads as atmosphere, not wallpaper. The
// parent needs relative positioning and overflow hidden; content
// goes in a sibling with relative positioning.
export function SectionBackdrop({ image }: { image: IconicImage }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <img
        src={image.image}
        alt=""
        loading="lazy"
        width={image.width}
        height={image.height}
        className="photo-duotone h-full w-full object-cover opacity-[0.16]"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-night via-night/75 to-night/35" />
      <div className="absolute inset-0 bg-gradient-to-t from-night/85 via-transparent to-night/50" />
    </div>
  );
}
