import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";

// POST /api/places/[id]/tags - Add tag to place
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id: placeId } = await params;
    const { tagId } = await request.json();

    // Verify place ownership
    const place = await db.place.findUnique({
      where: { id: placeId },
    });

    if (!place || place.userId !== dbUser.id) {
      return NextResponse.json({ error: "Place not found" }, { status: 404 });
    }

    // Verify tag ownership
    const tag = await db.tag.findUnique({
      where: { id: tagId },
    });

    if (!tag || tag.userId !== dbUser.id) {
      return NextResponse.json({ error: "Tag not found" }, { status: 404 });
    }

    // Add tag to place (upsert to handle duplicates)
    await db.placeTag.upsert({
      where: {
        placeId_tagId: { placeId, tagId },
      },
      create: { placeId, tagId },
      update: {},
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Add tag error:", error);
    return NextResponse.json(
      { error: "Failed to add tag" },
      { status: 500 }
    );
  }
}

// DELETE /api/places/[id]/tags - Remove tag from place
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id: placeId } = await params;
    const { searchParams } = new URL(request.url);
    const tagId = searchParams.get("tagId");

    if (!tagId) {
      return NextResponse.json(
        { error: "Tag ID is required" },
        { status: 400 }
      );
    }

    // Verify place ownership
    const place = await db.place.findUnique({
      where: { id: placeId },
    });

    if (!place || place.userId !== dbUser.id) {
      return NextResponse.json({ error: "Place not found" }, { status: 404 });
    }

    // Remove tag from place
    await db.placeTag.deleteMany({
      where: { placeId, tagId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Remove tag error:", error);
    return NextResponse.json(
      { error: "Failed to remove tag" },
      { status: 500 }
    );
  }
}
