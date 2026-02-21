import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const createOrGetConversation = mutation({
    args: {
        otherUserId: v.id("users"),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            throw new Error("Unauthorized");
        }

        const currentUser = await ctx.db
            .query("users")
            .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (!currentUser) {
            throw new Error("User not found");
        }

        // Check if conversation already exists
        const existing = await ctx.db
            .query("conversations")
            .filter((q) =>
                q.and(
                    q.or(
                        q.eq(q.field("participantIds"), [currentUser._id, args.otherUserId]),
                        q.eq(q.field("participantIds"), [args.otherUserId, currentUser._id])
                    )
                )
            )
            .unique();

        if (existing) {
            return existing._id;
        }

        return await ctx.db.insert("conversations", {
            participantIds: [currentUser._id, args.otherUserId],
        });
    },
});

export const getConversations = query({
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return [];

        const currentUser = await ctx.db
            .query("users")
            .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (!currentUser) return [];

        const conversations = await ctx.db
            .query("conversations")
            .filter((q) => q.eq(q.field("participantIds"), [currentUser._id])) // Simplified filter logic check
            .collect();

        // Convex filtering for arrays can be tricky, often better to check in memory if indexing is not possible
        // For this prototype, we'll collect all and check for the current user ID
        const allConversations = await ctx.db.query("conversations").collect();

        return allConversations.filter(c => c.participantIds.includes(currentUser._id));
    },
});
