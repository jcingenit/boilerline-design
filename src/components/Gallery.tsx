import React from "react";

/** Image grid; each image opens full size in a new tab. */
export function Gallery({ images, title }: { images: string[]; title: string }) {
  return (
    <div className="gallery">
      {images.map((src, i) => (
        <a key={src} href={src} target="_blank" rel="noopener noreferrer" aria-label={`View ${title} image ${i + 1} full size`}>
          <img src={src} alt={`${title}, image ${i + 1}`} loading="lazy" />
        </a>
      ))}
    </div>
  );
}
