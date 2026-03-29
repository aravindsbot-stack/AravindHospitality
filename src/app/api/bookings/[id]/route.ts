import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAuthenticated } from "@/lib/auth";
import { addDays, eachDayOfInterval } from "date-fns";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authenticated = await isAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    if (!["pending", "confirmed", "cancelled"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const booking = await prisma.booking.findUnique({ where: { id } });
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    // If confirming, block the dates
    if (status === "confirmed" && booking.status !== "confirmed") {
      const datesToBlock = eachDayOfInterval({
        start: booking.checkIn,
        end: addDays(booking.checkOut, -1),
      });

      await prisma.blockedDate.createMany({
        data: datesToBlock.map((date) => ({
          propertyId: booking.propertyId,
          date,
          reason: "booking",
          bookingId: booking.id,
        })),
        skipDuplicates: true,
      });
    }

    // If cancelling, unblock the dates
    if (status === "cancelled" && booking.status === "confirmed") {
      await prisma.blockedDate.deleteMany({
        where: { bookingId: booking.id },
      });
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: { status },
      include: {
        property: { select: { name: true } },
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating booking:", error);
    return NextResponse.json(
      { error: "Failed to update booking" },
      { status: 500 }
    );
  }
}
