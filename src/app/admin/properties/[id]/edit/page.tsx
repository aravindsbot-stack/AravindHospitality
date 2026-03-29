"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { PropertyForm } from "@/components/property-form";
import { Loader2 } from "lucide-react";

interface PropertyData {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  type: string;
  address: string;
  city: string;
  maxGuests: number;
  bedrooms: number;
  bathrooms: number;
  pricePerNight: number;
  amenities: string;
  status: string;
  images: { id: string; url: string; isPrimary: boolean }[];
}

export default function EditPropertyPage() {
  const params = useParams();
  const id = params.id as string;
  const [property, setProperty] = useState<PropertyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProperty() {
      try {
        const res = await fetch(`/api/properties/${id}`);
        if (!res.ok) {
          setError("Property not found");
          return;
        }
        const data = await res.json();
        setProperty(data);
      } catch {
        setError("Failed to load property");
      } finally {
        setLoading(false);
      }
    }
    fetchProperty();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="text-center py-20">
        <p className="text-destructive text-lg">{error || "Property not found"}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-heading)] text-3xl font-bold">
          Edit Property
        </h1>
        <p className="text-muted-foreground mt-1">
          Update {property.name}
        </p>
      </div>
      <PropertyForm
        mode="edit"
        propertyId={property.id}
        initialData={property}
      />
    </div>
  );
}
