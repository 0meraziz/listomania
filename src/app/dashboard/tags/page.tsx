"use client";

import { useState } from "react";
import {
  Tag,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

// Predefined color palette
const COLOR_PALETTE = [
  "#ef4444", // red
  "#f97316", // orange
  "#f59e0b", // amber
  "#eab308", // yellow
  "#84cc16", // lime
  "#22c55e", // green
  "#10b981", // emerald
  "#14b8a6", // teal
  "#06b6d4", // cyan
  "#0ea5e9", // sky
  "#3b82f6", // blue
  "#6366f1", // indigo
  "#8b5cf6", // violet
  "#a855f7", // purple
  "#d946ef", // fuchsia
  "#ec4899", // pink
  "#f43f5e", // rose
  "#64748b", // slate
];

// Common emojis for places
const EMOJI_SUGGESTIONS = [
  "🍽️", "🍺", "☕", "🏛️", "🌳", "🛍️", "🎵", "🏨",
  "📍", "🏖️", "🎉", "🎨", "🎭", "🥐", "💪", "🧖",
  "📚", "🛒", "🌄", "⛩️", "🍕", "🍜", "🍣", "🎶",
];

// Mock tags - will be replaced with real data
const mockTags = [
  { id: "1", name: "Restaurant", emoji: "🍽️", color: "#ef4444", placeCount: 45 },
  { id: "2", name: "Bar", emoji: "🍺", color: "#f97316", placeCount: 23 },
  { id: "3", name: "Café", emoji: "☕", color: "#84cc16", placeCount: 18 },
  { id: "4", name: "Museum", emoji: "🏛️", color: "#3b82f6", placeCount: 12 },
  { id: "5", name: "Record Store", emoji: "🎵", color: "#8b5cf6", placeCount: 8 },
];

interface TagFormData {
  name: string;
  emoji: string;
  color: string;
}

export default function TagsPage() {
  const [tags, setTags] = useState(mockTags);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingTag, setEditingTag] = useState<typeof mockTags[0] | null>(null);
  const [formData, setFormData] = useState<TagFormData>({
    name: "",
    emoji: "",
    color: "#6b7280",
  });

  const handleCreate = () => {
    if (!formData.name.trim()) {
      toast.error("Tag name is required");
      return;
    }

    const newTag = {
      id: Date.now().toString(),
      name: formData.name,
      emoji: formData.emoji,
      color: formData.color,
      placeCount: 0,
    };

    setTags([...tags, newTag]);
    setIsCreateDialogOpen(false);
    setFormData({ name: "", emoji: "", color: "#6b7280" });
    toast.success("Tag created successfully");
  };

  const handleUpdate = () => {
    if (!editingTag || !formData.name.trim()) return;

    setTags(
      tags.map((t) =>
        t.id === editingTag.id
          ? { ...t, name: formData.name, emoji: formData.emoji, color: formData.color }
          : t
      )
    );
    setEditingTag(null);
    setFormData({ name: "", emoji: "", color: "#6b7280" });
    toast.success("Tag updated successfully");
  };

  const handleDelete = (id: string) => {
    setTags(tags.filter((t) => t.id !== id));
    toast.success("Tag deleted successfully");
  };

  const openEditDialog = (tag: typeof mockTags[0]) => {
    setEditingTag(tag);
    setFormData({
      name: tag.name,
      emoji: tag.emoji || "",
      color: tag.color,
    });
  };

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tags</h1>
          <p className="text-slate-500">
            Manage your tags to organize places
          </p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          New Tag
        </Button>
      </div>

      {/* Tags Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tags.map((tag) => (
          <Card key={tag.id} className="group">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-xl"
                    style={{ backgroundColor: `${tag.color}20` }}
                  >
                    {tag.emoji || <Tag className="h-5 w-5" style={{ color: tag.color }} />}
                  </div>
                  <div>
                    <h3 className="font-medium text-slate-900">{tag.name}</h3>
                    <p className="text-sm text-slate-500">
                      {tag.placeCount} places
                    </p>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => openEditDialog(tag)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-red-500 hover:text-red-600"
                    onClick={() => handleDelete(tag.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {tags.length === 0 && (
        <div className="text-center py-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
            <Tag className="h-8 w-8 text-slate-400" />
          </div>
          <h3 className="mt-4 text-lg font-medium text-slate-600">No tags yet</h3>
          <p className="mt-2 text-sm text-slate-500">
            Create your first tag to start organizing places
          </p>
          <Button
            className="mt-4"
            onClick={() => setIsCreateDialogOpen(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Tag
          </Button>
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog
        open={isCreateDialogOpen || !!editingTag}
        onOpenChange={(open) => {
          if (!open) {
            setIsCreateDialogOpen(false);
            setEditingTag(null);
            setFormData({ name: "", emoji: "", color: "#6b7280" });
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingTag ? "Edit Tag" : "Create New Tag"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Preview */}
            <div className="flex justify-center">
              <Badge
                className="text-lg px-4 py-2"
                style={{
                  backgroundColor: `${formData.color}20`,
                  color: formData.color,
                }}
              >
                {formData.emoji || "🏷️"} {formData.name || "Tag Name"}
              </Badge>
            </div>

            {/* Name Input */}
            <div>
              <label className="text-sm font-medium text-slate-700 mb-2 block">
                Name
              </label>
              <Input
                placeholder="e.g., Restaurant, Bar, Museum..."
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
            </div>

            {/* Emoji Selector */}
            <div>
              <label className="text-sm font-medium text-slate-700 mb-2 block">
                Emoji (optional)
              </label>
              <div className="flex flex-wrap gap-2">
                {EMOJI_SUGGESTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    className={`h-9 w-9 rounded-lg text-lg hover:bg-slate-100 transition-colors ${
                      formData.emoji === emoji ? "bg-slate-200 ring-2 ring-slate-400" : ""
                    }`}
                    onClick={() => setFormData({ ...formData, emoji })}
                  >
                    {emoji}
                  </button>
                ))}
                {formData.emoji && (
                  <button
                    type="button"
                    className="h-9 px-3 rounded-lg text-sm text-slate-500 hover:bg-slate-100"
                    onClick={() => setFormData({ ...formData, emoji: "" })}
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Color Selector */}
            <div>
              <label className="text-sm font-medium text-slate-700 mb-2 block">
                Color
              </label>
              <div className="flex flex-wrap gap-2">
                {COLOR_PALETTE.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className={`h-8 w-8 rounded-full transition-transform hover:scale-110 ${
                      formData.color === color ? "ring-2 ring-offset-2 ring-slate-400" : ""
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => setFormData({ ...formData, color })}
                  />
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsCreateDialogOpen(false);
                setEditingTag(null);
                setFormData({ name: "", emoji: "", color: "#6b7280" });
              }}
            >
              Cancel
            </Button>
            <Button onClick={editingTag ? handleUpdate : handleCreate}>
              {editingTag ? "Save Changes" : "Create Tag"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
