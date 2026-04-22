const express = require("express");
const router = express.Router();
const { register, login } = require("../controllers/authController");
const { body } = require("express-validator");

router.post(
  "/register",
  [
    body("username", "Username is required").notEmpty().trim().escape(),
    body("email", "Please include a valid email").isEmail().normalizeEmail(),
    body("password", "Please enter a password with 6 or more characters").isLength({ min: 6 })
  ],
  register
);

router.post(
  "/login",
  [
    body("email", "Please include a valid email").isEmail().normalizeEmail(),
    body("password", "Password is required").exists()
  ],
  login
);

module.exports = router;
