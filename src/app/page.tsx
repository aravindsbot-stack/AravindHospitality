import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Users, Star } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const dynamic = "force-dynamic";

async function getProperties() {
  return prisma.property.findMany({
    where: { status: "active" },
    include: {
      images: {
        where: { isPrimary: true },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export default async function HomePage() {
  const properties = await getProperties();

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/10 via-background to-accent/30 py-20 md:py-32">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-[family-name:var(--font-heading)] text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-6">
            Your Home Away From Home
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Discover handpicked studio rooms and serviced apartments in the heart
            of Trivandrum, Kerala. Comfort, style, and warm hospitality — all in
            one place.
          </p>
          <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              <span>Trivandrum, Kerala</span>
            </div>
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-primary" />
              <span>Top-rated stays</span>
            </div>
          </div>
        </div>
      </section>

      {/* Properties Grid */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-[family-name:var(--font-heading)] text-3xl md:text-4xl font-bold mb-4">
              Our Properties
            </h2>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Each space is thoughtfully designed for comfort and convenience,
              whether you&apos;re here for a night or a month.
            </p>
          </div>

          {properties.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <p className="text-lg">No properties available at the moment.</p>
              <p className="text-sm mt-2">Check back soon!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {properties.map((property) => {
                const primaryImage = property.images[0];
                return (
                  <Link
                    key={property.id}
                    href={`/property/${property.slug}`}
                    className="group"
                  >
                    <Card className="overflow-hidden border-0 shadow-md hover:shadow-xl transition-all duration-300 group-hover:-translate-y-1">
                      <div className="relative aspect-[4/3] overflow-hidden">
                        {primaryImage ? (
                          <Image
                            src={primaryImage.url}
                            alt={property.name}
                            fill
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          />
                        ) : (
                          <div className="w-full h-full bg-muted flex items-center justify-center">
                            <span className="text-muted-foreground">
                              No image
                            </span>
                          </div>
                        )}
                        <Badge className="absolute top-4 left-4 bg-background/90 text-foreground backdrop-blur-sm border-0">
                          {property.type}
                        </Badge>
                      </div>
                      <CardContent className="p-6">
                        <h3 className="font-[family-name:var(--font-heading)] text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                          {property.name}
                        </h3>
                        <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                          {property.shortDescription}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Users className="h-4 w-4" />
                            <span>Up to {property.maxGuests} guests</span>
                          </div>
                          <div className="text-right">
                            <span className="text-2xl font-bold text-primary">
                              ₹{property.pricePerNight.toLocaleString("en-IN")}
                            </span>
                            <span className="text-sm text-muted-foreground">
                              /night
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
