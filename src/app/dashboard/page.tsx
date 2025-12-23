"use client";

import { useState } from "react";
import { PlacesGrid } from "@/components/dashboard/places-grid";
import { Header, ViewMode } from "@/components/dashboard/header";
import { usePlaces } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardPage() {
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [searchQuery, setSearchQuery] = useState("");

  const { places, loading } = usePlaces({ search: searchQuery });

  return (
    <div className="flex h-full flex-col -m-6 -mt-6">
      <Header
        currentView={viewMode}
        onViewChange={setViewMode}
        onSearch={setSearchQuery}
      />
      <div className="flex-1 overflow-auto p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">All Places</h1>
          <p className="text-slate-500">
            {loading ? "Loading..." : `${places.length} saved places across all folders`}
          </p>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <Skeleton key={i} className="h-32 rounded-xl" />
            ))}
          </div>
        ) : (
          <PlacesGrid viewMode={viewMode} searchQuery={searchQuery} places={places} />
        )}
      </div>
    </div>
  );
}
