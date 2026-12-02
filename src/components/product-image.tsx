"use client";

import { useState } from "react";
import { Icon } from "@iconify/react";

/**
 * Product photo from Odoo (via /api/product-image) or public/products, or an Iconify placeholder when none
 * exists or the photo fails to load (an Odoo product with no photo returns 404).
 * fit="cover" fills the frame (cropping edges); fit="contain" shows the whole product.
 */
export function ProductImage({
  src,
  alt,
  className = "",
  fit = "cover",
}: {
  src: string | null;
  alt: string;
  className?: string;
  fit?: "cover" | "contain";
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return (
      <div className={`flex items-center justify-center bg-brand/15 text-ink ${className}`}>
        <Icon icon="lucide:pill" className="h-1/3 w-1/3" aria-hidden />
      </div>
    );
  }
  const fitClass = fit === "contain" ? "object-contain" : "object-cover";
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailedSrc(src)}
      className={`${fitClass} ${className}`}
    />
  );
}
