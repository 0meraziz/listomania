"use client";

import { useEffect, useState, useCallback } from "react";

// Types
export interface Tag {
  id: string;
  name: string;
  emoji: string | null;
  color: string;
}

export interface Place {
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
  tags: Tag[];
}

export interface Folder {
  id: string;
  name: string;
  placeCount: number;
  children: { id: string; name: string; placeCount: number }[];
}

// Hook to fetch folders
export function useFolders() {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFolders = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/folders");
      if (!response.ok) throw new Error("Failed to fetch folders");
      const data = await response.json();
      setFolders(data.folders);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch folders");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFolders();
  }, [fetchFolders]);

  return { folders, loading, error, refetch: fetchFolders };
}

// Hook to fetch places
export function usePlaces(options?: { folderId?: string; search?: string; tagIds?: string[] }) {
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPlaces = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (options?.folderId) params.set("folderId", options.folderId);
      if (options?.search) params.set("search", options.search);
      if (options?.tagIds?.length) params.set("tagIds", options.tagIds.join(","));

      const url = `/api/places${params.toString() ? `?${params.toString()}` : ""}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch places");
      const data = await response.json();
      setPlaces(data.places);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch places");
    } finally {
      setLoading(false);
    }
  }, [options?.folderId, options?.search, options?.tagIds]);

  useEffect(() => {
    fetchPlaces();
  }, [fetchPlaces]);

  return { places, loading, error, refetch: fetchPlaces };
}

// Hook to fetch tags
export function useTags() {
  const [tags, setTags] = useState<(Tag & { placeCount: number })[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTags = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/tags");
      if (!response.ok) throw new Error("Failed to fetch tags");
      const data = await response.json();
      setTags(data.tags);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch tags");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTags();
  }, [fetchTags]);

  return { tags, loading, error, refetch: fetchTags };
}

// API functions
export async function createFolder(name: string, parentId?: string) {
  const response = await fetch("/api/folders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, parentId }),
  });
  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || "Failed to create folder");
  }
  return response.json();
}

export async function createTag(name: string, emoji?: string, color?: string) {
  const response = await fetch("/api/tags", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, emoji, color }),
  });
  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || "Failed to create tag");
  }
  return response.json();
}

export async function addTagToPlace(placeId: string, tagId: string) {
  const response = await fetch(`/api/places/${placeId}/tags`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tagId }),
  });
  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || "Failed to add tag");
  }
  return response.json();
}

export async function removeTagFromPlace(placeId: string, tagId: string) {
  const response = await fetch(`/api/places/${placeId}/tags?tagId=${tagId}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || "Failed to remove tag");
  }
  return response.json();
}

export async function deletePlace(placeId: string) {
  const response = await fetch(`/api/places?id=${placeId}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || "Failed to delete place");
  }
  return response.json();
}

export async function aiCategorize(placeIds?: string[], folderId?: string) {
  const response = await fetch("/api/ai/categorize", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ placeIds, folderId }),
  });
  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || "Failed to categorize");
  }
  return response.json();
}

export async function applyAiSuggestions(
  suggestions: Array<{
    placeId: string;
    tags: Array<{ name: string; emoji?: string; color: string }>;
  }>
) {
  const response = await fetch("/api/ai/categorize", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ suggestions }),
  });
  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || "Failed to apply suggestions");
  }
  return response.json();
}
