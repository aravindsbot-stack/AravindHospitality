"use client";

import { PropertyForm } from "@/components/property-form";

export default function NewPropertyPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-heading)] text-3xl font-bold">
          Add Property
        </h1>
        <p className="text-muted-foreground mt-1">
          Create a new property listing
        </p>
      </div>
      <PropertyForm mode="create" />
    </div>
  );
}
