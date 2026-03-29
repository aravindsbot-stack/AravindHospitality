"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Upload, X, Star } from "lucide-react";

const PROPERTY_TYPES = ["Studio Room", "Serviced Apartment"];

const AMENITIES_LIST = [
  "WiFi",
  "Parking",
  "AC",
  "TV",
  "Kitchen",
  "Washing Machine",
  "Hot Water",
  "Gas Stove",
  "Security",
  "Power Backup",
  "Balcony",
  "Pool",
];

interface PropertyImage {
  id?: string;
  url: string;
  isPrimary: boolean;
}

interface PropertyFormProps {
  mode: "create" | "edit";
  propertyId?: string;
  initialData?: {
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
    images: PropertyImage[];
  };
}

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function PropertyForm({ mode, propertyId, initialData }: PropertyFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [name, setName] = useState(initialData?.name || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [shortDescription, setShortDescription] = useState(initialData?.shortDescription || "");
  const [type, setType] = useState(initialData?.type || PROPERTY_TYPES[0]);
  const [address, setAddress] = useState(initialData?.address || "");
  const [city, setCity] = useState(initialData?.city || "Trivandrum");
  const [maxGuests, setMaxGuests] = useState(initialData?.maxGuests || 2);
  const [bedrooms, setBedrooms] = useState(initialData?.bedrooms || 1);
  const [bathrooms, setBathrooms] = useState(initialData?.bathrooms || 1);
  const [pricePerNight, setPricePerNight] = useState(initialData?.pricePerNight || 2000);
  const [amenities, setAmenities] = useState<string[]>(() => {
    if (initialData?.amenities) {
      try {
        return JSON.parse(initialData.amenities);
      } catch {
        return [];
      }
    }
    return [];
  });
  const [status, setStatus] = useState(initialData?.status || "active");
  const [images, setImages] = useState<PropertyImage[]>(initialData?.images || []);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

  useEffect(() => {
    if (!slugManuallyEdited && mode === "create") {
      setSlug(generateSlug(name));
    }
  }, [name, slugManuallyEdited, mode]);

  const toggleAmenity = useCallback((amenity: string) => {
    setAmenities((prev) =>
      prev.includes(amenity)
        ? prev.filter((a) => a !== amenity)
        : [...prev, amenity]
    );
  }, []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const newImages: PropertyImage[] = [];
      for (let i = 0; i < files.length; i++) {
        const formData = new FormData();
        formData.append("file", files[i]);

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (res.ok) {
          const data = await res.json();
          newImages.push({
            url: data.url,
            isPrimary: images.length === 0 && newImages.length === 0,
          });
        }
      }
      setImages((prev) => [...prev, ...newImages]);
    } catch (err) {
      console.error("Upload error:", err);
      alert("Failed to upload images");
    } finally {
      setUploading(false);
      // Reset file input
      e.target.value = "";
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => {
      const updated = prev.filter((_, i) => i !== index);
      // If we removed the primary, make the first one primary
      if (updated.length > 0 && !updated.some((img) => img.isPrimary)) {
        updated[0].isPrimary = true;
      }
      return updated;
    });
  };

  const setPrimaryImage = (index: number) => {
    setImages((prev) =>
      prev.map((img, i) => ({
        ...img,
        isPrimary: i === index,
      }))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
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
      images: images.map((img, i) => ({
        url: img.url,
        isPrimary: img.isPrimary,
      })),
    };

    try {
      const url =
        mode === "create"
          ? "/api/properties"
          : `/api/properties/${propertyId}`;
      const method = mode === "create" ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        router.push("/admin/properties");
        router.refresh();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to save property");
      }
    } catch {
      alert("Failed to save property");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Basic Info */}
      <Card>
        <CardContent className="p-6 space-y-4">
          <h2 className="font-semibold text-lg">Basic Information</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Property Name *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aravind Studio Deluxe"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="slug">Slug</Label>
              <Input
                id="slug"
                value={slug}
                onChange={(e) => {
                  setSlug(e.target.value);
                  setSlugManuallyEdited(true);
                }}
                placeholder="auto-generated-from-name"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="shortDescription">Short Description *</Label>
            <Input
              id="shortDescription"
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="Brief one-line description"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Full Description *</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed property description..."
              rows={5}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="type">Property Type *</Label>
              <select
                id="type"
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                required
              >
                {PROPERTY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Location */}
      <Card>
        <CardContent className="p-6 space-y-4">
          <h2 className="font-semibold text-lg">Location</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="address">Address *</Label>
              <Input
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Full street address"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Trivandrum"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Details */}
      <Card>
        <CardContent className="p-6 space-y-4">
          <h2 className="font-semibold text-lg">Property Details</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="maxGuests">Max Guests *</Label>
              <Input
                id="maxGuests"
                type="number"
                min={1}
                value={maxGuests}
                onChange={(e) => setMaxGuests(parseInt(e.target.value) || 1)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bedrooms">Bedrooms *</Label>
              <Input
                id="bedrooms"
                type="number"
                min={0}
                value={bedrooms}
                onChange={(e) => setBedrooms(parseInt(e.target.value) || 0)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bathrooms">Bathrooms *</Label>
              <Input
                id="bathrooms"
                type="number"
                min={0}
                value={bathrooms}
                onChange={(e) => setBathrooms(parseInt(e.target.value) || 0)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pricePerNight">Price / Night (₹) *</Label>
              <Input
                id="pricePerNight"
                type="number"
                min={0}
                step={100}
                value={pricePerNight}
                onChange={(e) => setPricePerNight(parseFloat(e.target.value) || 0)}
                required
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Amenities */}
      <Card>
        <CardContent className="p-6 space-y-4">
          <h2 className="font-semibold text-lg">Amenities</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {AMENITIES_LIST.map((amenity) => (
              <label
                key={amenity}
                className="flex items-center gap-2 cursor-pointer text-sm"
              >
                <input
                  type="checkbox"
                  checked={amenities.includes(amenity)}
                  onChange={() => toggleAmenity(amenity)}
                  className="h-4 w-4 rounded border-input accent-primary"
                />
                {amenity}
              </label>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Images */}
      <Card>
        <CardContent className="p-6 space-y-4">
          <h2 className="font-semibold text-lg">Images</h2>

          {images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {images.map((img, index) => (
                <div
                  key={index}
                  className="relative group rounded-lg overflow-hidden border"
                >
                  <img
                    src={img.url}
                    alt={`Property image ${index + 1}`}
                    className="w-full h-32 object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPrimaryImage(index)}
                      className="p-1.5 rounded-full bg-white/90 hover:bg-white text-yellow-600 transition-colors"
                      title="Set as primary"
                    >
                      <Star
                        className="h-4 w-4"
                        fill={img.isPrimary ? "currentColor" : "none"}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="p-1.5 rounded-full bg-white/90 hover:bg-white text-destructive transition-colors"
                      title="Remove image"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  {img.isPrimary && (
                    <Badge className="absolute top-2 left-2 text-xs">
                      Primary
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          )}

          <div>
            <label
              htmlFor="imageUpload"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-dashed border-input cursor-pointer hover:bg-muted transition-colors text-sm text-muted-foreground"
            >
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              {uploading ? "Uploading..." : "Upload Images"}
            </label>
            <input
              id="imageUpload"
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="hidden"
              disabled={uploading}
            />
            <p className="text-xs text-muted-foreground mt-1">
              Upload multiple images. Click the star to set primary image.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Submit */}
      <div className="flex items-center gap-4">
        <Button type="submit" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {mode === "create" ? "Create Property" : "Save Changes"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.push("/admin/properties")}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
