import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";

// GET /api/tags - Get all tags for the current user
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
      return NextResponse.json({ tags: [] });
    }

    const tags = await db.tag.findMany({
      where: { userId: dbUser.id },
      include: {
        _count: {
          select: { places: true },
        },
      },
      orderBy: { name: "asc" },
    });

    type TagWithCount = (typeof tags)[number];

    const transformedTags = tags.map((tag: TagWithCount) => ({
      id: tag.id,
      name: tag.name,
      emoji: tag.emoji,
      color: tag.color,
      placeCount: tag._count.places,
    }));

    return NextResponse.json({ tags: transformedTags });
  } catch (error) {
    console.error("Get tags error:", error);
    return NextResponse.json(
      { error: "Failed to get tags" },
      { status: 500 }
    );
  }
}

// POST /api/tags - Create a new tag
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

    const { name, emoji, color } = await request.json();

    if (!name) {
      return NextResponse.json(
        { error: "Tag name is required" },
        { status: 400 }
      );
    }

    // Check if tag with same name exists
    const existingTag = await db.tag.findFirst({
      where: {
        userId: dbUser.id,
        name: { equals: name, mode: "insensitive" },
      },
    });

    if (existingTag) {
      return NextResponse.json(
        { error: "Tag with this name already exists" },
        { status: 400 }
      );
    }

    const tag = await db.tag.create({
      data: {
        name,
        emoji: emoji || null,
        color: color || "#6b7280",
        userId: dbUser.id,
      },
    });

    return NextResponse.json({ tag });
  } catch (error) {
    console.error("Create tag error:", error);
    return NextResponse.json(
      { error: "Failed to create tag" },
      { status: 500 }
    );
  }
}

// PATCH /api/tags - Update a tag
export async function PATCH(request: NextRequest) {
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

    const { id, name, emoji, color } = await request.json();

    if (!id) {
      return NextResponse.json(
        { error: "Tag ID is required" },
        { status: 400 }
      );
    }

    // Verify ownership
    const existingTag = await db.tag.findUnique({
      where: { id },
    });

    if (!existingTag || existingTag.userId !== dbUser.id) {
      return NextResponse.json({ error: "Tag not found" }, { status: 404 });
    }

    const tag = await db.tag.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(emoji !== undefined && { emoji }),
        ...(color && { color }),
      },
    });

    return NextResponse.json({ tag });
  } catch (error) {
    console.error("Update tag error:", error);
    return NextResponse.json(
      { error: "Failed to update tag" },
      { status: 500 }
    );
  }
}

// DELETE /api/tags - Delete a tag
export async function DELETE(request: NextRequest) {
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

    const { searchParams } = new URL(request.url);
    const tagId = searchParams.get("id");

    if (!tagId) {
      return NextResponse.json(
        { error: "Tag ID is required" },
        { status: 400 }
      );
    }

    // Verify ownership
    const tag = await db.tag.findUnique({
      where: { id: tagId },
    });

    if (!tag || tag.userId !== dbUser.id) {
      return NextResponse.json({ error: "Tag not found" }, { status: 404 });
    }

    await db.tag.delete({
      where: { id: tagId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete tag error:", error);
    return NextResponse.json(
      { error: "Failed to delete tag" },
      { status: 500 }
    );
  }
}
