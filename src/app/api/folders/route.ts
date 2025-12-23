import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";

// GET /api/folders - Get all folders for the current user
export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const dbUser = await db.user.findUnique({
      where: { clerkId: userId },
    });

    if (!dbUser) {
      return NextResponse.json({ folders: [] });
    }

    const folders = await db.folder.findMany({
      where: { userId: dbUser.id },
      include: {
        _count: {
          select: { places: true },
        },
        children: {
          include: {
            _count: {
              select: { places: true },
            },
          },
          orderBy: { order: "asc" },
        },
      },
      orderBy: { order: "asc" },
    });

    type FolderWithRelations = (typeof folders)[number];
    type ChildFolder = FolderWithRelations["children"][number];

    // Transform to include placeCount - only root folders
    const transformedFolders = folders
      .filter((f: FolderWithRelations) => !f.parentId)
      .map((folder: FolderWithRelations) => ({
        id: folder.id,
        name: folder.name,
        placeCount: folder._count.places,
        children: folder.children.map((child: ChildFolder) => ({
          id: child.id,
          name: child.name,
          placeCount: child._count.places,
        })),
      }));

    return NextResponse.json({ folders: transformedFolders });
  } catch (error) {
    console.error("Get folders error:", error);
    return NextResponse.json(
      { error: "Failed to get folders" },
      { status: 500 }
    );
  }
}

// POST /api/folders - Create a new folder
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const dbUser = await db.user.findUnique({
      where: { clerkId: userId },
    });

    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { name, parentId } = await request.json();

    if (!name) {
      return NextResponse.json(
        { error: "Folder name is required" },
        { status: 400 }
      );
    }

    // Validate nesting level (max 2 levels)
    if (parentId) {
      const parentFolder = await db.folder.findUnique({
        where: { id: parentId },
      });
      if (parentFolder?.parentId) {
        return NextResponse.json(
          { error: "Maximum nesting level (2) reached" },
          { status: 400 }
        );
      }
    }

    // Get max order for the parent level
    const maxOrder = await db.folder.aggregate({
      where: { userId: dbUser.id, parentId: parentId || null },
      _max: { order: true },
    });

    const folder = await db.folder.create({
      data: {
        name,
        userId: dbUser.id,
        parentId: parentId || null,
        order: (maxOrder._max.order || 0) + 1,
      },
    });

    return NextResponse.json({ folder });
  } catch (error) {
    console.error("Create folder error:", error);
    return NextResponse.json(
      { error: "Failed to create folder" },
      { status: 500 }
    );
  }
}
