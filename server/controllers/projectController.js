import mongoose from "mongoose";
import Project from "../models/Project.js";
import User from "../models/User.js";

function serializeProject(project) {
  const members = Array.isArray(project.members) ? project.members : [];
  const maxMembers = project.maxMembers || members.length;

  return {
    _id: project._id,
    title: project.title,
    description: project.description,
    skills: project.skills,
    category: project.category,
    status: project.status,
    deadline: project.deadline,
    creator: project.creator,
    members: members.length,
    memberIds: members.map((member) => member?._id || member),
    needed: Math.max(maxMembers - members.length, 0),
    maxMembers,
    roles: project.roles || [],
    createdAt: project.createdAt,
  };
}

export async function listProjects(req, res) {
  try {
    const projects = await Project.find()
      .populate("creator", "name role")
      .populate("members", "name role")
      .sort({ createdAt: -1 });
    res.json(projects.map(serializeProject));
  } catch (error) {
    res.status(500).json({ message: "Unable to load projects.", error: error.message });
  }
}

export async function getProject(req, res) {
  try {
    const project = await Project.findById(req.params.id)
      .populate("creator", "name role")
      .populate("members", "name role");
    if (!project) return res.status(404).json({ message: "Project not found." });
    res.json(serializeProject(project));
  } catch (error) {
    res.status(400).json({ message: "Invalid project id.", error: error.message });
  }
}

export async function createProject(req, res) {
  try {
    const { title, description, skills = [], creatorId, maxMembers, category, deadline, roles = [] } = req.body;

    if (!title || !description || !creatorId) {
      return res.status(400).json({ message: "title, description, and creatorId are required." });
    }
    if (!mongoose.isValidObjectId(creatorId)) {
      return res.status(400).json({ message: "creatorId is invalid." });
    }

    const creator = await User.findById(creatorId);
    if (!creator) return res.status(404).json({ message: "Creator not found." });

    const project = await Project.create({
      title,
      description,
      skills: Array.isArray(skills) ? skills : [],
      creator: creatorId,
      members: [creatorId],
      maxMembers: Math.max(Number(maxMembers) || 5, 1),
      category,
      deadline: deadline || undefined,
      roles: Array.isArray(roles) ? roles : [],
    });

    const populated = await project.populate([
      { path: "creator", select: "name role" },
      { path: "members", select: "name role" },
    ]);
    res.status(201).json(serializeProject(populated));
  } catch (error) {
    res.status(400).json({ message: "Unable to create project.", error: error.message });
  }
}

export async function joinProject(req, res) {
  try {
    const { userId } = req.body;
    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(400).json({ message: "A valid userId is required." });
    }

    const [project, user] = await Promise.all([
      Project.findById(req.params.id),
      User.findById(userId),
    ]);
    if (!project) return res.status(404).json({ message: "Project not found." });
    if (!user) return res.status(404).json({ message: "User not found." });
    if (project.status !== "Open") return res.status(409).json({ message: "This project is closed." });
    if (project.members.some((member) => member.toString() === userId)) {
      return res.status(409).json({ message: "You are already a member of this project." });
    }
    if (project.members.length >= project.maxMembers) {
      return res.status(409).json({ message: "This project has no open positions." });
    }

    project.members.push(userId);
    if (project.members.length >= project.maxMembers) project.status = "Closed";
    await project.save();

    const populated = await project.populate([
      { path: "creator", select: "name role" },
      { path: "members", select: "name role" },
    ]);
    res.json(serializeProject(populated));
  } catch (error) {
    res.status(400).json({ message: "Unable to join project.", error: error.message });
  }
}

