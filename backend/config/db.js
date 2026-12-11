import mongoose from "mongoose"

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log("Database is connencted")
  } catch (error) {
    console.log(`Database error ${error}`)
  }
}

export default connectDB