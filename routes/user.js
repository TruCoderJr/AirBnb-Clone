const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync");
const passport = require("passport");
const userController = require("../controllers/user");
const { saveReturnTo, saveRedirectUrl} = require("../middleware");

router
  .route("/signup")
  .get(saveReturnTo, wrapAsync(userController.signupForm))
  .post(wrapAsync(userController.signup));

router
  .route("/login")
  .get(saveRedirectUrl, wrapAsync(userController.loginForm))
  .post(saveReturnTo,
    passport.authenticate("local", {
      failureRedirect: "/user/login",
      failureFlash: true,
    }),
    userController.login
  );

router.get("/logout", saveRedirectUrl, userController.logout);

module.exports = router;
