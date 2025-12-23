import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";

// GET /api/places/[id] - Get a single place
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();
    const { id } = await params;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const dbUser = await db.user.findUnique({
      where: { clerkId: userId },
    });

    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const place = await db.place.findFirst({
      where: {
        id,
        userId: dbUser.id,
      },
      include: {
        folder: {
          select: { id: true, name: true },
        },
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    if (!place) {
      return NextResponse.json({ error: "Place not found" }, { status: 404 });
    }

    type PlaceWithTags = typeof place;
    type PlaceTag = PlaceWithTags["tags"][number];

    return NextResponse.json({
      place: {
        ...place,
        tags: place.tags.map((pt: PlaceTag) => ({
          id: pt.tag.id,
          name: pt.tag.name,
          emoji: pt.tag.emoji,
          color: pt.tag.color,
        })),
      },
    });
  } catch (error) {
    console.error("Get place error:", error);
    return NextResponse.json(
      { error: "Failed to get place" },
      { status: 500 }
    );
  }
}

// PATCH /api/places/[id] - Update a place
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();
    const { id } = await params;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const dbUser = await db.user.findUnique({
      where: { clerkId: userId },
    });

    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const body = await request.json();
    const { title, note, folderId } = body;

    const place = await db.place.updateMany({
      where: {
        id,
        userId: dbUser.id,
      },
      data: {
        ...(title !== undefined && { title }),
        ...(note !== undefined && { note }),
        ...(folderId !== undefined && { folderId }),
      },
    });

    if (place.count === 0) {
      return NextResponse.json({ error: "Place not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Update place error:", error);
    return NextResponse.json(
      { error: "Failed to update place" },
      { status: 500 }
    );
  }
}

// DELETE /api/places/[id] - Delete a place
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();
    const { id } = await params;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const dbUser = await db.user.findUnique({
      where: { clerkId: userId },
    });

    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const place = await db.place.deleteMany({
      where: {
        id,
        userId: dbUser.id,
      },
    });

    if (place.count === 0) {
      return NextResponse.json({ error: "Place not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete place error:", error);
    return NextResponse.json(
      { error: "Failed to delete place" },
      { status: 500 }
    );
  }
}
