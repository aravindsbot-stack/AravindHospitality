# Aravind Hospitality — Booking Platform Spec

## Overview
Customer-facing property listing & booking platform for Aravind Hospitality, Trivandrum.

## Phase 1 — MVP
### Customer-Facing
- Homepage: grid/card layout of all properties with hero image, name, short description, price
- Property detail page: image gallery, full description, amenities, pricing, availability calendar, "Book Now" button
- Booking form: select dates, guest count, name, phone, email → submit request
- Mobile responsive (most guests will be on phone)

### Admin Panel (`/admin`)
- Simple auth (username/password, hardcoded for now)
- Dashboard: overview of bookings, occupancy
- Properties CRUD: add/edit/delete property
  - Name, description, short description
  - Location, address
  - Property type (Studio Room / Serviced Apartment)
  - Max guests, bedrooms, bathrooms
  - Amenities (checkboxes)
  - Price per night
  - Images (upload multiple, set primary)
  - Status (active/inactive)
- Bookings management: view all bookings, approve/reject
- Calendar view per property

### Data Model
- **Property**: id, name, slug, description, shortDescription, type, address, city, maxGuests, bedrooms, bathrooms, pricePerNight, amenities (JSON), status, createdAt, updatedAt
- **PropertyImage**: id, propertyId, url, isPrimary, order
- **Booking**: id, propertyId, guestName, guestEmail, guestPhone, checkIn, checkOut, guests, status (pending/confirmed/cancelled), totalPrice, notes, createdAt
- **BlockedDate**: id, propertyId, date, reason (airbnb_sync/manual/booking), bookingId?

### Tech Stack
- **Next.js 14** (App Router)
- **SQLite** via Prisma (local dev; swap to PostgreSQL for prod)
- **Tailwind CSS** + shadcn/ui components
- **Local file storage** for images (S3 later)
- Runs on port 3000

## Design Notes
- Clean, minimal, modern — think boutique hotel vibes
- Color palette: warm tones (can customize with logo later)
- Card-based property layout
- Big, beautiful images
