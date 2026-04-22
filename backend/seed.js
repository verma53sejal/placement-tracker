require("dotenv").config();
const mongoose = require("mongoose");
const Problem = require("./models/Problem");
const problemsData = require("./data/problems_data");

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("Connected to MongoDB for seeding...");

    // Clear existing problems
    await Problem.deleteMany({});
    console.log("Cleared existing problems.");

    // Insert new problems
    await Problem.insertMany(problemsData);
    console.log(`Successfully seeded ${problemsData.length} problems!`);

    mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error("Seeding failed:", err);
    process.exit(1);
  }
};

seedDB();
