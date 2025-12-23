import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";

// GET /api/folders/[id] - Get a single folder with its places
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // Get user from database
    const user = await db.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get folder with places
    const folder = await db.folder.findFirst({
      where: {
        id,
        userId: user.id,
      },
      include: {
        places: {
          include: {
            tags: {
              include: {
                tag: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
        children: true,
        parent: true,
      },
    });

    if (!folder) {
      return NextResponse.json({ error: "Folder not found" }, { status: 404 });
    }

    return NextResponse.json({ folder });
  } catch (error) {
    console.error("Error fetching folder:", error);
    return NextResponse.json(
      { error: "Failed to fetch folder" },
      { status: 500 }
    );
  }
}

// PUT /api/folders/[id] - Update a folder
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { name, emoji, color, parentId } = body;

    // Get user from database
    const user = await db.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Verify folder belongs to user
    const existingFolder = await db.folder.findFirst({
      where: {
        id,
        userId: user.id,
      },
    });

    if (!existingFolder) {
      return NextResponse.json({ error: "Folder not found" }, { status: 404 });
    }

    // Validate parentId if provided
    if (parentId) {
      const parentFolder = await db.folder.findFirst({
        where: {
          id: parentId,
          userId: user.id,
        },
        include: { parent: true },
      });

      if (!parentFolder) {
        return NextResponse.json(
          { error: "Parent folder not found" },
          { status: 404 }
        );
      }

      // Prevent more than 2 levels of nesting
      if (parentFolder.parent) {
        return NextResponse.json(
          { error: "Maximum folder nesting level (2) exceeded" },
          { status: 400 }
        );
      }

      // Prevent circular reference
      if (parentId === id) {
        return NextResponse.json(
          { error: "Folder cannot be its own parent" },
          { status: 400 }
        );
      }
    }

    // Update folder
    const folder = await db.folder.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(emoji !== undefined && { emoji }),
        ...(color !== undefined && { color }),
        ...(parentId !== undefined && { parentId }),
      },
    });

    return NextResponse.json({ folder });
  } catch (error) {
    console.error("Error updating folder:", error);
    return NextResponse.json(
      { error: "Failed to update folder" },
      { status: 500 }
    );
  }
}

// DELETE /api/folders/[id] - Delete a folder
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const url = new URL(request.url);
    const deleteContents = url.searchParams.get("deleteContents") === "true";

    // Get user from database
    const user = await db.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Verify folder belongs to user
    const existingFolder = await db.folder.findFirst({
      where: {
        id,
        userId: user.id,
      },
      include: {
        places: true,
        children: {
          include: {
            places: true,
          },
        },
      },
    });

    if (!existingFolder) {
      return NextResponse.json({ error: "Folder not found" }, { status: 404 });
    }

    if (deleteContents) {
      // Delete all places in this folder and child folders
      const placeIds = [
        ...existingFolder.places.map((p) => p.id),
        ...existingFolder.children.flatMap((c) => c.places.map((p) => p.id)),
      ];

      // Delete place tags first
      await db.placeTag.deleteMany({
        where: { placeId: { in: placeIds } },
      });

      // Delete places
      await db.place.deleteMany({
        where: { id: { in: placeIds } },
      });

      // Delete child folders
      await db.folder.deleteMany({
        where: { parentId: id },
      });
    } else {
      // Since places require a folder, delete them (or we could move to a default "Unsorted" folder)
      // Get all places in this folder and child folders
      const childFolderIds = existingFolder.children.map((c) => c.id);
      
      // Delete place tags first
      await db.placeTag.deleteMany({
        where: {
          place: {
            OR: [
              { folderId: id },
              { folderId: { in: childFolderIds } },
            ],
          },
        },
      });

      // Delete places in this folder
      await db.place.deleteMany({
        where: { folderId: id },
      });

      // Delete places in child folders
      if (childFolderIds.length > 0) {
        await db.place.deleteMany({
          where: { folderId: { in: childFolderIds } },
        });

        // Delete child folders
        await db.folder.deleteMany({
          where: { id: { in: childFolderIds } },
        });
      }
    }

    // Delete the folder
    await db.folder.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting folder:", error);
    return NextResponse.json(
      { error: "Failed to delete folder" },
      { status: 500 }
    );
  }
}
