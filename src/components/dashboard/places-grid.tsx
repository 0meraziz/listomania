"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { MapPin, ExternalLink, MoreHorizontal, Tag } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ViewMode } from "@/components/dashboard/header";

// Dynamic import for MapView to avoid SSR issues
const MapView = dynamic(
  () => import("@/components/dashboard/map-view").then((mod) => mod.MapView),
  { ssr: false, loading: () => <div className="h-[600px] bg-slate-100 rounded-lg animate-pulse" /> }
);

export interface PlaceData {
  id: string;
  title: string;
  note: string | null;
  googleMapsUrl: string;
  lat?: number | null;
  lng?: number | null;
  folder?: { id: string; name: string } | string;
  tags: Array<{ id: string; name: string; emoji: string | null; color: string }>;
}

// Default mock data for demo
const defaultMockPlaces: PlaceData[] = [
  {
    id: "1",
    title: "SMOKESTAK",
    note: "beef brisket / bbq",
    googleMapsUrl: "https://maps.google.com",
    lat: 51.5246,
    lng: -0.0755,
    tags: [
      { id: "t1", name: "Restaurant", emoji: "🍖", color: "#ef4444" },
      { id: "t2", name: "BBQ", emoji: "🔥", color: "#f97316" },
    ],
    folder: "London",
  },
  {
    id: "2",
    title: "The Toucan",
    note: "Guinness",
    googleMapsUrl: "https://maps.google.com",
    lat: 51.5133,
    lng: -0.1310,
    tags: [{ id: "t3", name: "Bar", emoji: "🍺", color: "#eab308" }],
    folder: "London",
  },
  {
    id: "3",
    title: "Hard Wax",
    note: "Best techno records",
    googleMapsUrl: "https://maps.google.com",
    lat: 52.4934,
    lng: 13.4234,
    tags: [{ id: "t4", name: "Record Store", emoji: "🎵", color: "#8b5cf6" }],
    folder: "Berlin",
  },
  {
    id: "4",
    title: "Whitney Museum",
    note: null,
    googleMapsUrl: "https://maps.google.com",
    lat: 40.7396,
    lng: -74.0089,
    tags: [{ id: "t5", name: "Museum", emoji: "🏛️", color: "#3b82f6" }],
    folder: "New York",
  },
  {
    id: "5",
    title: "Bánh Mì Saigon",
    note: null,
    googleMapsUrl: "https://maps.google.com",
    lat: 40.7157,
    lng: -73.9972,
    tags: [{ id: "t6", name: "Restaurant", emoji: "🍜", color: "#ef4444" }],
    folder: "New York",
  },
  {
    id: "6",
    title: "WORKSHOP Records",
    note: null,
    googleMapsUrl: "https://maps.google.com",
    lat: 35.0116,
    lng: 135.7681,
    tags: [{ id: "t4", name: "Record Store", emoji: "🎵", color: "#8b5cf6" }],
    folder: "Tokyo",
  },
];

interface PlaceCardProps {
  place: PlaceData;
  onClick?: () => void;
}

function getFolderName(folder: PlaceData["folder"]): string {
  if (!folder) return "";
  if (typeof folder === "string") return folder;
  return folder.name;
}

function PlaceCard({ place, onClick }: PlaceCardProps) {
  return (
    <Card
      className="group cursor-pointer transition-all hover:shadow-md hover:border-slate-300"
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100">
              <MapPin className="h-5 w-5 text-slate-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-slate-900 truncate">
                {place.title}
              </h3>
              {place.note && (
                <p className="mt-0.5 text-sm text-slate-500 truncate">
                  {place.note}
                </p>
              )}
              <p className="mt-1 text-xs text-slate-400">{getFolderName(place.folder)}</p>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  window.open(place.googleMapsUrl, "_blank");
                }}
              >
                <ExternalLink className="mr-2 h-4 w-4" />
                Open in Google Maps
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                <Tag className="mr-2 h-4 w-4" />
                Edit Tags
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={(e) => e.stopPropagation()}
                className="text-red-600"
              >
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Tags */}
        {place.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {place.tags.map((tag) => (
              <Badge
                key={tag.id}
                variant="secondary"
                className="text-xs font-normal"
                style={{ backgroundColor: `${tag.color}20`, color: tag.color }}
              >
                {tag.emoji} {tag.name}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export interface PlacesGridProps {
  viewMode?: ViewMode;
  searchQuery?: string;
  places?: PlaceData[];
}

export function PlacesGrid({ viewMode = "grid", searchQuery, places }: PlacesGridProps) {
  const [selectedPlace, setSelectedPlace] = useState<string | null>(null);

  // Use provided places - only use mock data if places prop is not provided at all
  const placesToRender = places !== undefined ? places : defaultMockPlaces;

  // Filter places based on search query
  const filteredPlaces = placesToRender.filter((place: PlaceData) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    const folderName = getFolderName(place.folder);
    return (
      place.title.toLowerCase().includes(query) ||
      place.note?.toLowerCase().includes(query) ||
      folderName.toLowerCase().includes(query) ||
      place.tags.some((tag) => tag.name.toLowerCase().includes(query))
    );
  });

  if (viewMode === "grid") {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredPlaces.map((place: PlaceData) => (
          <PlaceCard
            key={place.id}
            place={place}
            onClick={() => setSelectedPlace(place.id)}
          />
        ))}
        {filteredPlaces.length === 0 && (
          <div className="col-span-full text-center py-12">
            <MapPin className="h-12 w-12 text-slate-300 mx-auto" />
            <p className="mt-4 text-slate-500">No places found</p>
          </div>
        )}
      </div>
    );
  }

  // Table view
  if (viewMode === "table") {
    return (
      <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                Name
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                Note
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                Folder
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">
                Tags
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-slate-600"></th>
            </tr>
          </thead>
          <tbody>
            {filteredPlaces.map((place: PlaceData) => (
              <tr
                key={place.id}
                className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                onClick={() => setSelectedPlace(place.id)}
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    <span className="font-medium text-slate-900">
                      {place.title}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-slate-500">
                  {place.note || "—"}
                </td>
                <td className="px-4 py-3 text-sm text-slate-500">
                  {getFolderName(place.folder)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {place.tags.map((tag) => (
                      <Badge
                        key={tag.id}
                        variant="secondary"
                        className="text-xs font-normal"
                        style={{
                          backgroundColor: `${tag.color}20`,
                          color: tag.color,
                        }}
                      >
                        {tag.emoji} {tag.name}
                      </Badge>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      window.open(place.googleMapsUrl, "_blank");
                    }}
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
            {filteredPlaces.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center py-12 text-slate-500">
                  No places found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    );
  }

  // Map view
  if (viewMode === "map") {
    // Convert PlaceData to MapView format
    const mapPlaces = filteredPlaces.map((p: PlaceData) => ({
      id: p.id,
      title: p.title,
      note: p.note,
      googleMapsUrl: p.googleMapsUrl,
      lat: p.lat ?? null,
      lng: p.lng ?? null,
      folder: typeof p.folder === "string" ? { id: "", name: p.folder } : p.folder || { id: "", name: "" },
      tags: p.tags,
    }));

    return <MapView places={mapPlaces} />;
  }

  return null;
}
