const mongoose=require("mongoose");
const Schema=mongoose.Schema;
const Review=require("./review.js");

const listingSchema = new Schema({
    title: {
       type: String,
        required: true
       },
    description: String,

    image: {
    filename: { type: String, default: "listingimage" },
    url: {
      type: String,
      default:
        "https://images.unsplash.com/photo-1601918774946-25832a4be0d6?w=1000&auto=format&fit=crop&q=60",
      set: (v) =>
        v === ""
          ? "https://images.unsplash.com/photo-1601918774946-25832a4be0d6?w=1000&auto=format&fit=crop&q=60"
          : v,
    },
  },

    price: Number,
    location: String,
    country: String,

    geometry: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point"
      },
      coordinates: {
        type: [Number], // [lng, lat]
        default: [77.2088,28.6139]
      }
    },
    reviews:[
        {
            type:Schema.Types.ObjectId,
            ref:"Review",
        },
    ],
    owner:{
      type: Schema.Types.ObjectId,
      ref:"User",
    }
});

listingSchema.post("findOneAndDelete",async (listing)=>{
    if(listing){
        await Review.deleteMany({_id:{ $in: listing.reviews }});
    }
})


const Listing=mongoose.model("Listing",listingSchema);
module.exports=Listing;