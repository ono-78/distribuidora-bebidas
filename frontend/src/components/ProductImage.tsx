import { useState } from 'react';

const FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220" viewBox="0 0 220 220">
      <rect width="220" height="220" rx="20" fill="#1e293b"/>
      <text x="110" y="105" text-anchor="middle" font-size="48">🥤</text>
      <text x="110" y="142" text-anchor="middle" fill="#cbd5e1" font-family="sans-serif" font-size="14">Bebida</text>
    </svg>`,
  );

export function ProductImage({
  src,
  alt,
  className = '',
  style,
}: {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const [imgSrc, setImgSrc] = useState(src || FALLBACK_SVG);

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      style={style}
      onError={() => {
        if (imgSrc !== FALLBACK_SVG) {
          setImgSrc(FALLBACK_SVG);
        }
      }}
    />
  );
}
