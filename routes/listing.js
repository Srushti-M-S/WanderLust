const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
// const ExpressError = require("../utils/ExpressError.js");
// const { listingSchema } = require("../schema.js");
const Listing = require("../models/listing.js");
const { isLoggedIn, isOwner, validateListing } = require("../middleware.js");

const listingController = require("../controllers/listings.js");
const multer  = require('multer');
const{storage} =require("../cloudConfig.js");
const upload = multer({ storage });

router
.route("/")
.get( wrapAsync(listingController.index))

.post( 
  isLoggedIn, 
  upload.single('listing[image]'),
  validateListing,
   wrapAsync(listingController.createListing)
);
// .post( upload.single('listing[image]'), (req, res) => {
//   res.send(req.file);
// });

//New Route
router.get("/new", isLoggedIn, listingController.renderNewForm);

router
.route("/:id")
.get( wrapAsync(listingController.showListing))
.put(
   isLoggedIn,
  isOwner,
  upload.single('listing[image]'),
   validateListing,
  wrapAsync(listingController.updateListing)
)
.delete( 
  isLoggedIn,
  isOwner,
  wrapAsync(listingController.destroyListing)
);

//Edit Route
router.get("/:id/edit", isLoggedIn,
  isOwner,
  wrapAsync(listingController.renderEditForm));

// const validateListing = (req, res, next) => {
// let {error} = listingSchema.validate(req.body);
   
//     if(error){
//       let errMsg = error.details.map(el => el.message).join(",");
//       throw new ExpressError(400, errMsg);  
//     }else{
//       next();
//     }
// };

//Index Route
// router.get("/", wrapAsync(listingController.index));
  //index is in the controllers.listings.js

  // (req, res) => {
  // console.log(req.user);
  // if(!req.isAuthenticated()) {
  //   req.flash("error", "You must be logged in to create a new listing!");
  //   return res.redirect("/login");
  // }
//   res.render("listings/new.ejs");
// });

//Show Route
// router.get("/:id", wrapAsync(listingController.showListing));

//Create Route
// router.post(
//   "/", isLoggedIn, validateListing,
//    wrapAsync(listingController.createListing)
// );

//Update Route
// router.put("/:id",
//    isLoggedIn,
//   isOwner,
//    validateListing,
//   wrapAsync(listingController.updateListing
//   // let listing = await Listing.findById(id);
//   // if(!listing.owner._id.equals(res.locals.currUser._id)){
//   //   req.flash("error","You don't have permission to edit");
//   //   return res.redirect(`/listings/${id}`);
//   // }
//   ));

//Delete Route
// router.delete("/:id", isLoggedIn,
//   isOwner,
//   wrapAsync(listingController.destroyListing));

module.exports = router;