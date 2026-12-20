import { Router } from "express";
import { body, param } from "express-validator";
import {
  listIncidents, getIncident, createIncident, updateIncident,
  changeStatus, addActivity, deleteIncident, getStats
} from "../controllers/incidentController.js";

const router = Router();
const idCheck = [param("id").isMongoId().withMessage("Invalid incident ID")];
const incidentFields = [
  body("title").trim().isLength({ min: 5, max: 120 }).withMessage("Title must be 5–120 characters"),
  body("description").trim().isLength({ min: 10, max: 2000 }).withMessage("Description must be 10–2000 characters"),
  body("severity").isIn(["Critical", "High", "Medium", "Low"]).withMessage("Invalid severity")
];

router.get("/stats", getStats);
router.get("/", listIncidents);
router.post("/", incidentFields, createIncident);
router.get("/:id", idCheck, getIncident);
router.put("/:id", [...idCheck, ...incidentFields], updateIncident);
router.patch("/:id/status", [
  ...idCheck,
  body("status").isIn(["Open", "In Progress", "Resolved"]).withMessage("Invalid status"),
  body("comment").optional().isString().isLength({ max: 300 })
], changeStatus);
router.post("/:id/activities", [
  ...idCheck,
  body("message").trim().isLength({ min: 2, max: 500 }).withMessage("Activity must be 2–500 characters")
], addActivity);
router.delete("/:id", idCheck, deleteIncident);

export default router;
