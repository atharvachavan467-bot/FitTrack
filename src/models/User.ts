import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, "Please provide a username"],
    unique: true,
  },
  email: {
    type: String,
    required: [true, "Please provide an email"],
    unique: true,
  },
  password: {
    type: String,
    required: [true, "Please provide a password"],
    select: false, // Don't return password by default
  },
  bio: {
    type: String,
    default: "Walking the edges of the digital world.",
  },
  level: {
    type: Number,
    default: 1,
  },
  stats: {
    totalDistance: { type: Number, default: 0 },
    totalPoints: { type: Number, default: 0 },
    totalMissions: { type: Number, default: 0 },
  },
}, { timestamps: true });

export default mongoose.models.User || mongoose.model("User", UserSchema);
