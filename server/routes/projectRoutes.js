import { Router } from "express";
import {
  createProject,
  getProject,
  joinProject,
  listProjects,
} from "../controllers/projectController.js";

const router = Router();

router.get("/", listProjects);
router.post("/", createProject);
router.get("/:id", getProject);
router.post("/:id/join", joinProject);

export default router;

