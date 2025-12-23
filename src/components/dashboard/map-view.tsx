"use client";

import { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { MapPin, ExternalLink, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface Place {
  id: string;
  title: string;
  note: string | null;
  googleMapsUrl: string;
  lat: number | null;
  lng: number | null;
  folder: { id: string; name: string };
  tags: Array<{ id: string; name: string; emoji: string | null; color: string }>;
}

interface MapViewProps {
  places: Place[];
  onPlaceClick?: (place: Place) => void;
}

export function MapView({ places, onPlaceClick }: MapViewProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Filter places that have coordinates
  const placesWithCoords = places.filter(
    (p) => p.lat !== null && p.lng !== null
  ) as (Place & { lat: number; lng: number })[];

  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    // Initialize map with OpenStreetMap tiles
    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: {
        version: 8,
        sources: {
          osm: {
            type: "raster",
            tiles: [
              "https://a.tile.openstreetmap.org/{z}/{x}/{y}.png",
              "https://b.tile.openstreetmap.org/{z}/{x}/{y}.png",
              "https://c.tile.openstreetmap.org/{z}/{x}/{y}.png",
            ],
            tileSize: 256,
            attribution:
              '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          },
        },
        layers: [
          {
            id: "osm",
            type: "raster",
            source: "osm",
            minzoom: 0,
            maxzoom: 19,
          },
        ],
      },
      center: [0, 20],
      zoom: 2,
    });

    // Add navigation controls
    map.current.addControl(new maplibregl.NavigationControl(), "top-right");

    map.current.on("load", () => {
      setIsLoaded(true);
    });

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, []);

  // Add markers when map loads or places change
  useEffect(() => {
    if (!map.current || !isLoaded) return;

    // Clear existing markers
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    if (placesWithCoords.length === 0) return;

    // Add markers for each place
    placesWithCoords.forEach((place) => {
      // Create custom marker element
      const el = document.createElement("div");
      el.className = "place-marker";
      el.innerHTML = `
        <div class="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-white shadow-lg cursor-pointer transition-transform hover:scale-110">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
        </div>
      `;

      el.addEventListener("click", () => {
        setSelectedPlace(place);
        onPlaceClick?.(place);
      });

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([place.lng, place.lat])
        .addTo(map.current!);

      markersRef.current.push(marker);
    });

    // Fit bounds to show all markers
    if (placesWithCoords.length > 0) {
      const bounds = new maplibregl.LngLatBounds();
      placesWithCoords.forEach((place) => {
        bounds.extend([place.lng, place.lat]);
      });
      map.current.fitBounds(bounds, { padding: 50, maxZoom: 15 });
    }
  }, [placesWithCoords, isLoaded, onPlaceClick]);

  return (
    <div className="relative h-[600px] w-full rounded-lg overflow-hidden border border-slate-200">
      <div ref={mapContainer} className="h-full w-full" />

      {/* No coordinates message */}
      {placesWithCoords.length === 0 && places.length > 0 && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-100/80">
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-200">
              <MapPin className="h-8 w-8 text-slate-400" />
            </div>
            <h3 className="mt-4 text-lg font-medium text-slate-600">
              No coordinates available
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Places need coordinates to appear on the map
            </p>
          </div>
        </div>
      )}

      {/* Empty state */}
      {places.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-100/80">
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-200">
              <MapPin className="h-8 w-8 text-slate-400" />
            </div>
            <h3 className="mt-4 text-lg font-medium text-slate-600">
              No places to display
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Import some places to see them on the map
            </p>
          </div>
        </div>
      )}

      {/* Selected place popup */}
      {selectedPlace && (
        <Card className="absolute bottom-4 left-4 right-4 max-w-sm z-10 shadow-xl">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-slate-900 truncate">
                  {selectedPlace.title}
                </h3>
                {selectedPlace.note && (
                  <p className="mt-1 text-sm text-slate-500 line-clamp-2">
                    {selectedPlace.note}
                  </p>
                )}
                <p className="mt-1 text-xs text-slate-400">
                  {selectedPlace.folder.name}
                </p>
                {selectedPlace.tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {selectedPlace.tags.slice(0, 3).map((tag) => (
                      <Badge
                        key={tag.id}
                        variant="secondary"
                        className="text-xs"
                        style={{
                          backgroundColor: `${tag.color}20`,
                          color: tag.color,
                        }}
                      >
                        {tag.emoji} {tag.name}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 ml-2"
                onClick={() => setSelectedPlace(null)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="mt-3 flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 gap-1"
                onClick={() =>
                  window.open(selectedPlace.googleMapsUrl, "_blank")
                }
              >
                <ExternalLink className="h-3 w-3" />
                Open in Google Maps
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Place count badge */}
      <div className="absolute top-4 left-4 z-10">
        <Badge variant="secondary" className="bg-white shadow">
          {placesWithCoords.length} of {places.length} places on map
        </Badge>
      </div>
    </div>
  );
}
