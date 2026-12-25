"use client";

import { useState } from "react";
import Image from "next/image";

export function CategoryThumbnail({
  src,
  fallbackSrc,
  alt,
  sizes,
}: {
  src?: string | null;
  fallbackSrc: string;
  alt: string;
  sizes: string;
}) {
  const [failed, setFailed] = useState(false);
  const selectedSrc = failed || !src ? fallbackSrc : src;
  const imageSrc =
    selectedSrc.startsWith("/") ||
    selectedSrc.startsWith("http://") ||
    selectedSrc.startsWith("https://") ||
    selectedSrc.startsWith("data:")
      ? selectedSrc
      : `/${selectedSrc}`;

  return (
    <Image
      src={imageSrc}
      alt={alt}
      fill
      sizes={sizes}
      unoptimized={imageSrc.startsWith("data:")}
      onError={() => setFailed(true)}
      className="object-contain p-1 transition-transform duration-300 group-hover:scale-105"
    />
  );
}
