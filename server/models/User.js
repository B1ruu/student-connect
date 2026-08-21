import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true, unique: true, sparse: true },
    role: { type: String, default: "Student", trim: true },
    skills: { type: [String], default: [] },
    interests: { type: [String], default: [] },
    bio: { type: String, default: "", trim: true },
    availability: { type: String, default: "Available Now", trim: true },
    color: { type: String, default: "blue", enum: ["blue", "purple", "green", "orange"] },
    match: { type: Number, default: 85, min: 0, max: 100 },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);

