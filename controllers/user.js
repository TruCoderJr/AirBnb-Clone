const User = require("../models/user");

module.exports.signupForm = async (req, res) => {
  res.render("users/signup", {
    layout: "layouts/biolerplate",
    title: "Sign Up",
  });
};

module.exports.signup = async (req, res) => {
  try {
    let { email, username, password } = req.body;

    let newUser = new User({ email, username });

    let registeredUser = await User.register(newUser, password);
    const redirectUrl = res.locals.saveRedirectUrl || "/listings";
    req.login(registeredUser, (err) => {
      if (err) next();
      if (redirectUrl == "/listings") {
        req.flash(
          "success",
          "Congratulations, your account has been successfully created  & you are loggedin"
        );
      }
      res.redirect(redirectUrl);
    });
  } catch (error) {
    req.flash("error", error.message);
    console.log(error);

    res.redirect("/user/signup");
  }
};

module.exports.loginForm = async (req, res) => {
  res.render("users/login", {
    layout: "layouts/biolerplate",
    title: "Login",
  });
};

// module.exports.login = async (req, res) => {
//   console.log("I am in log in route");
//   // console.log(req.session.deleteRequest);

//   // if (req.session.deleteRequest) {
//   //   console.log("i am in deleteRequest");
//   //   const { id } = req.session.deleteRequest;
//   //   delete req.session.deleteRequest;
//   //   return res.redirect(`/listings/${id}/delete-direct`);
//   // }

//   // try {
//     console.log("res.locals.saveRedirectUrl:",res.locals.saveRedirectUrl);
//   //   console.log("saveRedirectUrl:",saveRedirectUrl);
//   // } catch (error) {
//   //   console.log(error);
    
//   // }

//   const redirectUrl = res.locals.saveRedirectUrl || "/listings";
//   console.log(redirectUrl);
//   if (redirectUrl === "/listings") {
//     req.flash("success", "Welcome to FeelLikeHome");
//   }
//   res.redirect(redirectUrl);
// };

// controllers/user.js
module.exports.login = async (req, res) => {
  console.log("I am in log in route");

  const redirectUrl = res.locals.saveRedirectUrl || "/listings";
  console.log("redirectUrl :", redirectUrl);
  console.log("req.session.deleteRequest :", req.session.deleteRequest);

  // If a delete was requested before login
  if (req.session.deleteRequest) {
    const listingId = req.session.deleteRequest;
    req.session.deleteRequest = null; // clear after using
    return res.redirect(`/listings/confirm-delete/${listingId}`);
  }

  if (redirectUrl === "/listings") {
    req.flash("success", "Welcome to FeelLikeHome");
  }
  res.redirect(redirectUrl);
};




module.exports.logout = (req, res, next) => {
  const redirectUrl = res.locals.saveRedirectUrl || "/listings";
  req.logout((err) => {
    if (err) return next(err);
    req.flash("success", "You have logged out successfully");
    res.redirect(redirectUrl);
  });
};
