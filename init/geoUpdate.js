require('dotenv').config();
const mongoose = require("mongoose");
const Listing = require("../models/listing");
const { Client } = require("@googlemaps/google-maps-services-js");

const client = new Client({});
// const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
const dbUrl=process.env.ATLASDB_URL;

(async () => {
  await mongoose.connect(dbUrl);
  console.log("✅ Connected to DB");

  const listings = await Listing.find({});

  for (let listing of listings) {
    try {
      if (!listing.location) continue;

      const geoData = await client.geocode({
        params: {
          address: listing.location,
          key: process.env.MAP_TOKEN,
        },
      });

      listing.geometry = {
        type: "Point",
        coordinates: [
          geoData.data.results[0].geometry.location.lng,
          geoData.data.results[0].geometry.location.lat,
        ],
      };

      await listing.save();
      console.log(`📍 Updated: ${listing.title}`);
    } catch (err) {
      console.log(`⚠️ Could not update: ${listing.title} - ${err.message}`);
    }
  }

  console.log("🎉 All listings updated!");
  mongoose.connection.close();
})();
