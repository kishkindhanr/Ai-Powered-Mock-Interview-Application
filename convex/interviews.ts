import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

/* ================= CREATE ================= */
export const createInterview = mutation({
  args: {
    userId: v.string(),
    jobTitle: v.string(),
    interviewType: v.string(),
    score: v.number(),
    duration: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("interviews", {
      ...args,
      createdAt: Date.now(),
    });
  },
});

/* ================= READ ================= */
export const getUserInterviews = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("interviews")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .collect();
  },
});
