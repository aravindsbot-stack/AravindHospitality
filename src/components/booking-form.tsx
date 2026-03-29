"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon, CheckCircle2, Loader2 } from "lucide-react";
import { format, differenceInDays, addDays, isBefore, isSameDay } from "date-fns";

interface BookingFormProps {
  propertyId: string;
  propertyName: string;
  pricePerNight: number;
  maxGuests: number;
  blockedDates: string[];
}

export function BookingForm({
  propertyId,
  propertyName,
  pricePerNight,
  maxGuests,
  blockedDates,
}: BookingFormProps) {
  const [checkIn, setCheckIn] = useState<Date | undefined>();
  const [checkOut, setCheckOut] = useState<Date | undefined>();
  const [guests, setGuests] = useState("1");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const blockedDateSet = new Set(blockedDates);

  const isDateBlocked = (date: Date) => {
    return blockedDateSet.has(date.toISOString().split("T")[0]);
  };

  const nights =
    checkIn && checkOut ? differenceInDays(checkOut, checkIn) : 0;
  const totalPrice = nights * pricePerNight;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!checkIn || !checkOut || !name || !email || !phone) {
      setError("Please fill in all fields");
      return;
    }

    if (nights < 1) {
      setError("Check-out must be after check-in");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId,
          checkIn: checkIn.toISOString(),
          checkOut: checkOut.toISOString(),
          guests: parseInt(guests),
          guestName: name,
          guestEmail: email,
          guestPhone: phone,
          totalPrice,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create booking");
      }

      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <Card className="border-primary/20 shadow-lg">
        <CardContent className="p-8 text-center">
          <CheckCircle2 className="h-12 w-12 text-green-600 mx-auto mb-4" />
          <h3 className="font-[family-name:var(--font-heading)] text-xl font-semibold mb-2">
            Booking Request Sent!
          </h3>
          <p className="text-muted-foreground text-sm mb-2">
            Thank you for your interest in {propertyName}. We&apos;ll review your
            request and get back to you shortly.
          </p>
          <p className="text-sm font-medium">
            {checkIn && format(checkIn, "MMM d, yyyy")} →{" "}
            {checkOut && format(checkOut, "MMM d, yyyy")} · {nights} night
            {nights !== 1 && "s"}
          </p>
          <p className="text-xl font-bold text-primary mt-2">
            ₹{totalPrice.toLocaleString("en-IN")}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-primary/20 shadow-lg">
      <CardHeader className="pb-4">
        <CardTitle className="font-[family-name:var(--font-heading)] text-xl">
          Book This Property
        </CardTitle>
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-primary">
            ₹{pricePerNight.toLocaleString("en-IN")}
          </span>
          <span className="text-muted-foreground text-sm">/night</span>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Date Pickers */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label className="text-xs font-medium">Check-in</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal h-10 text-sm"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {checkIn ? format(checkIn, "MMM d") : "Select"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={checkIn}
                    onSelect={(date) => {
                      setCheckIn(date);
                      if (date && checkOut && (isBefore(checkOut, date) || isSameDay(checkOut, date))) {
                        setCheckOut(addDays(date, 1));
                      }
                    }}
                    disabled={(date) =>
                      isBefore(date, new Date()) || isDateBlocked(date)
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Check-out</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal h-10 text-sm"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {checkOut ? format(checkOut, "MMM d") : "Select"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={checkOut}
                    onSelect={setCheckOut}
                    disabled={(date) =>
                      isBefore(date, checkIn ? addDays(checkIn, 1) : new Date()) ||
                      isDateBlocked(date)
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Guests */}
          <div className="space-y-2">
            <Label className="text-xs font-medium">Guests</Label>
            <Select value={guests} onValueChange={setGuests}>
              <SelectTrigger className="h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: maxGuests }, (_, i) => (
                  <SelectItem key={i + 1} value={String(i + 1)}>
                    {i + 1} {i === 0 ? "guest" : "guests"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Price Summary */}
          {nights > 0 && (
            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span>
                  ₹{pricePerNight.toLocaleString("en-IN")} × {nights} night
                  {nights !== 1 && "s"}
                </span>
                <span className="font-medium">
                  ₹{totalPrice.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex justify-between font-semibold border-t pt-2">
                <span>Total</span>
                <span className="text-primary">
                  ₹{totalPrice.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          )}

          {/* Guest Details */}
          <div className="space-y-3 pt-2">
            <h4 className="text-sm font-semibold">Your Details</h4>
            <div className="space-y-2">
              <Input
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-10"
                required
              />
            </div>
            <div className="space-y-2">
              <Input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-10"
                required
              />
            </div>
            <div className="space-y-2">
              <Input
                type="tel"
                placeholder="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-10"
                required
              />
            </div>
          </div>

          {error && (
            <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-lg">
              {error}
            </div>
          )}

          <Button
            type="submit"
            className="w-full h-12 text-base font-semibold"
            disabled={loading || !checkIn || !checkOut || nights < 1}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sending Request...
              </>
            ) : (
              "Request to Book"
            )}
          </Button>

          <p className="text-xs text-center text-muted-foreground">
            You won&apos;t be charged yet. We&apos;ll confirm availability and
            get back to you.
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
