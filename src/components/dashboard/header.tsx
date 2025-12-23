"use client";

import { useState } from "react";
import { UserButton } from "@clerk/nextjs";
import {
  Search,
  LayoutGrid,
  Table2,
  Map,
  Filter,
  Sparkles,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export type ViewMode = "grid" | "table" | "map";

interface HeaderProps {
  onViewChange?: (view: ViewMode) => void;
  onSearch?: (query: string) => void;
  currentView?: ViewMode;
}

export function Header({
  onViewChange,
  onSearch,
  currentView = "grid",
}: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    onSearch?.(value);
  };

  return (
    <TooltipProvider>
      <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
        {/* Search */}
        <div className="relative w-96">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Search places..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-10 bg-slate-50 border-slate-200 focus:bg-white"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4">
          {/* View Toggle */}
          <Tabs
            value={currentView}
            onValueChange={(v) => onViewChange?.(v as ViewMode)}
          >
            <TabsList className="bg-slate-100">
              <TabsTrigger value="grid" className="gap-1.5">
                <LayoutGrid className="h-4 w-4" />
                <span className="hidden sm:inline">Grid</span>
              </TabsTrigger>
              <TabsTrigger value="table" className="gap-1.5">
                <Table2 className="h-4 w-4" />
                <span className="hidden sm:inline">Table</span>
              </TabsTrigger>
              <TabsTrigger value="map" className="gap-1.5">
                <Map className="h-4 w-4" />
                <span className="hidden sm:inline">Map</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Filter Button */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon" className="border-slate-200">
                <Filter className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Filter by tags</TooltipContent>
          </Tooltip>

          {/* AI Tag Button */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                className="gap-2 border-slate-200 bg-gradient-to-r from-violet-50 to-blue-50 hover:from-violet-100 hover:to-blue-100"
              >
                <Sparkles className="h-4 w-4 text-violet-600" />
                <span className="hidden sm:inline text-violet-700">AI Tag</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Auto-tag places with AI</TooltipContent>
          </Tooltip>

          {/* User Menu */}
          <UserButton
            afterSignOutUrl="/"
            appearance={{
              elements: {
                avatarBox: "h-9 w-9",
              },
            }}
          />
        </div>
      </header>
    </TooltipProvider>
  );
}
