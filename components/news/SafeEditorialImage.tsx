"use client";

import React, { useState } from "react";

export function SafeEditorialImage({
  src,
  alt,
  className = "max-h-[420px] w-auto rounded object-contain",
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
