const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync");
const listingController = require("../controllers/listings");
const {
  validateListing,
  saveReturnTo,
  isLoggedIn,
  isOwner,
} = require("../middleware");
const multer = require("multer");
const { storage } = require("../cloudConfig");

const upload = multer({ storage });

// delte route
router.get("/:id/delete", isLoggedIn, saveReturnTo, isOwner, wrapAsync(listingController.destroyPage));

// routes/listing.js
router.get("/confirm-delete/:id", isLoggedIn, isOwner, async (req, res) => {
  const { id } = req.params;
  const details = await Listing.findById(id);
  if (!details) {
    req.flash("error", "Listing not found!");
    return res.redirect("/listings");
  }
  res.render("listings/confirm-delete", {
    layout: "layouts/biolerplate",
    title: "Confirm Delete",
    details,
  });
});

router.get("/:id/checkUser", isLoggedIn, (req, res) => {
  res.send("test");
});

router.get("/search", listingController.search);

// Form to create new listing
router.get("/new", isLoggedIn, saveReturnTo, listingController.renderNewForm);

// Edit Form
router.get(
  "/:id/edit",
  isLoggedIn,
  isOwner,
  wrapAsync(listingController.renderEditForm)
);

router
  .route("/")
  .get(wrapAsync(listingController.index))
  .post(
    isLoggedIn,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingController.createListing)
  );

router
  .route("/:id")
  .get(wrapAsync(listingController.showListing))
  .put(
    upload.single("listing[image]"),
    isLoggedIn,
    isOwner,
    validateListing,
    wrapAsync(listingController.updateListing)
  )
  .delete(isLoggedIn, isOwner, wrapAsync(listingController.destroyListing));

module.exports = router;
