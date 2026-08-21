import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import Project from "./models/Project.js";
import User from "./models/User.js";

const userData = [
  {
    name: "Biru",
    email: "biru@studentconnect.local",
    role: "B.Tech Undergraduate · 2nd Year",
    skills: ["C", "C++", "JavaScript", "React", "Git", "Problem Solving"],
    interests: ["Technology", "Software Development", "Innovation"],
    bio: "Interested in technology, software development and innovative projects.",
    color: "blue",
    match: 100,
  },
  {
    name: "Arjun Sharma",
    email: "arjun@studentconnect.local",
    role: "Full Stack Developer",
    skills: ["React", "Node.js", "MongoDB"],
    interests: ["Campus Tools", "APIs"],
    bio: "Full stack developer who enjoys turning campus problems into useful products.",
    color: "blue",
    match: 96,
  },
  {
    name: "Priya Nair",
    email: "priya@studentconnect.local",
    role: "UI/UX Designer",
    skills: ["Figma", "UI/UX", "Research"],
    interests: ["Design Systems", "User Research"],
    bio: "Designer focused on simple, accessible student experiences.",
    color: "purple",
    match: 91,
  },
  {
    name: "Rahul Verma",
    email: "rahul@studentconnect.local",
    role: "AI/ML Developer",
    skills: ["Python", "Machine Learning", "TensorFlow"],
    interests: ["AI", "Data"],
    bio: "AI/ML developer exploring practical tools for education and wellbeing.",
    color: "green",
    match: 87,
  },
];

async function seed() {
  await connectDB();
  await Project.deleteMany({});
  await User.deleteMany({});

  const users = await User.insertMany(userData);
  const byName = Object.fromEntries(users.map((user) => [user.name, user]));

  await Project.insertMany([
    {
      title: "Smart Campus Assistant",
      description: "Build an AI-powered assistant for students and campus services.",
      skills: ["Python", "AI", "React"],
      creator: byName["Arjun Sharma"]._id,
      members: [byName["Arjun Sharma"]._id, byName.Biru._id, byName["Rahul Verma"]._id],
      maxMembers: 5,
      category: "AI & Education",
      roles: [{ name: "Frontend Developer" }, { name: "ML Developer" }],
    },
    {
      title: "Student Marketplace",
      description: "A platform for students to buy, sell and exchange useful items.",
      skills: ["React", "Node.js", "MongoDB"],
      creator: byName.Biru._id,
      members: [byName.Biru._id, byName["Priya Nair"]._id],
      maxMembers: 4,
      category: "Community",
      roles: [{ name: "Backend Developer" }, { name: "Product Designer" }],
    },
    {
      title: "Health & Fitness Tracker",
      description: "Track workouts, habits and fitness goals in one place.",
      skills: ["Flutter", "Firebase", "UI/UX"],
      creator: byName["Priya Nair"]._id,
      members: [byName["Priya Nair"]._id, byName["Rahul Verma"]._id, byName["Arjun Sharma"]._id],
      maxMembers: 5,
      category: "Health",
      roles: [{ name: "Mobile Developer" }],
    },
  ]);

  console.log("Seed complete: 4 users and 3 projects created.");
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error(`Seed failed: ${error.message}`);
  await mongoose.disconnect();
  process.exitCode = 1;
});
