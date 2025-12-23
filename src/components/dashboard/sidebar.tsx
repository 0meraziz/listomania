"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  MapPin,
  FolderOpen,
  ChevronRight,
  ChevronDown,
  Plus,
  Settings,
  Upload,
  Home,
  Tag,
  Loader2,
  MoreHorizontal,
  Trash2,
  Edit,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useFolders } from "@/lib/api";

interface FolderItemProps {
  folder: {
    id: string;
    name: string;
    placeCount: number;
    children?: { id: string; name: string; placeCount: number }[];
  };
  level?: number;
  onDelete: (folderId: string, deleteContents: boolean) => void;
}

function FolderItem({ folder, level = 0, onDelete }: FolderItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const pathname = usePathname();
  const isActive = pathname === `/dashboard/folders/${folder.id}`;
  const hasChildren = folder.children && folder.children.length > 0;

  return (
    <div>
      <div
        className={cn(
          "group flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
          isActive
            ? "bg-slate-200 text-slate-900"
            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
          level > 0 && "ml-4"
        )}
      >
        {hasChildren ? (
          <button
            onClick={(e) => {
              e.preventDefault();
              setIsExpanded(!isExpanded);
            }}
            className="p-0.5 hover:bg-slate-200 rounded"
          >
            {isExpanded ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            )}
          </button>
        ) : (
          <span className="w-4" />
        )}
        <Link href={`/dashboard/folders/${folder.id}`} className="flex flex-1 items-center gap-2 min-w-0">
          <FolderOpen className="h-4 w-4 flex-shrink-0" />
          <span className="flex-1 truncate">{folder.name}</span>
        </Link>
        <span className="text-xs text-slate-400 mr-1">{folder.placeCount}</span>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-slate-200 rounded transition-opacity">
              <MoreHorizontal className="h-3.5 w-3.5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem className="text-red-600" onClick={() => setShowDeleteDialog(true)}>
              <Trash2 className="mr-2 h-4 w-4" />
              Delete folder
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete &quot;{folder.name}&quot;?</AlertDialogTitle>
            <AlertDialogDescription>
              {folder.placeCount > 0 ? (
                <>This will permanently delete this folder and its {folder.placeCount} places. This action cannot be undone.</>
              ) : (
                <>This will permanently delete this empty folder. This action cannot be undone.</>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={() => onDelete(folder.id, true)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {hasChildren && isExpanded && (
        <div className="mt-1">
          {folder.children!.map((child) => (
            <FolderItem key={child.id} folder={child} level={level + 1} onDelete={onDelete} />
          ))}
        </div>
      )}
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { folders, loading, refetch } = useFolders();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const handleDeleteFolder = async (folderId: string, deleteContents: boolean) => {
    try {
      const response = await fetch(`/api/folders/${folderId}?deleteContents=${deleteContents}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete folder");
      }

      // Refresh the folders list
      refetch();
      
      // If we're on the deleted folder's page, navigate to dashboard
      if (pathname === `/dashboard/folders/${folderId}`) {
        router.push("/dashboard");
      }
    } catch (error) {
      console.error("Error deleting folder:", error);
    }
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;

    try {
      setIsCreating(true);
      const response = await fetch("/api/folders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newFolderName.trim() }),
      });

      if (!response.ok) {
        throw new Error("Failed to create folder");
      }

      const { folder } = await response.json();
      
      // Refresh the folders list and close dialog
      refetch();
      setShowCreateDialog(false);
      setNewFolderName("");
      
      // Navigate to the new folder
      router.push(`/dashboard/folders/${folder.id}`);
    } catch (error) {
      console.error("Error creating folder:", error);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <TooltipProvider>
      <div className="flex h-full w-64 flex-col border-r border-slate-200 bg-white">
        {/* Logo */}
        <div className="flex h-16 items-center gap-2 border-b border-slate-200 px-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900">
            <MapPin className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold text-slate-900">Listomania</span>
        </div>

        {/* Navigation */}
        <div className="flex flex-col gap-1 p-4">
          <Link href="/dashboard">
            <div
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                pathname === "/dashboard"
                  ? "bg-slate-100 text-slate-900"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <Home className="h-4 w-4" />
              <span>All Places</span>
            </div>
          </Link>
          <Link href="/dashboard/tags">
            <div
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                pathname === "/dashboard/tags"
                  ? "bg-slate-100 text-slate-900"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <Tag className="h-4 w-4" />
              <span>Tags</span>
            </div>
          </Link>
        </div>

        {/* Folders Header */}
        <div className="flex items-center justify-between px-4 py-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Folders
          </span>
          <div className="flex gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href="/dashboard/import">
                  <Button variant="ghost" size="icon" className="h-6 w-6">
                    <Upload className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent>Import CSV</TooltipContent>
            </Tooltip>
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-6 w-6">
                      <Plus className="h-3.5 w-3.5" />
                    </Button>
                  </DialogTrigger>
                </TooltipTrigger>
                <TooltipContent>New Folder</TooltipContent>
              </Tooltip>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Create new folder</DialogTitle>
                  <DialogDescription>
                    Create a folder to organize your places.
                  </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                  <Label htmlFor="folder-name">Folder name</Label>
                  <Input
                    id="folder-name"
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    placeholder="e.g., Tokyo, Restaurants"
                    className="mt-2"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleCreateFolder();
                    }}
                  />
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateFolder} disabled={isCreating || !newFolderName.trim()}>
                    {isCreating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      "Create folder"
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Folder List */}
        <ScrollArea className="flex-1 px-2">
          <div className="space-y-1 pb-4">
            {loading ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
              </div>
            ) : folders.length === 0 ? (
              <div className="px-3 py-4 text-center text-sm text-slate-400">
                No folders yet. Import a CSV to get started.
              </div>
            ) : (
              folders.map((folder) => (
                <FolderItem key={folder.id} folder={folder} onDelete={handleDeleteFolder} />
              ))
            )}
          </div>
        </ScrollArea>

        {/* Settings */}
        <div className="border-t border-slate-200 p-4">
          <Link href="/dashboard/settings">
            <div
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                pathname === "/dashboard/settings"
                  ? "bg-slate-100 text-slate-900"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <Settings className="h-4 w-4" />
              <span>Settings</span>
            </div>
          </Link>
        </div>
      </div>
    </TooltipProvider>
  );
}
