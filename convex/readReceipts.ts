import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const markRead = mutation({
    args: { conversationId: v.id("conversations") },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return;

        const user = await ctx.db
            .query("users")
            .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (!user) return;

        const existing = await ctx.db
            .query("readReceipts")
            .withIndex("by_user_and_conversation", (q) =>
                q.eq("userId", user._id).eq("conversationId", args.conversationId)
            )
            .unique();

        if (existing) {
            await ctx.db.patch(existing._id, { lastReadTime: Date.now() });
        } else {
            await ctx.db.insert("readReceipts", {
                userId: user._id,
                conversationId: args.conversationId,
                lastReadTime: Date.now(),
            });
        }
    },
});

export const getUnreadCount = query({
    args: { conversationId: v.id("conversations") },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return 0;

        const user = await ctx.db
            .query("users")
            .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (!user) return 0;

        const receipt = await ctx.db
            .query("readReceipts")
            .withIndex("by_user_and_conversation", (q) =>
                q.eq("userId", user._id).eq("conversationId", args.conversationId)
            )
            .unique();

        const lastReadTime = receipt?.lastReadTime ?? 0;

        const messages = await ctx.db
            .query("messages")
            .withIndex("by_conversationId", (q) => q.eq("conversationId", args.conversationId))
            .filter((q) => q.gt(q.field("_creationTime"), lastReadTime))
            .filter((q) => q.neq(q.field("senderId"), user._id))
            .collect();

        return messages.length;
    },
});
