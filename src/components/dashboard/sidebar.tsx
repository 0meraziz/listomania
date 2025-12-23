"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useFolders } from "@/lib/api";

interface FolderItemProps {
  folder: {
    id: string;
    name: string;
    placeCount: number;
    children?: { id: string; name: string; placeCount: number }[];
  };
  level?: number;
}

function FolderItem({ folder, level = 0 }: FolderItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const pathname = usePathname();
  const isActive = pathname === `/dashboard/folders/${folder.id}`;
  const hasChildren = folder.children && folder.children.length > 0;

  return (
    <div>
      <Link href={`/dashboard/folders/${folder.id}`}>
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
          <FolderOpen className="h-4 w-4 flex-shrink-0" />
          <span className="flex-1 truncate">{folder.name}</span>
          <span className="text-xs text-slate-400">{folder.placeCount}</span>
        </div>
      </Link>
      {hasChildren && isExpanded && (
        <div className="mt-1">
          {folder.children!.map((child) => (
            <FolderItem key={child.id} folder={child} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const { folders, loading } = useFolders();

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
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="h-6 w-6">
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>New Folder</TooltipContent>
            </Tooltip>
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
                <FolderItem key={folder.id} folder={folder} />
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
