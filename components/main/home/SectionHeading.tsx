"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";

interface SectionHeadingProps {
  title: string;
  isVisible: boolean;
  viewAllHref?: string;
}

export function SectionHeading({
  title,
  isVisible,
  viewAllHref,
}: SectionHeadingProps) {
  return (
    <div className="relative mb-6">
      <div className="flex items-center justify-center gap-3">
        <span className="h-px flex-1 bg-foreground/25" />
        <h2
          className={`shrink-0 bg-background px-2 text-center text-lg font-bold uppercase tracking-[0.12em] text-foreground sm:px-4 sm:text-xl ${
            isVisible ? "reveal-visible" : "reveal-base"
          }`}
        >
          {title}
        </h2>
        <span className="h-px flex-1 bg-foreground/25" />
      </div>
      {viewAllHref && (
        <Link
          href={viewAllHref}
          className="absolute right-0 top-1/2 flex -translate-y-1/2 items-center gap-1 bg-background pl-2 text-[11px] font-semibold text-accent transition-colors hover:text-accent/80 sm:text-sm"
        >
          View All <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}
