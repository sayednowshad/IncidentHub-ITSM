import mongoose from "mongoose";

const activitySchema = new mongoose.Schema({
  message: { type: String, required: true, trim: true, maxlength: 500 },
  actor: { type: String, default: "System", trim: true },
  createdAt: { type: Date, default: Date.now }
}, { _id: true });

const incidentSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 5, maxlength: 120 },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 2000 },
  severity: { type: String, enum: ["Critical", "High", "Medium", "Low"], required: true },
  status: { type: String, enum: ["Open", "In Progress", "Resolved"], default: "Open" },
  assignee: { type: String, default: "Unassigned", trim: true, maxlength: 80 },
  service: { type: String, default: "General", trim: true, maxlength: 80 },
  reportedBy: { type: String, default: "Demo User", trim: true, maxlength: 80 },
  slaHours: { type: Number, default: 24, min: 1, max: 168 },
  dueAt: { type: Date, required: true },
  resolvedAt: { type: Date, default: null },
  activities: { type: [activitySchema], default: [] }
}, { timestamps: true });

incidentSchema.index({ status: 1, severity: 1, createdAt: -1 });
incidentSchema.index({ dueAt: 1, status: 1 });

export default mongoose.model("Incident", incidentSchema);
