import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { addDays, eachDayOfInterval } from "date-fns";

export async function GET() {
  try {
    const bookings = await prisma.booking.findMany({
      include: {
        property: {
          select: { id: true, name: true, slug: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(bookings);
  } catch (error) {
    console.error("Error fetching bookings:", error);
    return NextResponse.json(
      { error: "Failed to fetch bookings" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      propertyId,
      checkIn,
      checkOut,
      guests,
      guestName,
      guestEmail,
      guestPhone,
      totalPrice,
    } = body;

    // Validate
    if (
      !propertyId ||
      !checkIn ||
      !checkOut ||
      !guests ||
      !guestName ||
      !guestEmail ||
      !guestPhone
    ) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);

    if (checkOutDate <= checkInDate) {
      return NextResponse.json(
        { error: "Check-out must be after check-in" },
        { status: 400 }
      );
    }

    // Check for existing blocked dates in the range
    const datesToCheck = eachDayOfInterval({
      start: checkInDate,
      end: addDays(checkOutDate, -1),
    });

    const blocked = await prisma.blockedDate.findMany({
      where: {
        propertyId,
        date: {
          in: datesToCheck,
        },
      },
    });

    if (blocked.length > 0) {
      return NextResponse.json(
        { error: "Some dates in your selection are not available" },
        { status: 409 }
      );
    }

    // Create booking
    const booking = await prisma.booking.create({
      data: {
        propertyId,
        guestName,
        guestEmail,
        guestPhone,
        checkIn: checkInDate,
        checkOut: checkOutDate,
        guests: parseInt(guests),
        totalPrice: parseFloat(totalPrice),
        status: "pending",
      },
    });

    return NextResponse.json(booking, { status: 201 });
  } catch (error) {
    console.error("Error creating booking:", error);
    return NextResponse.json(
      { error: "Failed to create booking" },
      { status: 500 }
    );
  }
}
