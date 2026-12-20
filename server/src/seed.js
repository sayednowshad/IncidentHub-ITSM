import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import Incident from "./models/Incident.js";

const samples = [
  ["Production API returning 500 errors", "Customers are receiving intermittent server errors when submitting orders.", "Critical", "Aarav Patel", "Order Service", 1],
  ["Database query latency increased", "Several reporting queries are taking longer than expected.", "High", "Maya Singh", "Database Platform", 4],
  ["Staging deployment blocked", "The latest staging deployment is failing during smoke tests.", "Medium", "Rohan Kumar", "CI/CD Platform", 24],
  ["User profile image not loading", "Profile images are intermittently missing in the account page.", "Low", "Unassigned", "Web Application", 24],
  ["Payment webhook delivery delayed", "Payment provider callbacks are arriving later than expected.", "High", "Aarav Patel", "Payment Service", 4]
];

try {
  await connectDB();
  await Incident.deleteMany({});
  for (const [title, description, severity, assignee, service, slaHours] of samples) {
    const dueAt = new Date(Date.now() + (slaHours - 2) * 60 * 60 * 1000);
    await Incident.create({
      title, description, severity, assignee, service, slaHours, dueAt,
      status: title.startsWith("Database") ? "In Progress" : "Open",
      activities: [{ message: "Sample incident created for demonstration", actor: "Seed Script" }]
    });
  }
  console.log("Seed data inserted");
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
