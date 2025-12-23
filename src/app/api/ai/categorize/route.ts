import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Category tag suggestions with emojis
const CATEGORY_SUGGESTIONS = [
  { name: "Restaurant", emoji: "🍽️", color: "#ef4444" },
  { name: "Bar", emoji: "🍺", color: "#f97316" },
  { name: "Café", emoji: "☕", color: "#84cc16" },
  { name: "Museum", emoji: "🏛️", color: "#3b82f6" },
  { name: "Park", emoji: "🌳", color: "#22c55e" },
  { name: "Shop", emoji: "🛍️", color: "#ec4899" },
  { name: "Record Store", emoji: "🎵", color: "#8b5cf6" },
  { name: "Hotel", emoji: "🏨", color: "#06b6d4" },
  { name: "Landmark", emoji: "📍", color: "#f59e0b" },
  { name: "Beach", emoji: "🏖️", color: "#0ea5e9" },
  { name: "Club", emoji: "🎉", color: "#a855f7" },
  { name: "Gallery", emoji: "🎨", color: "#d946ef" },
  { name: "Theater", emoji: "🎭", color: "#f43f5e" },
  { name: "Bakery", emoji: "🥐", color: "#fbbf24" },
  { name: "Gym", emoji: "💪", color: "#64748b" },
  { name: "Spa", emoji: "🧖", color: "#14b8a6" },
  { name: "Library", emoji: "📚", color: "#6366f1" },
  { name: "Market", emoji: "🛒", color: "#10b981" },
  { name: "Viewpoint", emoji: "🌄", color: "#f472b6" },
  { name: "Temple", emoji: "⛩️", color: "#e11d48" },
];

interface CategorizeRequest {
  placeIds?: string[];
  folderId?: string;
}

// POST /api/ai/categorize - AI categorize places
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

    const { placeIds, folderId }: CategorizeRequest = await request.json();

    // Build where clause
    const where: { userId: string; id?: { in: string[] }; folderId?: string } = {
      userId: dbUser.id,
    };

    if (placeIds && placeIds.length > 0) {
      where.id = { in: placeIds };
    } else if (folderId) {
      where.folderId = folderId;
    }

    // Get places to categorize (limit to 100 for rate limiting)
    const places = await db.place.findMany({
      where,
      take: 100,
      select: {
        id: true,
        title: true,
        note: true,
      },
    });

    if (places.length === 0) {
      return NextResponse.json({ suggestions: [] });
    }

    type PlaceData = (typeof places)[number];

    // Prepare places for AI analysis
    const placesText = places
      .map((p: PlaceData, i: number) => `${i + 1}. "${p.title}"${p.note ? ` - ${p.note}` : ""}`)
      .join("\n");

    const categoryNames = CATEGORY_SUGGESTIONS.map((c) => c.name).join(", ");

    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a helpful assistant that categorizes places into relevant categories.
Available categories: ${categoryNames}.
For each place, suggest 1-3 most relevant categories from the list.
Respond with a JSON array where each object has "index" (1-based) and "categories" (array of category names).
Only use categories from the provided list.`,
        },
        {
          role: "user",
          content: `Categorize these places:\n${placesText}`,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const responseText = completion.choices[0]?.message?.content || "{}";
    let aiResponse: { places?: Array<{ index: number; categories: string[] }> };

    try {
      aiResponse = JSON.parse(responseText);
    } catch {
      console.error("Failed to parse AI response:", responseText);
      return NextResponse.json(
        { error: "Failed to parse AI response" },
        { status: 500 }
      );
    }

    // Map AI suggestions back to places with full tag details
    const suggestions = (aiResponse.places || []).map((suggestion) => {
      const place = places[suggestion.index - 1];
      if (!place) return null;

      const tags = suggestion.categories
        .map((catName) =>
          CATEGORY_SUGGESTIONS.find(
            (c) => c.name.toLowerCase() === catName.toLowerCase()
          )
        )
        .filter(Boolean);

      return {
        placeId: place.id,
        placeTitle: place.title,
        suggestedTags: tags,
      };
    }).filter(Boolean);

    return NextResponse.json({ suggestions });
  } catch (error) {
    console.error("AI categorize error:", error);
    return NextResponse.json(
      { error: "Failed to categorize places" },
      { status: 500 }
    );
  }
}

// POST /api/ai/categorize/apply - Apply AI suggestions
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

    const { suggestions } = await request.json() as {
      suggestions: Array<{
        placeId: string;
        tags: Array<{ name: string; emoji?: string; color: string }>;
      }>;
    };

    let tagsCreated = 0;
    let tagsApplied = 0;

    for (const suggestion of suggestions) {
      // Verify place ownership
      const place = await db.place.findUnique({
        where: { id: suggestion.placeId },
      });

      if (!place || place.userId !== dbUser.id) continue;

      for (const tagData of suggestion.tags) {
        // Get or create tag
        let tag = await db.tag.findFirst({
          where: {
            userId: dbUser.id,
            name: { equals: tagData.name, mode: "insensitive" },
          },
        });

        if (!tag) {
          tag = await db.tag.create({
            data: {
              name: tagData.name,
              emoji: tagData.emoji || null,
              color: tagData.color,
              userId: dbUser.id,
            },
          });
          tagsCreated++;
        }

        // Add tag to place
        await db.placeTag.upsert({
          where: {
            placeId_tagId: { placeId: suggestion.placeId, tagId: tag.id },
          },
          create: { placeId: suggestion.placeId, tagId: tag.id },
          update: {},
        });
        tagsApplied++;
      }
    }

    return NextResponse.json({
      success: true,
      tagsCreated,
      tagsApplied,
    });
  } catch (error) {
    console.error("Apply AI suggestions error:", error);
    return NextResponse.json(
      { error: "Failed to apply suggestions" },
      { status: 500 }
    );
  }
}
