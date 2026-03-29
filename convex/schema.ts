import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  interviews: defineTable({
    userId: v.string(),
    jobTitle: v.string(),
    interviewType: v.string(),
    score: v.number(),
    duration: v.string(),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),
});
