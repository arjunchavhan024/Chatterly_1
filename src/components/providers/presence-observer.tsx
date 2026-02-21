"use client";

import { useMutation, useConvexAuth } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useEffect } from "react";

export const PresenceObserver = () => {
    const { isAuthenticated } = useConvexAuth();
    const updatePresence = useMutation(api.presence.updatePresence);

    useEffect(() => {
        if (!isAuthenticated) return;

        const interval = setInterval(() => {
            updatePresence({ isTyping: false });
        }, 10000);

        // Initial update
        updatePresence({ isTyping: false });

        return () => clearInterval(interval);
    }, [isAuthenticated, updatePresence]);

    return null;
};

