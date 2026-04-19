import mongoose from "mongoose";

const MissionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  mode: {
    type: String,
    enum: ["WALK", "RUN", "CYCLE", "DRIVE", "GLIDE"],
    default: "WALK",
  },
  metrics: {
    distance: { type: Number, required: true },
    steps: { type: Number, required: true },
    points: { type: Number, required: true },
    time: { type: String, required: true }, // duration as string "MM:SS"
  },
  path: [
    {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
      t: { type: Number }
    }
  ],
  date: {
    type: String,
    required: true,
  },
  integrity: {
    score: { type: Number, default: 1 },
    flags: [String],
    avgVelocity: { type: Number },
    verified: { type: Boolean, default: true }
  }
}, { timestamps: true });

// Add index for faster queries by user
MissionSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.models.Mission || mongoose.model("Mission", MissionSchema);
