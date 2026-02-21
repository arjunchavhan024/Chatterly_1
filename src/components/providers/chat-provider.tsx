"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import { Id } from "../../../convex/_generated/dataModel";

interface ChatContextType {
    selectedConversation: Id<"conversations"> | null;
    setSelectedConversation: (id: Id<"conversations"> | null) => void;
    selectedUser: Id<"users"> | null;
    setSelectedUser: (id: Id<"users"> | null) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider = ({ children }: { children: ReactNode }) => {
    const [selectedConversation, setSelectedConversation] = useState<Id<"conversations"> | null>(null);
    const [selectedUser, setSelectedUser] = useState<Id<"users"> | null>(null);

    return (
        <ChatContext.Provider
            value={{
                selectedConversation,
                setSelectedConversation,
                selectedUser,
                setSelectedUser,
            }}
        >
            {children}
        </ChatContext.Provider>
    );
};

export const useChat = () => {
    const context = useContext(ChatContext);
    if (context === undefined) {
        throw new Error("useChat must be used within a ChatProvider");
    }
    return context;
};
