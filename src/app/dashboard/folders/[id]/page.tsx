"use client";

import { useState, use } from "react";
import { useRouter } from "next/navigation";
import {
  FolderOpen,
  ArrowLeft,
  Sparkles,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PlacesGrid } from "@/components/dashboard/places-grid";
import { Header, ViewMode } from "@/components/dashboard/header";
import { usePlaces, useFolders, useTags, aiCategorize, applyAiSuggestions } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface AiSuggestion {
  placeId: string;
  placeTitle: string;
  suggestedTags: Array<{ name: string; emoji: string; color: string }>;
}

export default function FolderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: folderId } = use(params);
  const router = useRouter();
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [isAiDialogOpen, setIsAiDialogOpen] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<AiSuggestion[]>([]);

  const { places, loading: placesLoading, refetch: refetchPlaces } = usePlaces({ folderId, search: searchQuery });
  const { folders } = useFolders();
  const { tags } = useTags();

  // Find current folder
  const folder = folders
    .flatMap((f) => [f, ...f.children])
    .find((f) => f.id === folderId);

  const handleAiCategorize = async () => {
    setIsAiLoading(true);
    try {
      const result = await aiCategorize(undefined, folderId);
      setAiSuggestions(result.suggestions || []);
      setIsAiDialogOpen(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to categorize");
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleApplySuggestions = async () => {
    setIsAiLoading(true);
    try {
      const formattedSuggestions = aiSuggestions.map((s) => ({
        placeId: s.placeId,
        tags: s.suggestedTags,
      }));
      const result = await applyAiSuggestions(formattedSuggestions);
      toast.success(`Applied ${result.tagsApplied} tags to places`);
      setIsAiDialogOpen(false);
      setAiSuggestions([]);
      refetchPlaces();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to apply tags");
    } finally {
      setIsAiLoading(false);
    }
  };

  if (placesLoading) {
    return (
      <div className="flex h-full flex-col -m-6 -mt-6">
        <Header currentView={viewMode} onViewChange={setViewMode} onSearch={setSearchQuery} />
        <div className="flex-1 overflow-auto p-6">
          <div className="mb-6">
            <Skeleton className="h-8 w-48 mb-2" />
            <Skeleton className="h-4 w-64" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-32 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col -m-6 -mt-6">
      <Header
        currentView={viewMode}
        onViewChange={setViewMode}
        onSearch={setSearchQuery}
      />
      <div className="flex-1 overflow-auto p-6">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push("/dashboard")}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100">
                <FolderOpen className="h-5 w-5 text-slate-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  {folder?.name || "Folder"}
                </h1>
                <p className="text-slate-500">
                  {places.length} places
                </p>
              </div>
            </div>
          </div>
          <Button
            onClick={handleAiCategorize}
            disabled={isAiLoading || places.length === 0}
            className="gap-2 bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-700 hover:to-blue-700"
          >
            {isAiLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            AI Auto-Tag
          </Button>
        </div>

        <PlacesGrid viewMode={viewMode} searchQuery={searchQuery} places={places} />
      </div>

      {/* AI Suggestions Dialog */}
      <Dialog open={isAiDialogOpen} onOpenChange={setIsAiDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-violet-500" />
              AI Tag Suggestions
            </DialogTitle>
          </DialogHeader>

          {aiSuggestions.length > 0 ? (
            <div className="space-y-4 py-4">
              {aiSuggestions.map((suggestion) => (
                <div
                  key={suggestion.placeId}
                  className="flex items-center justify-between rounded-lg border border-slate-200 p-3"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900 truncate">
                      {suggestion.placeTitle}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {suggestion.suggestedTags.map((tag, idx) => (
                        <Badge
                          key={idx}
                          style={{
                            backgroundColor: `${tag.color}20`,
                            color: tag.color,
                          }}
                        >
                          {tag.emoji} {tag.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-slate-500">
              No suggestions available
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsAiDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleApplySuggestions}
              disabled={isAiLoading || aiSuggestions.length === 0}
              className="gap-2"
            >
              {isAiLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : null}
              Apply All Tags
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
