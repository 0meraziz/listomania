import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { db } from "@/lib/db";

interface PlaceInput {
  title: string;
  note: string | null;
  googleMapsUrl: string;
}

interface ImportRequest {
  folderName: string;
  places: PlaceInput[];
}

// Extract Google Place ID from URL
function extractPlaceId(url: string): string | null {
  // Pattern: !1s{PLACE_ID}
  const match = url.match(/!1s(0x[a-f0-9]+:0x[a-f0-9]+)/i);
  return match ? match[1] : null;
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get or create user in database
    let dbUser = await db.user.findUnique({
      where: { clerkId: userId },
    });

    if (!dbUser) {
      const clerkUser = await currentUser();
      dbUser = await db.user.create({
        data: {
          clerkId: userId,
          email: clerkUser?.emailAddresses[0]?.emailAddress || "",
          name: clerkUser?.firstName
            ? `${clerkUser.firstName} ${clerkUser.lastName || ""}`.trim()
            : null,
          avatarUrl: clerkUser?.imageUrl,
        },
      });
    }

    const { folderName, places }: ImportRequest = await request.json();

    if (!folderName || !places || !Array.isArray(places)) {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 }
      );
    }

    // Check if folder with same name exists
    let folder = await db.folder.findFirst({
      where: {
        userId: dbUser.id,
        name: folderName,
        parentId: null, // Only check root folders
      },
    });

    if (!folder) {
      // Create new folder
      const maxOrder = await db.folder.aggregate({
        where: { userId: dbUser.id, parentId: null },
        _max: { order: true },
      });

      folder = await db.folder.create({
        data: {
          name: folderName,
          userId: dbUser.id,
          order: (maxOrder._max.order || 0) + 1,
        },
      });
    }

    // Create places in bulk
    const placesData = places
      .filter((p) => p.title && p.googleMapsUrl)
      .map((place) => ({
        title: place.title,
        note: place.note,
        googleMapsUrl: place.googleMapsUrl,
        placeId: extractPlaceId(place.googleMapsUrl),
        userId: dbUser.id,
        folderId: folder.id,
      }));

    // Use createMany for bulk insert
    const result = await db.place.createMany({
      data: placesData,
      skipDuplicates: true,
    });

    return NextResponse.json({
      success: true,
      folderId: folder.id,
      folderName: folder.name,
      placesImported: result.count,
    });
  } catch (error) {
    console.error("Import error:", error);
    return NextResponse.json(
      { error: "Failed to import places" },
      { status: 500 }
    );
  }
}
