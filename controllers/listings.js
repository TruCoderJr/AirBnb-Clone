const Listing = require("../models/listing");
const passport = require("passport");

const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

module.exports.index = async (req, res) => {
  const allListings = await Listing.find({});
  res.render("listings/index", {
    layout: "layouts/biolerplate",
    title: "All Listings",
    allListings,
  });
};

module.exports.search = async (req, res) => {
  try {
    const query = req.query.q ? req.query.q.trim() : "";
    let allListings;

    console.log(query);

    if (query) {
      // Case-insensitive partial match on multiple fields
      allListings = await Listing.find({
        $or: [
          { title: { $regex: query, $options: "i" } },
          { location: { $regex: query, $options: "i" } },
          { country: { $regex: query, $options: "i" } },
          // { catogray: { $regex: query, $options: "i" } }, // uncomment if needed
        ],
      });
      console.log(allListings);
    } else {
      // If no search term, return all listings
      allListings = await Listing.find({});
    }

    res.render("listings/index", {
      layout: "layouts/biolerplate",
      title: query ? `Search results for "${query}"` : "All Listings",
      allListings,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

module.exports.renderNewForm = (req, res) => {
  console.log("Is Authenticated?", req.isAuthenticated());
  console.log("User:", req.user);
  if (!req.isAuthenticated()) {
    req.flash("error", "you must be logged in to create listing!");
    return res.redirect("/listings");
  }
  res.render("listings/new", {
    layout: "layouts/biolerplate",
    title: "Add New Listing",
  });
};

module.exports.createListing = async (req, res, next) => {
  let response = await geocodingClient
    .forwardGeocode({
      query: `${req.body.listing.location}, ${req.body.listing.country}`,
      limit: 1,
    })
    .send();

  // console.log(response.body.features[0].geometry);
  // res.send("done!")

  let data = {
  ...req.body.listing,
  geometry: response.body.features[0].geometry,
};

if (req.file != undefined) {
  const url = req.file.path;
  const filename = req.file.filename;
  data = {
    ...req.body.listing,
    geometry: response.body.features[0].geometry,
    image: {
      url,
      filename,
    },
  };
} 

  const newListing = new Listing(data);

  // console.log(req.user);
  newListing.owner = req.user._id;

  let savedlisting = await newListing.save();
  console.log(savedlisting);

  req.flash("success", "New listing is added succesfully!!");
  res.redirect("/listings");
};

module.exports.renderEditForm = async (req, res) => {
  const { id } = req.params;
  const details = await Listing.findById(id);
  if (!details) {
    req.flash("error", "Listing does not exits.!!");
    res.redirect("/listings");
  } else {
    let originalImg = details.image.url;
    originalImg = originalImg.replace("/upload", "/upload/w_300");
    res.render("listings/edit", {
      layout: "layouts/biolerplate",
      title: "Edit Listing",
      details,
      originalImg,
    });
  }
};

module.exports.updateListing = async (req, res) => {
  //
  const { id } = req.params;
  const data = {
    ...req.body.listing,
  };

  const updated = await Listing.findByIdAndUpdate(id, { ...data });
  if (typeof req.file != "undefined") {
    const url = req.file.path;
    const filename = req.file.filename;
    updated.image = { url, filename };
    await updated.save();
  }
  req.flash("success", "Listing is updated succesfully!!");
  res.redirect(`/listings/${id}`);
};

module.exports.destroyPage = async (req, res) => {
  console.log("i am in destroyPage");

  const { id } = req.params;

  const details = await Listing.findById(id);

  res.render("listings/delete", {
    layout: "layouts/biolerplate",
    title: "Edit Listing",
    details,
  });
};

module.exports.destroyListing = async (req, res) => {
  const { id } = req.params;
  const deleted = await Listing.findByIdAndDelete(id);
  console.log(deleted);

  req.flash("success", "Listing is deleted succesfully!!");
  res.redirect("/listings");
};

module.exports.showListing = async (req, res) => {
  const { id } = req.params;

  const details = await Listing.findById(id)
    .populate({ path: "review", populate: { path: "author" } })
    .populate("owner");
  if (!details) {
    req.flash("error", "Listing does not exits.!!");
    res.redirect("/listings");
  } else {
    // console.log(details.owner);

    res.render("listings/view", {
      layout: "layouts/biolerplate",
      title: details.title,
      details,
      mapToken: process.env.MAP_TOKEN,
    });
  }
};
