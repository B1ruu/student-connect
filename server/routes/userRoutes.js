import { Router } from "express";
import { getUser, listUsers, updateUser } from "../controllers/userController.js";

const router = Router();

router.get("/", listUsers);
router.get("/:id", getUser);
router.patch("/:id", updateUser);

export default router;

