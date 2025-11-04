import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// Database schema for todos
export default defineSchema({
  todos: defineTable({
    title: v.string(), // Todo title text
    completed: v.boolean(), // Whether the todo is completed
    sortIndex: v.number(), // Used for drag & drop ordering (lower = higher in list)
    createdAt: v.number(), // Timestamp when created
    updatedAt: v.number(), // Timestamp when last updated
  })
    // Indexes for faster queries
    .index("by_sortIndex", ["sortIndex"]) // For ordering todos
    .index("by_completed", ["completed"]), // For filtering completed todos
});

