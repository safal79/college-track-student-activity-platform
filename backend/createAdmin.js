require("dotenv").config();

const mongoose = require("mongoose");
const readline = require("readline");
const User = require("./src/models/User");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question) {
  return new Promise((resolve) => {
    rl.question(question, resolve);
  });
}

async function main() {
  try {
    // Connect to MongoDB
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing from the .env file.");
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB.");

    // Get admin details
    const name = (await ask("Admin name: ")).trim();
    const email = (await ask("Admin email: ")).trim().toLowerCase();
    const password = await ask("Admin password (minimum 8 characters): ");

    // Validate input
    if (!name || !email || !password) {
      throw new Error("Name, email, and password are required.");
    }

    if (password.length < 8) {
      throw new Error("Password must contain at least 8 characters.");
    }

    // Check whether the account already exists
    const existingAdmin = await User.findOne({ email });

    if (existingAdmin) {
      if (existingAdmin.role === "admin") {
        console.log("An admin account with this email already exists.");
      } else {
        console.log("This email is already registered to a non-admin account.");
      }

      return;
    }

    // Create admin account
    // The User model hashes the password automatically before saving.
    const admin = await User.create({
      name,
      email,
      password,
      role: "admin",
      department: "IT",
    });

    console.log("\nAdmin account created successfully.");
    console.log(`Email: ${admin.email}`);
    console.log(`Role: ${admin.role}`);
  } catch (error) {
    console.error("\nAdmin creation failed:", error.message);
  } finally {
    rl.close();
    await mongoose.disconnect().catch(() => {});
  }
}

main();