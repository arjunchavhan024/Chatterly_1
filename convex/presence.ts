import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const updatePresence = mutation({
    args: {
        isTyping: v.boolean(),
        conversationId: v.optional(v.id("conversations")),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return;

        const user = await ctx.db
            .query("users")
            .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (!user) return;

        const existing = await ctx.db
            .query("presence")
            .withIndex("by_userId", (q) => q.eq("userId", user._id))
            .unique();

        if (existing) {
            await ctx.db.patch(existing._id, {
                lastSeen: Date.now(),
                isTyping: args.isTyping,
                conversationId: args.conversationId,
            });
        } else {
            await ctx.db.insert("presence", {
                userId: user._id,
                lastSeen: Date.now(),
                isTyping: args.isTyping,
                conversationId: args.conversationId,
            });
        }

        // Also update user's online status in the users table
        await ctx.db.patch(user._id, { isOnline: true });
    },
});

export const getPresence = query({
    args: { userId: v.id("users") },
    handler: async (ctx, args) => {
        const presence = await ctx.db
            .query("presence")
            .withIndex("by_userId", (q) => q.eq("userId", args.userId))
            .unique();

        if (!presence) return null;

        // If not seen in 30 seconds, consider offline
        const isOnline = Date.now() - presence.lastSeen < 30000;
        return { ...presence, isOnline };
    },
});
