
import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

export function ResourceLoadingState() {
  return (
    <div className="space-y-4">
      <Skeleton className="w-full h-8" />
      <Skeleton className="w-3/4 h-4" />
      <Skeleton className="w-full h-32" />
      <Skeleton className="w-5/6 h-4" />
      <Skeleton className="w-full h-24" />
    </div>
  );
}
