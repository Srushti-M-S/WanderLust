// const express = require('express');
// const app = express();
// const mongoose = require("mongoose");
// const Listing = require("./models/listing.js");

// const MONGO_URL = "mongodb://localhost:27017/Wanderlust";

// main()
// .then(() => {
//     console.log("Connected to MongoDB");
// }).catch((err) => {
//     console.error("Error connecting to MongoDB", err);
// });
// async function main(){
//     await mongoose.connect(MONGO_URL);
// }

// app.get("/", (req, res) => {
//     res.send("Hi! I am root");
// });

// app.get("/testListing", async (req, res) => {
//    let sampleListing = new Listing({
//     title: "Beautiful Beach House",
//     description: "A stunning beach house with breathtaking ocean views, perfect for a relaxing getaway.",
//     price: 1200,
//     location: "Calangute, Goa",
//     country: "India",
//     });
//     await sampleListing.save();
//     console.log("Sample listing saved to database");
//     res.send("Successful Testing");
// });
// app.listen(8080, () => {
//     console.log(`Server is running on port 8080`);
// });

if(process.env.NODE_ENV !="production") {
require('dotenv').config();
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
// const Listing = require("./models/listing.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
// const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
// const { listingSchema, reviewSchema} = require("./schema.js");
// const Review = require("./models/review.js");
const session = require("express-session");
const { MongoStore } = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");
require("dotenv").config();
const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

// const MONGO_URL = "mongodb://127.0.0.1:27017/Wanderlust";
const dbUrl = process.env.ATLASDB_URL;

main()
  .then(() => {
    console.log("connected to DB");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(dbUrl);
}

// async function main() {
//   await mongoose.connect(MONGO_URL);
// }

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
 app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "public")));

const store = MongoStore.create({
  mongoUrl: dbUrl,
  crypto: {
    secret: process.env.SECRET,
  },
  touchAfter: 24 * 3600,
});

store.on("error", (err) => {
  console.log("ERROR in MONGO SESSION STORE", err);
});

const sessionOptions = {
  store,
  secret: process.env.SECRET,
  resave: false,
  saveUninitialized: true,
  cookie: {
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
  },
};  

// app.get("/", (req, res) => {
//   res.send("Hi, I am root");
// });

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());
app.use(flash());

app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;
  next();
});


// app.get("/demouser", async (req, res) => {
//   let fakeUser = new User({ 
//     email: "student@gmail.com",
//     username: "delta-student"
//   });
//   let registeredUser = await User.register(fakeUser, "helloWorld");
//   res.send(registeredUser);
// });

// const validateListing = (req, res, next) => {
// let {error} = listingSchema.validate(req.body);
   
//     if(error){
//       let errMsg = error.details.map(el => el.message).join(",");
//       throw new ExpressError(400, errMsg);  
//     }else{
//       next();
//     }
// };

// const validateReview = (req, res, next) => {
// let {error} = reviewSchema.validate(req.body);
   
//     if(error){
//       let errMsg = error.details.map(el => el.message).join(",");
//       throw new ExpressError(400, errMsg);  
//     }else{
//       next();
//     }
// };

// //Index Route
// app.get("/listings", wrapAsync(async (req, res) => {
//   const allListings = await Listing.find({});
//   res.render("listings/index.ejs", { allListings });
// }));

// //New Route
// app.get("/listings/new", (req, res) => {
//   res.render("listings/new.ejs");
// });

// //Show Route
// app.get("/listings/:id", wrapAsync(async (req, res) => {
//   let { id } = req.params;
//   const listing = await Listing.findById(id).populate("reviews");
//   res.render("listings/show.ejs", { listing });
// }));

// //Create Route
// app.post(
//   "/listings", validateListing,
//    wrapAsync(async (req, res) => {

//     const newListing = new Listing(req.body.listing);
//     // if(!newListing.title){
//     //       throw new ExpressError(400, "Title is missing");
//     //     }
//     //     if(!newListing.description){
//     //       throw new ExpressError(400, "Description is missing");
//     //     }
//     //     if(!newListing.price){
//     //       throw new ExpressError(400, "Price is missing");
//     //     }
//     //     if(!newListing.location){
//     //       throw new ExpressError(400, "Location is missing");
//     //     }
//     await newListing.save();
//     res.redirect("/listings"); 
//   })
// );

// //Edit Route
// app.get("/listings/:id/edit", wrapAsync(async (req, res) => {
//   let { id } = req.params;
//   const listing = await Listing.findById(id);
//   res.render("listings/edit.ejs", { listing });
// }));

// //Update Route
// app.put("/listings/:id", validateListing,
//   wrapAsync(async (req, res) => {
    
//   let { id } = req.params;
//   await Listing.findByIdAndUpdate(id, { ...req.body.listing });
//   res.redirect(`/listings/${id}`);
// }));

// //Delete Route
// app.delete("/listings/:id", wrapAsync(async (req, res) => {
//   let { id } = req.params;
//   let deletedListing = await Listing.findByIdAndDelete(id);
//   console.log(deletedListing);
//   res.redirect("/listings");
// }));

app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);

// //Review 
// // post Route
// app.post("/listings/:id/reviews", validateReview, wrapAsync( async (req, res) => {
//   let listing = await Listing.findById(req.params.id);
//   let newReview = new Review(req.body.review);
//   listing.reviews.push(newReview);
//   await newReview.save();
//   await listing.save();
//   console.log("New review Saved");
//   res.redirect(`/listings/${listing._id}`);
// }));

// //Delete Review Route
// app.delete("/listings/:id/reviews/:reviewId", wrapAsync(async (req, res) => {
//   let { id, reviewId } = req.params;
//   await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
//    await Review.findByIdAndDelete(reviewId);
//   res.redirect(`/listings/${id}`);
// }));


app.all(/.*/, (req, res, next) => {
  next(new ExpressError(404, "Page Not Found"));
});


app.use((err, req, res, next) => {
  let { statusCode = 500, message = "Something went wrong!" } = err;
  res.status(statusCode).render("error.ejs", { message });
  // res.status(statusCode).send(message);
});

app.listen(8080, () => {
  console.log("server is listening to port 8080");
});