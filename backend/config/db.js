import mongoose from "mongoose";

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri || !uri.startsWith("mongodb")) {
    console.error(
      "MONGODB_URI missing ya galat hai (mongodb+srv:// se shuru hona chahiye)",
    );
    process.exit(1);
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log("Database is connected");
  } catch (error) {
    console.error(`Database error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
