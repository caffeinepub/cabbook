# CabBook - Professional Cab Booking Website

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Landing page with hero section, features, and call-to-action
- Cab booking form: pickup location, drop-off location, date/time, cab type
- Cab types: Economy, Comfort, Premium, SUV (with pricing per km)
- Booking confirmation flow with booking ID and trip summary
- My Bookings page to view past and upcoming bookings
- Admin panel to manage bookings (view, update status: Pending, Confirmed, In Progress, Completed, Cancelled)
- Driver profiles section showcasing available drivers
- Testimonials section on the landing page
- Fare estimator based on cab type (simple flat fee + per-km rate)

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan

### Backend (Motoko)
- Data types: Booking (id, customerName, customerPhone, pickupLocation, dropLocation, dateTime, cabType, estimatedFare, status, createdAt), CabType (id, name, basePrice, pricePerKm, description), Driver (id, name, rating, tripsCompleted, imageUrl)
- CRUD operations for bookings
- Get all cab types
- Get all drivers
- Fare estimation function
- Admin: get all bookings, update booking status
- Sample seed data for cab types and drivers

### Frontend (React + TypeScript)
- Page: Landing (hero, cab types, how-it-works, drivers, testimonials, CTA)
- Page: Book a Cab (multi-step form: locations + date/time, cab type selection, passenger details, confirmation)
- Page: My Bookings (list bookings by phone number)
- Page: Admin Dashboard (table of all bookings with status update controls)
- Navigation header with logo and links
- Responsive layout for mobile and desktop
