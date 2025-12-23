"use client";

import { useState } from "react";
import {
  MapPin,
  ExternalLink,
  Tag as TagIcon,
  FolderOpen,
  X,
  Pencil,
  Check,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

interface Place {
  id: string;
  title: string;
  note: string | null;
  googleMapsUrl: string;
  placeId: string | null;
  lat: number | null;
  lng: number | null;
  address: string | null;
  category: string | null;
  folder: { id: string; name: string };
  tags: Array<{ id: string; name: string; emoji: string | null; color: string }>;
}

interface PlaceDetailModalProps {
  place: Place | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTagAdd?: (placeId: string, tagId: string) => void;
  onTagRemove?: (placeId: string, tagId: string) => void;
  onNoteUpdate?: (placeId: string, note: string) => void;
  availableTags?: Array<{ id: string; name: string; emoji: string | null; color: string }>;
}

export function PlaceDetailModal({
  place,
  open,
  onOpenChange,
  onTagAdd,
  onTagRemove,
  onNoteUpdate,
  availableTags = [],
}: PlaceDetailModalProps) {
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [noteValue, setNoteValue] = useState(place?.note || "");
  const [showTagSelector, setShowTagSelector] = useState(false);

  if (!place) return null;

  const handleSaveNote = () => {
    onNoteUpdate?.(place.id, noteValue);
    setIsEditingNote(false);
  };

  const unusedTags = availableTags.filter(
    (t) => !place.tags.some((pt) => pt.id === t.id)
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100">
              <MapPin className="h-5 w-5 text-slate-600" />
            </div>
            <span className="truncate">{place.title}</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Folder */}
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <FolderOpen className="h-4 w-4" />
            <span>{place.folder.name}</span>
          </div>

          {/* Note */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-slate-700">Note</label>
              {!isEditingNote && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 gap-1"
                  onClick={() => {
                    setNoteValue(place.note || "");
                    setIsEditingNote(true);
                  }}
                >
                  <Pencil className="h-3 w-3" />
                  Edit
                </Button>
              )}
            </div>
            {isEditingNote ? (
              <div className="flex gap-2">
                <Input
                  value={noteValue}
                  onChange={(e) => setNoteValue(e.target.value)}
                  placeholder="Add a note..."
                  className="flex-1"
                />
                <Button size="sm" onClick={handleSaveNote}>
                  <Check className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setIsEditingNote(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <p className="text-sm text-slate-600">
                {place.note || "No note added"}
              </p>
            )}
          </div>

          <Separator />

          {/* Tags */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-slate-700">Tags</label>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 gap-1"
                onClick={() => setShowTagSelector(!showTagSelector)}
              >
                <TagIcon className="h-3 w-3" />
                {showTagSelector ? "Done" : "Add"}
              </Button>
            </div>

            {/* Current tags */}
            <div className="flex flex-wrap gap-2 mb-3">
              {place.tags.length > 0 ? (
                place.tags.map((tag) => (
                  <Badge
                    key={tag.id}
                    variant="secondary"
                    className="gap-1 pr-1"
                    style={{
                      backgroundColor: `${tag.color}20`,
                      color: tag.color,
                    }}
                  >
                    {tag.emoji} {tag.name}
                    <button
                      onClick={() => onTagRemove?.(place.id, tag.id)}
                      className="ml-1 rounded-full p-0.5 hover:bg-black/10"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))
              ) : (
                <span className="text-sm text-slate-400">No tags</span>
              )}
            </div>

            {/* Tag selector */}
            {showTagSelector && unusedTags.length > 0 && (
              <div className="rounded-lg border border-slate-200 p-3 bg-slate-50">
                <p className="text-xs text-slate-500 mb-2">Add a tag:</p>
                <div className="flex flex-wrap gap-2">
                  {unusedTags.map((tag) => (
                    <Badge
                      key={tag.id}
                      variant="outline"
                      className="cursor-pointer hover:bg-slate-100"
                      onClick={() => {
                        onTagAdd?.(place.id, tag.id);
                      }}
                    >
                      {tag.emoji} {tag.name}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Separator />

          {/* Location details */}
          {(place.address || place.lat) && (
            <div>
              <label className="text-sm font-medium text-slate-700 mb-2 block">
                Location
              </label>
              {place.address && (
                <p className="text-sm text-slate-600">{place.address}</p>
              )}
              {place.lat && place.lng && (
                <p className="text-xs text-slate-400 mt-1">
                  {place.lat.toFixed(6)}, {place.lng.toFixed(6)}
                </p>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Button
              className="flex-1 gap-2"
              onClick={() => window.open(place.googleMapsUrl, "_blank")}
            >
              <ExternalLink className="h-4 w-4" />
              Open in Google Maps
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
