import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";

// GET /api/places - Get all places for the current user
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const dbUser = await db.user.findUnique({
      where: { clerkId: userId },
    });

    if (!dbUser) {
      return NextResponse.json({ places: [] });
    }

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const folderId = searchParams.get("folderId");
    const search = searchParams.get("search");
    const tagIds = searchParams.get("tagIds")?.split(",").filter(Boolean);

    // Build where clause
    const where: {
      userId: string;
      folderId?: string;
      OR?: Array<{ title: { contains: string; mode: "insensitive" } } | { note: { contains: string; mode: "insensitive" } } | { address: { contains: string; mode: "insensitive" } }>;
      tags?: { some: { tagId: { in: string[] } } };
    } = {
      userId: dbUser.id,
    };

    if (folderId) {
      where.folderId = folderId;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { note: { contains: search, mode: "insensitive" } },
        { address: { contains: search, mode: "insensitive" } },
      ];
    }

    if (tagIds && tagIds.length > 0) {
      where.tags = {
        some: {
          tagId: { in: tagIds },
        },
      };
    }

    const places = await db.place.findMany({
      where,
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
      orderBy: { createdAt: "desc" },
    });

    type PlaceWithRelations = (typeof places)[number];
    type PlaceTag = PlaceWithRelations["tags"][number];

    // Transform places to include tags directly
    const transformedPlaces = places.map((place: PlaceWithRelations) => ({
      id: place.id,
      title: place.title,
      note: place.note,
      googleMapsUrl: place.googleMapsUrl,
      placeId: place.placeId,
      lat: place.lat,
      lng: place.lng,
      address: place.address,
      category: place.category,
      folder: place.folder,
      tags: place.tags.map((pt: PlaceTag) => ({
        id: pt.tag.id,
        name: pt.tag.name,
        emoji: pt.tag.emoji,
        color: pt.tag.color,
      })),
    }));

    return NextResponse.json({ places: transformedPlaces });
  } catch (error) {
    console.error("Get places error:", error);
    return NextResponse.json(
      { error: "Failed to get places" },
      { status: 500 }
    );
  }
}

// DELETE /api/places - Delete a place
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
    const placeId = searchParams.get("id");

    if (!placeId) {
      return NextResponse.json(
        { error: "Place ID is required" },
        { status: 400 }
      );
    }

    // Verify ownership
    const place = await db.place.findUnique({
      where: { id: placeId },
    });

    if (!place || place.userId !== dbUser.id) {
      return NextResponse.json({ error: "Place not found" }, { status: 404 });
    }

    await db.place.delete({
      where: { id: placeId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete place error:", error);
    return NextResponse.json(
      { error: "Failed to delete place" },
      { status: 500 }
    );
  }
}
