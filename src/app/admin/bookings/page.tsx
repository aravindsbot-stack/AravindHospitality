"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, CheckCircle, XCircle, Filter } from "lucide-react";
import { format } from "date-fns";

interface Booking {
  id: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: number;
  status: string;
  createdAt: string;
  property: {
    id: string;
    name: string;
    slug: string;
  };
}

const STATUS_FILTERS = ["all", "pending", "confirmed", "cancelled"] as const;
type StatusFilter = (typeof STATUS_FILTERS)[number];

const statusVariant: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  pending: "outline",
  confirmed: "default",
  cancelled: "destructive",
};

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchBookings = useCallback(async () => {
    try {
      const res = await fetch("/api/bookings");
      if (res.ok) {
        const data = await res.json();
        setBookings(data);
      }
    } catch (err) {
      console.error("Failed to fetch bookings:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const updateStatus = async (id: string, newStatus: string) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setBookings((prev) =>
          prev.map((b) => (b.id === id ? { ...b, status: newStatus } : b))
        );
      } else {
        const data = await res.json();
        alert(data.error || "Failed to update booking");
      }
    } catch {
      alert("Failed to update booking");
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered =
    filter === "all"
      ? bookings
      : bookings.filter((b) => b.status === filter);

  // Sort by createdAt, most recent first (already sorted from API, but ensure)
  const sorted = [...filtered].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-heading)] text-3xl font-bold">
            Bookings
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage guest bookings across all properties
          </p>
        </div>
      </div>

      {/* Status Filter */}
      <div className="flex items-center gap-2">
        <Filter className="h-4 w-4 text-muted-foreground" />
        {STATUS_FILTERS.map((s) => (
          <Button
            key={s}
            variant={filter === s ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter(s)}
            className="capitalize"
          >
            {s}
            {s !== "all" && (
              <span className="ml-1.5 text-xs opacity-70">
                ({bookings.filter((b) => b.status === s).length})
              </span>
            )}
          </Button>
        ))}
      </div>

      {sorted.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <p className="text-muted-foreground">
              {filter === "all"
                ? "No bookings yet."
                : `No ${filter} bookings.`}
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Guest</TableHead>
                    <TableHead>Property</TableHead>
                    <TableHead>Check-in</TableHead>
                    <TableHead>Check-out</TableHead>
                    <TableHead className="text-center">Guests</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sorted.map((booking) => (
                    <TableRow key={booking.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{booking.guestName}</p>
                          <p className="text-xs text-muted-foreground">
                            {booking.guestEmail}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">
                        {booking.property.name}
                      </TableCell>
                      <TableCell className="text-sm whitespace-nowrap">
                        {format(new Date(booking.checkIn), "dd MMM yyyy")}
                      </TableCell>
                      <TableCell className="text-sm whitespace-nowrap">
                        {format(new Date(booking.checkOut), "dd MMM yyyy")}
                      </TableCell>
                      <TableCell className="text-center text-sm">
                        {booking.guests}
                      </TableCell>
                      <TableCell className="text-right text-sm font-medium whitespace-nowrap">
                        ₹{booking.totalPrice.toLocaleString("en-IN")}
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusVariant[booking.status] || "secondary"} className="capitalize">
                          {booking.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {booking.status === "pending" && (
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => updateStatus(booking.id, "confirmed")}
                              disabled={updatingId === booking.id}
                              className="text-green-600 hover:text-green-700 hover:bg-green-50"
                              title="Confirm booking"
                            >
                              {updatingId === booking.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <CheckCircle className="h-4 w-4" />
                              )}
                              <span className="ml-1 hidden sm:inline">Confirm</span>
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => updateStatus(booking.id, "cancelled")}
                              disabled={updatingId === booking.id}
                              className="text-destructive hover:text-destructive hover:bg-destructive/10"
                              title="Cancel booking"
                            >
                              <XCircle className="h-4 w-4" />
                              <span className="ml-1 hidden sm:inline">Cancel</span>
                            </Button>
                          </div>
                        )}
                        {booking.status === "confirmed" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => updateStatus(booking.id, "cancelled")}
                            disabled={updatingId === booking.id}
                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                            title="Cancel booking"
                          >
                            {updatingId === booking.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <XCircle className="h-4 w-4" />
                            )}
                            <span className="ml-1 hidden sm:inline">Cancel</span>
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
