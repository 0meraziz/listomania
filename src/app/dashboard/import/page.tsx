"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Upload,
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  FolderOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ParsedFile {
  name: string;
  folderName: string;
  places: Array<{
    title: string;
    note: string | null;
    googleMapsUrl: string;
  }>;
  status: "pending" | "importing" | "success" | "error";
  error?: string;
}

export default function ImportPage() {
  const router = useRouter();
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState<ParsedFile[]>([]);
  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);

  // Parse CSV content
  const parseCSV = (content: string): Array<{ title: string; note: string | null; googleMapsUrl: string }> => {
    const lines = content.split("\n");
    const places: Array<{ title: string; note: string | null; googleMapsUrl: string }> = [];

    // Skip header row and empty row (Google Takeout format)
    for (let i = 2; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      // Parse CSV with potential quoted fields
      const fields: string[] = [];
      let current = "";
      let inQuotes = false;

      for (let j = 0; j < line.length; j++) {
        const char = line[j];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === "," && !inQuotes) {
          fields.push(current.trim());
          current = "";
        } else {
          current += char;
        }
      }
      fields.push(current.trim());

      const [title, note, url] = fields;
      if (title && url) {
        places.push({
          title,
          note: note || null,
          googleMapsUrl: url,
        });
      }
    }

    return places;
  };

  // Handle file drop
  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const items = Array.from(e.dataTransfer.items);
    const newFiles: ParsedFile[] = [];

    for (const item of items) {
      if (item.kind === "file") {
        const file = item.getAsFile();
        if (file && file.name.endsWith(".csv")) {
          const content = await file.text();
          const places = parseCSV(content);
          const folderName = file.name.replace(".csv", "");

          newFiles.push({
            name: file.name,
            folderName,
            places,
            status: "pending",
          });
        }
      }
    }

    setFiles((prev) => [...prev, ...newFiles]);

    if (newFiles.length > 0) {
      toast.success(`${newFiles.length} file(s) ready to import`);
    }
  }, []);

  // Handle file input change
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList) return;

    const newFiles: ParsedFile[] = [];

    for (const file of Array.from(fileList)) {
      if (file.name.endsWith(".csv")) {
        const content = await file.text();
        const places = parseCSV(content);
        const folderName = file.name.replace(".csv", "");

        newFiles.push({
          name: file.name,
          folderName,
          places,
          status: "pending",
        });
      }
    }

    setFiles((prev) => [...prev, ...newFiles]);

    if (newFiles.length > 0) {
      toast.success(`${newFiles.length} file(s) ready to import`);
    }
  };

  // Remove file from list
  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // Import files
  const handleImport = async () => {
    if (files.length === 0) return;

    setIsImporting(true);
    setImportProgress(0);

    const totalFiles = files.length;

    for (let i = 0; i < files.length; i++) {
      // Update status to importing
      setFiles((prev) =>
        prev.map((f, idx) => (idx === i ? { ...f, status: "importing" } : f))
      );

      try {
        const response = await fetch("/api/import", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            folderName: files[i].folderName,
            places: files[i].places,
          }),
        });

        if (!response.ok) {
          throw new Error("Import failed");
        }

        // Update status to success
        setFiles((prev) =>
          prev.map((f, idx) => (idx === i ? { ...f, status: "success" } : f))
        );
      } catch (error) {
        // Update status to error
        setFiles((prev) =>
          prev.map((f, idx) =>
            idx === i
              ? { ...f, status: "error", error: "Failed to import" }
              : f
          )
        );
      }

      setImportProgress(((i + 1) / totalFiles) * 100);
    }

    setIsImporting(false);

    const successCount = files.filter((f) => f.status === "success").length;
    if (successCount > 0) {
      toast.success(`Successfully imported ${successCount} folder(s)!`);
      setTimeout(() => router.push("/dashboard"), 1500);
    }
  };

  const totalPlaces = files.reduce((sum, f) => sum + f.places.length, 0);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Import Places</h1>
        <p className="text-slate-500">
          Upload your Google Takeout CSV files to import your saved places
        </p>
      </div>

      {/* Drop Zone */}
      <Card className="mb-6">
        <CardContent className="p-0">
          <div
            className={cn(
              "relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 transition-colors",
              isDragging
                ? "border-blue-400 bg-blue-50"
                : "border-slate-300 hover:border-slate-400"
            )}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
              <Upload className="h-8 w-8 text-slate-400" />
            </div>
            <h3 className="mt-4 text-lg font-medium text-slate-900">
              Drag and drop your CSV files
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              or click to browse from your computer
            </p>
            <input
              type="file"
              accept=".csv"
              multiple
              className="absolute inset-0 cursor-pointer opacity-0"
              onChange={handleFileChange}
            />
          </div>
        </CardContent>
      </Card>

      {/* Files List */}
      {files.length > 0 && (
        <Card className="mb-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">
              Files to Import ({files.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {files.map((file, index) => (
              <div
                key={`${file.name}-${index}`}
                className="flex items-center gap-4 rounded-lg border border-slate-200 p-3"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100">
                  {file.status === "success" ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                  ) : file.status === "error" ? (
                    <AlertCircle className="h-5 w-5 text-red-500" />
                  ) : file.status === "importing" ? (
                    <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
                  ) : (
                    <FileText className="h-5 w-5 text-slate-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <FolderOpen className="h-4 w-4 text-slate-400" />
                    <span className="font-medium text-slate-900 truncate">
                      {file.folderName}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500">
                    {file.places.length} places • {file.name}
                  </p>
                  {file.error && (
                    <p className="text-sm text-red-500">{file.error}</p>
                  )}
                </div>
                {file.status === "pending" && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeFile(index)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Import Progress */}
      {isImporting && (
        <Card className="mb-6">
          <CardContent className="py-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-700">
                Importing...
              </span>
              <span className="text-sm text-slate-500">
                {Math.round(importProgress)}%
              </span>
            </div>
            <Progress value={importProgress} className="h-2" />
          </CardContent>
        </Card>
      )}

      {/* Summary & Import Button */}
      {files.length > 0 && (
        <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-4">
          <div>
            <p className="font-medium text-slate-900">
              Ready to import {files.length} folder(s)
            </p>
            <p className="text-sm text-slate-500">
              {totalPlaces} places total
            </p>
          </div>
          <Button
            onClick={handleImport}
            disabled={isImporting || files.every((f) => f.status !== "pending")}
            className="gap-2"
          >
            {isImporting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Importing...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                Import All
              </>
            )}
          </Button>
        </div>
      )}

      {/* Instructions */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="text-base">How to export from Google Maps</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-slate-600">
          <ol className="list-decimal list-inside space-y-2">
            <li>
              Go to{" "}
              <a
                href="https://takeout.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                Google Takeout
              </a>
            </li>
            <li>Click "Deselect all" to clear all options</li>
            <li>Scroll down and select "Saved" (under Maps)</li>
            <li>Click "Next step" and create your export</li>
            <li>Download the ZIP file and extract the CSV files</li>
            <li>Drag and drop the CSV files here to import</li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
