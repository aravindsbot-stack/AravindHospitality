import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const properties = [
  {
    name: "Aravind Studio Deluxe",
    slug: "aravind-studio-deluxe",
    description:
      "A beautifully appointed studio room in the heart of Trivandrum, perfect for solo travellers and couples. The space features modern furnishings, a comfortable queen-size bed, and a fully equipped kitchenette. Enjoy the convenience of being close to major landmarks, restaurants, and shopping areas while having a peaceful retreat to come back to.",
    shortDescription:
      "Modern studio room in the heart of Trivandrum with all amenities",
    type: "Studio Room",
    address: "TC 14/2032, Near Statue Junction, Palayam",
    city: "Trivandrum",
    maxGuests: 2,
    bedrooms: 1,
    bathrooms: 1,
    pricePerNight: 2500,
    amenities: JSON.stringify([
      "WiFi",
      "AC",
      "TV",
      "Hot Water",
      "Security",
      "Power Backup",
    ]),
    status: "active",
    images: {
      create: [
        {
          url: "https://picsum.photos/seed/prop1a/800/600",
          isPrimary: true,
          order: 0,
        },
        {
          url: "https://picsum.photos/seed/prop1b/800/600",
          isPrimary: false,
          order: 1,
        },
        {
          url: "https://picsum.photos/seed/prop1c/800/600",
          isPrimary: false,
          order: 2,
        },
      ],
    },
  },
  {
    name: "Aravind Garden Apartment",
    slug: "aravind-garden-apartment",
    description:
      "Spacious 2-bedroom serviced apartment with a beautiful garden view, ideal for families and extended stays. The apartment comes fully furnished with a living room, dining area, modern kitchen, and two well-appointed bedrooms. Located in a quiet residential area with easy access to the city centre, hospitals, and IT parks.",
    shortDescription:
      "Spacious 2BHK serviced apartment with garden view, perfect for families",
    type: "Serviced Apartment",
    address: "Aravind Residency, Pattom Palace Road",
    city: "Trivandrum",
    maxGuests: 5,
    bedrooms: 2,
    bathrooms: 2,
    pricePerNight: 4500,
    amenities: JSON.stringify([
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
    ]),
    status: "active",
    images: {
      create: [
        {
          url: "https://picsum.photos/seed/prop2a/800/600",
          isPrimary: true,
          order: 0,
        },
        {
          url: "https://picsum.photos/seed/prop2b/800/600",
          isPrimary: false,
          order: 1,
        },
        {
          url: "https://picsum.photos/seed/prop2c/800/600",
          isPrimary: false,
          order: 2,
        },
      ],
    },
  },
  {
    name: "Aravind Pool Villa",
    slug: "aravind-pool-villa",
    description:
      "Premium 3-bedroom serviced apartment featuring a private pool and rooftop terrace. This luxurious space is designed for guests who want the best — high-end furnishings, a fully equipped modular kitchen, spacious bedrooms with en-suite bathrooms, and a stunning pool area perfect for unwinding. Ideal for group getaways and special occasions.",
    shortDescription:
      "Premium 3BHK with private pool and rooftop terrace",
    type: "Serviced Apartment",
    address: "Aravind Villas, Vellayambalam",
    city: "Trivandrum",
    maxGuests: 8,
    bedrooms: 3,
    bathrooms: 3,
    pricePerNight: 8000,
    amenities: JSON.stringify([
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
    ]),
    status: "active",
    images: {
      create: [
        {
          url: "https://picsum.photos/seed/prop3a/800/600",
          isPrimary: true,
          order: 0,
        },
        {
          url: "https://picsum.photos/seed/prop3b/800/600",
          isPrimary: false,
          order: 1,
        },
        {
          url: "https://picsum.photos/seed/prop3c/800/600",
          isPrimary: false,
          order: 2,
        },
      ],
    },
  },
];

async function main() {
  console.log("🌱 Seeding database...");

  // Clear existing data
  await prisma.blockedDate.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.propertyImage.deleteMany();
  await prisma.property.deleteMany();

  for (const property of properties) {
    const created = await prisma.property.create({
      data: property,
      include: { images: true },
    });
    console.log(`  ✅ Created: ${created.name} (${created.images.length} images)`);
  }

  console.log("\n🎉 Seeding complete!");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
