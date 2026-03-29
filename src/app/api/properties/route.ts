import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAuthenticated } from "@/lib/auth";

export async function GET() {
  try {
    const properties = await prisma.property.findMany({
      include: {
        images: { orderBy: { order: "asc" } },
        _count: { select: { bookings: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(properties);
  } catch (error) {
    console.error("Error fetching properties:", error);
    return NextResponse.json(
      { error: "Failed to fetch properties" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const authenticated = await isAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      name,
      slug,
      description,
      shortDescription,
      type,
      address,
      city,
      maxGuests,
      bedrooms,
      bathrooms,
      pricePerNight,
      amenities,
      status,
      images,
    } = body;

    const property = await prisma.property.create({
      data: {
        name,
        slug:
          slug ||
          name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, ""),
        description,
        shortDescription,
        type,
        address,
        city: city || "Trivandrum",
        maxGuests: parseInt(maxGuests),
        bedrooms: parseInt(bedrooms),
        bathrooms: parseInt(bathrooms),
        pricePerNight: parseFloat(pricePerNight),
        amenities: JSON.stringify(amenities || []),
        status: status || "active",
        images: images
          ? {
              create: images.map(
                (
                  img: { url: string; isPrimary?: boolean },
                  index: number
                ) => ({
                  url: img.url,
                  isPrimary: img.isPrimary || index === 0,
                  order: index,
                })
              ),
            }
          : undefined,
      },
      include: { images: true },
    });

    return NextResponse.json(property, { status: 201 });
  } catch (error) {
    console.error("Error creating property:", error);
    return NextResponse.json(
      { error: "Failed to create property" },
      { status: 500 }
    );
  }
}
