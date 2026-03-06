require('dotenv').config();
const mongoose = require("mongoose");
const Listing = require("../models/listing");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

// Common city coordinates
const cityCoordinates = {
  "Malibu": [-118.7798, 34.0259],
  "New York City": [-74.0060, 40.7128],
  "Aspen": [-106.8175, 39.1911],
  "Tuscany": [11.2558, 43.7696],
  "Portland": [-122.6765, 45.5231],
  "Miami": [-80.1918, 25.7617],
  "Dubai": [55.2708, 25.2048],
  "Bali": [115.1889, -8.4095],
  "Tokyo": [139.6917, 35.6895],
  "Greece": [21.8243, 39.0742],
  "Scotland": [-4.2026, 56.4907],
  "Boston": [-71.0589, 42.3601],
  "Montana": [-110.3626, 46.8797],
  "Costa Rica": [-84.0907, 9.7489],
  "Maldives": [73.2207, 3.2028],
  "Phuket": [98.3923, 7.8804],
  "Cotswolds": [-1.8415, 51.8330],
  "Charleston": [-79.9311, 32.7765],
  "New Hampshire": [-71.5724, 43.1939],
  "Banff": [-115.5728, 51.1784],
  "Amsterdam": [4.9041, 52.3676],
  "Serengeti": [34.8888, -2.3333],
};

(async () => {
  await mongoose.connect(MONGO_URL);
  console.log("✅ Connected to DB");

  const listings = await Listing.find({});
  let updated = 0;

  for (let listing of listings) {
    try {
      if (!listing.location) continue;

      // Find matching city
      let coords = null;
      for (let city in cityCoordinates) {
        if (listing.location.toLowerCase().includes(city.toLowerCase())) {
          coords = cityCoordinates[city];
          break;
        }
      }

      if (coords) {
        listing.geometry = {
          type: "Point",
          coordinates: coords,
        };
        await listing.save();
        console.log(`📍 Updated: ${listing.title} (${listing.location})`);
        updated++;
      } else {
        console.log(`⚠️ No coordinates found for: ${listing.location}`);
      }
    } catch (err) {
      console.log(`⚠️ Error updating: ${listing.title} - ${err.message}`);
    }
  }

  console.log(`\n🎉 Updated ${updated} listings!`);
  mongoose.connection.close();
})();
