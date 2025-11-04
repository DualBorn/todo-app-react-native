import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get all todos ordered by their sortIndex (for drag & drop ordering)
export const list = query({
  handler: async (ctx) => {
    // Using the index makes this query faster, especially with many todos
    const todos = await ctx.db
      .query("todos")
      .withIndex("by_sortIndex")
      .order("asc")
      .collect();
    return todos;
  },
});

// Get a single todo by ID
export const get = query({
  args: { id: v.id("todos") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

// Create a new todo item
export const create = mutation({
  args: {
    title: v.string(),
  },
  handler: async (ctx, args) => {
    // Find the highest sortIndex so new todos go to the bottom
    const todos = await ctx.db
      .query("todos")
      .withIndex("by_sortIndex")
      .order("desc")
      .take(1);
    const maxSortIndex = todos.length > 0 ? todos[0].sortIndex : 0;
    const newSortIndex = maxSortIndex + 1;

    const now = Date.now();
    const todoId = await ctx.db.insert("todos", {
      title: args.title,
      completed: false,
      sortIndex: newSortIndex,
      createdAt: now,
      updatedAt: now,
    });

    return todoId;
  },
});

// Update a todo
export const update = mutation({
  args: {
    id: v.id("todos"),
    title: v.optional(v.string()),
    completed: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    const existing = await ctx.db.get(id);
    if (!existing) {
      throw new Error("Todo not found");
    }

    await ctx.db.patch(id, {
      ...updates,
      updatedAt: Date.now(),
    });

    return id;
  },
});

// Delete a todo
export const remove = mutation({
  args: { id: v.id("todos") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
    return args.id;
  },
});

// Reorder todos after drag & drop
// Takes array of todo IDs in the new order and updates their sortIndex
export const reorder = mutation({
  args: {
    todoIds: v.array(v.id("todos")),
  },
  handler: async (ctx, args) => {
    // Update each todo's sortIndex based on its position in the array
    for (let i = 0; i < args.todoIds.length; i++) {
      await ctx.db.patch(args.todoIds[i], {
        sortIndex: i + 1,
        updatedAt: Date.now(),
      });
    }
    return args.todoIds;
  },
});

// Delete all completed todos at once
export const clearCompleted = mutation({
  handler: async (ctx) => {
    // Find all completed todos using the index
    const completedTodos = await ctx.db
      .query("todos")
      .withIndex("by_completed")
      .filter((q) => q.eq(q.field("completed"), true))
      .collect();
    
    // Delete them all
    for (const todo of completedTodos) {
      await ctx.db.delete(todo._id);
    }
    
    return completedTodos.length;
  },
});

// Toggle completion status
export const toggleComplete = mutation({
  args: {
    id: v.id("todos"),
    completed: v.boolean(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      completed: args.completed,
      updatedAt: Date.now(),
    });
    return args.id;
  },
});

