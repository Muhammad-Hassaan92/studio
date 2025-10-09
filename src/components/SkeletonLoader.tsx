"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface SkeletonLoaderProps {
  children: React.ReactNode;
  isLoading: boolean;
  className?: string;
  skeletonClassName?: string;
  showShimmer?: boolean;
}

export function SkeletonLoader({
  children,
  isLoading,
  className,
  skeletonClassName,
  showShimmer = true,
}: SkeletonLoaderProps) {
  if (!isLoading) {
    return <>{children}</>;
  }

  return (
    <div className={cn("relative overflow-hidden rounded-md bg-muted", className, skeletonClassName)}>
      {showShimmer && (
        <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-background/30 to-transparent" />
      )}
    </div>
  );
}
