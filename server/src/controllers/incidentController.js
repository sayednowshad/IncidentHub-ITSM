import { validationResult } from "express-validator";
import Incident from "../models/Incident.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const failValidation = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: "Validation failed", errors: errors.array() });
    return true;
  }
  return false;
};

export const listIncidents = asyncHandler(async (req, res) => {
  const { status, severity, search } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (severity) filter.severity = severity;
  if (search) {
    const safe = search.trim().slice(0, 100);
    filter.$or = [
      { title: { $regex: safe, $options: "i" } },
      { description: { $regex: safe, $options: "i" } },
      { service: { $regex: safe, $options: "i" } }
    ];
  }
  const incidents = await Incident.find(filter).sort({ createdAt: -1 }).limit(200);
  res.json(incidents);
});

export const getIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) return res.status(404).json({ message: "Incident not found" });
  res.json(incident);
});

export const createIncident = asyncHandler(async (req, res) => {
  if (failValidation(req, res)) return;
  const { title, description, severity, assignee, service, reportedBy, slaHours } = req.body;
  const hours = Number(slaHours || (severity === "Critical" ? 1 : severity === "High" ? 4 : 24));
  const incident = await Incident.create({
    title, description, severity, assignee, service, reportedBy,
    slaHours: hours,
    dueAt: new Date(Date.now() + hours * 60 * 60 * 1000),
    activities: [{ message: "Incident created", actor: reportedBy || "Demo User" }]
  });
  res.status(201).json(incident);
});

export const updateIncident = asyncHandler(async (req, res) => {
  if (failValidation(req, res)) return;
  const incident = await Incident.findById(req.params.id);
  if (!incident) return res.status(404).json({ message: "Incident not found" });

  const allowed = ["title", "description", "severity", "assignee", "service"];
  for (const key of allowed) {
    if (req.body[key] !== undefined) incident[key] = req.body[key];
  }
  incident.activities.push({ message: "Incident details updated", actor: req.body.actor || "Demo User" });
  await incident.save();
  res.json(incident);
});

export const changeStatus = asyncHandler(async (req, res) => {
  if (failValidation(req, res)) return;
  const { status, actor = "Demo User", comment = "" } = req.body;
  const incident = await Incident.findById(req.params.id);
  if (!incident) return res.status(404).json({ message: "Incident not found" });

  if (incident.status === "Resolved" && status !== "Resolved") {
    return res.status(409).json({ message: "Resolved incidents cannot be reopened in this demo workflow." });
  }
  if (incident.status === status) {
    return res.status(200).json(incident);
  }

  incident.status = status;
  incident.resolvedAt = status === "Resolved" ? new Date() : null;
  incident.activities.push({
    message: `Status changed to ${status}${comment ? ` — ${comment}` : ""}`,
    actor
  });
  await incident.save();
  res.json(incident);
});

export const addActivity = asyncHandler(async (req, res) => {
  if (failValidation(req, res)) return;
  const incident = await Incident.findById(req.params.id);
  if (!incident) return res.status(404).json({ message: "Incident not found" });
  incident.activities.push({ message: req.body.message, actor: req.body.actor || "Demo User" });
  await incident.save();
  res.status(201).json(incident);
});

export const deleteIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.findByIdAndDelete(req.params.id);
  if (!incident) return res.status(404).json({ message: "Incident not found" });
  res.json({ message: "Incident deleted" });
});

export const getStats = asyncHandler(async (req, res) => {
  const [counts, severityCounts, recent] = await Promise.all([
    Incident.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Incident.aggregate([{ $match: { status: { $ne: "Resolved" } } }, { $group: { _id: "$severity", count: { $sum: 1 } } }]),
    Incident.find().sort({ createdAt: -1 }).limit(5).select("title severity status createdAt dueAt")
  ]);

  const byStatus = Object.fromEntries(counts.map(x => [x._id, x.count]));
  const bySeverity = Object.fromEntries(severityCounts.map(x => [x._id, x.count]));
  const total = Object.values(byStatus).reduce((a, b) => a + b, 0);
  const open = (byStatus.Open || 0) + (byStatus["In Progress"] || 0);
  const overdue = await Incident.countDocuments({ status: { $ne: "Resolved" }, dueAt: { $lt: new Date() } });

  res.json({
    total, open, inProgress: byStatus["In Progress"] || 0,
    resolved: byStatus.Resolved || 0, overdue,
    byStatus, bySeverity, recent
  });
});
