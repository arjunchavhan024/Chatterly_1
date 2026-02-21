"use client";

import { useUser } from "@clerk/nextjs";
import { useMutation, useConvexAuth } from "convex/react";

import { api } from "../../../convex/_generated/api";
import { useEffect } from "react";

export const UserStorageSync = () => {
    const { user } = useUser();
    const { isAuthenticated } = useConvexAuth();
    const storeUser = useMutation(api.users.storeUser);

    useEffect(() => {
        if (!user || !isAuthenticated) return;

        const syncUser = async () => {
            try {
                await storeUser({
                    name: user.fullName || user.username || "Anonymous",
                    email: user.emailAddresses[0]?.emailAddress || "",
                    image: user.imageUrl || "",
                    clerkId: user.id,
                });
            } catch (error) {
                console.error("Failed to sync user to Convex:", error);
            }
        };

        syncUser();
    }, [user, isAuthenticated, storeUser]);

    return null;
};

