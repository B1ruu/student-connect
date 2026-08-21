import User from "../models/User.js";

export async function listUsers(req, res) {
  try {
    const query = {};
    if (req.query.search) {
      query.$or = [
        { name: { $regex: req.query.search, $options: "i" } },
        { role: { $regex: req.query.search, $options: "i" } },
        { skills: { $regex: req.query.search, $options: "i" } },
      ];
    }

    const users = await User.find(query).sort({ createdAt: 1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Unable to load users.", error: error.message });
  }
}

export async function getUser(req, res) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: "Invalid user id.", error: error.message });
  }
}

export async function updateUser(req, res) {
  try {
    const allowedFields = ["name", "email", "role", "skills", "interests", "bio", "availability", "color"];
    const updates = Object.fromEntries(
      Object.entries(req.body).filter(([key]) => allowedFields.includes(key))
    );

    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!user) return res.status(404).json({ message: "User not found." });
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: "Unable to update user.", error: error.message });
  }
}

