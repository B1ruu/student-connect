import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    skills: { type: [String], default: [] },
    category: { type: String, default: "Student Project", trim: true },
    status: { type: String, enum: ["Open", "Closed"], default: "Open" },
    deadline: { type: Date },
    creator: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    maxMembers: { type: Number, default: 5, min: 1 },
    roles: [
      {
        name: { type: String, trim: true },
        filled: { type: Boolean, default: false },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model("Project", projectSchema);

