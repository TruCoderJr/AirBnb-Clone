const { listingSchema } = require("./schema");
const Listing = require("./models/listing");
const Review = require("./models/review");

module.exports.validateListing = (req, res, next) => {
  const { error } = listingSchema.validate(req.body);

  if (error) {
    const msg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, msg);
  } else {
    next();
  }
};

// middleware.js
module.exports.isLoggedIn = (req, res, next) => {
  console.log("i am in isLoggedIn");

  if (!req.isAuthenticated()) {
    req.session.redirectUrl = req.originalUrl;

    req.flash("error", "You must be logged in first!");
    return res.redirect("/user/login");
  } else {
    req.session.redirectUrl = req.originalUrl;
  }

  next();
};

module.exports.saveReturnTo = (req, res, next) => {
  console.log("i am in saveReturnTo");
  // console.log(req.params);
  // console.log(req.query.query);

  // console.log(req.session, req.originalUrl);
  // if (req.session.redirectUrl == undefined) {
  //     req.session.redirectUrl = req.originalUrl;
  // }

  if (req.session.redirectUrl) {
    res.locals.saveRedirectUrl = req.session.redirectUrl;
    console.log("res.locals.saveRedirectUrl", res.locals.saveRedirectUrl);
  }
  next();
};

module.exports.isOwner = async (req, res, next) => {
  const { id } = req.params;
  console.log(id);

  const details = await Listing.findById(id);
  console.log("i am in isowner");

  console.log("req.user._id :", req.user._id);
  console.log("details.owner[0]:", details.owner[0]);

  if (!details.owner[0].equals(req.user._id)) {
    req.flash("error", "You don't have permission to perform this action");
    console.log("You don't have permission");
    console.log(req.session.redirectUrl, req.originalUrl);
    delete req.session.redirectUrl;
    console.log(req.session.redirectUrl, req.originalUrl);
    return res.redirect(`/listings/${id}`);
  }
  console.log(req.session.redirectUrl, req.originalUrl);

  next();
};

module.exports.isAuthor = async (req, res, next) => {
  console.log("I am in isAuthor");
  
  const {id, rewId } = req.params;
  console.log(id);

  const review = await Review.findById(rewId);

  console.log("req.user._id : ", req.user);
  console.log("review.author._id : ",review.author);
  
  

  if (!review.author.equals(req.user._id)) {
    req.flash("error", "You don't have permission to perform this action");
    console.log("You don't have permission");
    return res.redirect(`/listings/${id}`);
  }
  // console.log(req.session.redirectUrl, req.originalUrl);

  next();
};

// middleware/saveRedirectUrl.js
module.exports.saveRedirectUrl = (req, res, next) => {
  if (!req.session) {
    throw new Error("Session middleware not configured");
  }

  // agar user listings ya uske id wale page pe hai to uska path save kar lo
  if (req.originalUrl.startsWith("/listings")) {
    req.session.returnTo = req.originalUrl;
  }

  next();
}


// module.exports.isLoggedIn = (req, res, next) => {
//   console.log("i am in isLoggedIn");
//   // if (!req.isAuthenticated()) {
//   //   req.session.returnTo = req.originalUrl; // store the page they wanted
//   //   return res.redirect("/user/login");
//   // }

//   if (!req.isAuthenticated()) {
//     req.flash("error", "you must be logged in to create listing!");
//     req.session.redirectUrl = req.originalUrl;
//     console.log("req.originalUrl", req.originalUrl);

//     // let url = req.session.redirectUrl;
//     // console.log(url);

//     // let urlArr = url.toString().split("/");

//     // console.log(urlArr);

//     // url = "";
//     // for (const str of urlArr) {
//     //   if (str == "checkUser?") {
//     //     break;
//     //   } else if(str != ""){
//     //     url += "/";
//     //     url += str;
//     //     // console.log(url);
//     //   }
//     // }
//     // detete saveRedirectUrl;2
//     res.locals.saveRedirectUrl = req.session.redirectUrl;
//     // console.log("res.locals.newRedirectUrl", res.locals.saveRedirectUrl);

//     // req.session.deleteRequest = { id: req.params.id };

//     return res.redirect("/user/login");
//   }
//   next();
// };

// module.exports.isLoggedIn = (req, res, next) => {
//   console.log("i am in isLoggedIn");

//   if (!req.isAuthenticated()) {
//     console.log(req.method);

//     if (req.method === "DELETE") {
//       req.session.deleteRequest = { id: req.params.id };
//     } else {
//       req.session.redirectUrl = req.originalUrl;
//     }

//     req.flash("error", "you must be logged in to create listing!");
//     return res.redirect("/user/login");
//   }
//   next();
// };
