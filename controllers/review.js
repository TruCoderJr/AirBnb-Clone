const ExpressError = require("../utils/ExpressError");
const Listing = require("../models/listing");
const Review = require("../models/review");

module.exports.addReview = async (req, res) => {
  const listing = await Listing.findById(req.params.id); 

  if (!listing) {
    throw new ExpressError(404, "Listing not found");
  }

  const newReview = new Review(req.body.review); 
  newReview.author = req.user._id;
  await newReview.save(); 

  listing.review.push(newReview); 
  await listing.save();

  req.flash("success", "New review is added succesfully!!");
  res.redirect(`/listings/${listing._id}`); 
};

module.exports.destroyReview = async (req, res) => {
  let { id, rewId } = req.params;

  await Listing.findByIdAndUpdate(id, { $pull: { review: rewId } });
  await Review.findByIdAndDelete(rewId);
  req.flash("success", "Review is deleted succesfully!!");
  res.redirect(`/listings/${id}`);
};
