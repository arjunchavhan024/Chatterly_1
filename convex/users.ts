import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const storeUser = mutation({
    args: {
        name: v.string(),
        email: v.string(),
        image: v.string(),
        clerkId: v.string(),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            throw new Error("Called storeUser without authentication");
        }

        const user = await ctx.db
            .query("users")
            .withIndex("by_clerkId", (q) => q.eq("clerkId", args.clerkId))
            .unique();

        if (user !== null) {
            // If we've seen this user before, update their record
            await ctx.db.patch(user._id, {
                name: args.name,
                email: args.email,
                image: args.image,
            });
            return user._id;
        }

        // Otherwise, create a new record
        return await ctx.db.insert("users", {
            name: args.name,
            email: args.email,
            image: args.image,
            clerkId: args.clerkId,
            isOnline: true,
        });
    },
});

export const getUsers = query({
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            return [];
        }
        const currentUser = await ctx.db
            .query("users")
            .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (!currentUser) return [];

        return await ctx.db
            .query("users")
            .filter((q) => q.neq(q.field("clerkId"), identity.subject))
            .collect();
    },
});

export const getUser = query({
    args: { userId: v.id("users") },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.userId);
    },
});
