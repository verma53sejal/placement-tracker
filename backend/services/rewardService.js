const User = require("../models/User");

/**
 * Grants credits to a user and saves the updated profile.
 */
exports.grantCredits = async (userId, amount) => {
  try {
    const user = await User.findById(userId);
    if (user) {
      user.credits += amount;
      await user.save();
    }
  } catch (error) {
    console.error("Error granting credits:", error);
  }
};
