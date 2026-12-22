# Hotel Shree Nath Palace Website

Responsive hotel website for 18 rooms with guest booking requests and a reception dashboard.

## Current Features
- Hotel landing page and room categories
- Check-in, check-out and guest search
- Booking request form with validation
- 18-room property overview
- Staff dashboard stored in browser Local Storage
- Confirm, pending and cancelled booking statuses
- CSV export for staff records

## Run Locally
Open `index.html` directly, or serve the folder with Python:

```powershell
py -m http.server 8000
```

Then visit `http://localhost:8000`.

## Current Limitation
This MVP uses browser Local Storage for demo records. For real online bookings across devices, connect a database and secure staff authentication. The repository is ready for a production API integration.

## Room Types and Rates
- Single Bed Room: ₹1,000 per night
- Double Bed Room: ₹1,500 per night
- Four Bed Room: ₹2,200 per night

## Add Room Photos
Copy actual room photos into the `assets` folder using these names:
- `single-room.jpg`
- `double-room.jpg`
- `four-room.jpg`

The website will automatically display photos with those exact filenames. Missing photos show the current colored fallback background.

## WhatsApp Booking Requests
After the guest submits the form, a WhatsApp chat opens with details pre-filled for Hotel Shree Nath Palace at +91 96171 80081. The guest must send the message in WhatsApp.

## Data Storage Limitation
The dashboard and booking history currently use browser `localStorage`. They are available only inside the browser/profile that received the request. For automatic server-side delivery and a shared staff dashboard, Supabase or another backend is required.
