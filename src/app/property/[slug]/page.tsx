import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PropertyGallery } from "@/components/property-gallery";
import { BookingForm } from "@/components/booking-form";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  MapPin,
  Users,
  BedDouble,
  Bath,
  Wifi,
  Car,
  Wind,
  Tv,
  CookingPot,
  WashingMachine,
  ShieldCheck,
  Droplets,
  Flame,
} from "lucide-react";

export const dynamic = "force-dynamic";

const amenityIcons: Record<string, React.ReactNode> = {
  WiFi: <Wifi className="h-4 w-4" />,
  Parking: <Car className="h-4 w-4" />,
  "Air Conditioning": <Wind className="h-4 w-4" />,
  AC: <Wind className="h-4 w-4" />,
  TV: <Tv className="h-4 w-4" />,
  Kitchen: <CookingPot className="h-4 w-4" />,
  "Washing Machine": <WashingMachine className="h-4 w-4" />,
  Security: <ShieldCheck className="h-4 w-4" />,
  "Hot Water": <Droplets className="h-4 w-4" />,
  "Gas Stove": <Flame className="h-4 w-4" />,
};

async function getProperty(slug: string) {
  const property = await prisma.property.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { order: "asc" } },
      blockedDates: true,
    },
  });
  return property;
}

export default async function PropertyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const property = await getProperty(slug);

  if (!property || property.status !== "active") {
    notFound();
  }

  const amenities: string[] = JSON.parse(property.amenities || "[]");
  const blockedDateStrings = property.blockedDates.map((bd) =>
    bd.date.toISOString().split("T")[0]
  );

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Gallery */}
        <PropertyGallery
          images={property.images.map((img) => ({
            url: img.url,
            isPrimary: img.isPrimary,
          }))}
          propertyName={property.name}
        />

        <div className="container mx-auto px-4 py-8 md:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
            {/* Property Details */}
            <div className="lg:col-span-2 space-y-8">
              <div>
                <div className="flex items-start justify-between flex-wrap gap-4 mb-4">
                  <div>
                    <Badge variant="secondary" className="mb-3">
                      {property.type}
                    </Badge>
                    <h1 className="font-[family-name:var(--font-heading)] text-3xl md:text-4xl font-bold">
                      {property.name}
                    </h1>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-primary">
                      ₹{property.pricePerNight.toLocaleString("en-IN")}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      per night
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-muted-foreground mb-6">
                  <MapPin className="h-4 w-4" />
                  <span>
                    {property.address}, {property.city}
                  </span>
                </div>

                <div className="flex flex-wrap gap-6 text-sm">
                  <div className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    <span>
                      {property.maxGuests}{" "}
                      {property.maxGuests === 1 ? "guest" : "guests"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BedDouble className="h-5 w-5 text-primary" />
                    <span>
                      {property.bedrooms}{" "}
                      {property.bedrooms === 1 ? "bedroom" : "bedrooms"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Bath className="h-5 w-5 text-primary" />
                    <span>
                      {property.bathrooms}{" "}
                      {property.bathrooms === 1 ? "bathroom" : "bathrooms"}
                    </span>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <h2 className="font-[family-name:var(--font-heading)] text-2xl font-semibold mb-4">
                  About this property
                </h2>
                <div className="text-muted-foreground leading-relaxed whitespace-pre-line">
                  {property.description}
                </div>
              </div>

              {amenities.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <h2 className="font-[family-name:var(--font-heading)] text-2xl font-semibold mb-4">
                      Amenities
                    </h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {amenities.map((amenity) => (
                        <div
                          key={amenity}
                          className="flex items-center gap-3 p-3 rounded-lg bg-muted/50"
                        >
                          <span className="text-primary">
                            {amenityIcons[amenity] || (
                              <ShieldCheck className="h-4 w-4" />
                            )}
                          </span>
                          <span className="text-sm font-medium">{amenity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Booking Sidebar */}
            <div className="lg:col-span-1">
              <div className="sticky top-24">
                <BookingForm
                  propertyId={property.id}
                  propertyName={property.name}
                  pricePerNight={property.pricePerNight}
                  maxGuests={property.maxGuests}
                  blockedDates={blockedDateStrings}
                />
              </div>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
