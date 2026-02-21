"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { useChat } from "../providers/chat-provider";
import { Badge } from "../ui/badge";
import { useEffect, useState } from "react";

export const UserItem = ({ user }: { user: any }) => {
    const { setSelectedConversation, setSelectedUser, selectedUser: selectedUserId } = useChat();
    const createOrGetConversation = useMutation(api.conversations.createOrGetConversation);

    const [conversationId, setConversationId] = useState<any>(null);

    const isSelected = selectedUserId === user._id;

    // Optimistically getting the conversation ID to query unread count
    useEffect(() => {
        const getConv = async () => {
            const id = await createOrGetConversation({ otherUserId: user._id });
            setConversationId(id);
        };
        getConv();
    }, [user._id, createOrGetConversation]);

    const unreadCount = useQuery(
        api.readReceipts.getUnreadCount,
        conversationId ? { conversationId } : "skip"
    );

    const presence = useQuery(
        api.presence.getPresence,
        { userId: user._id }
    );

    const isOnline = presence?.isOnline;

    const handleSelectUser = async () => {
        try {
            const id = await createOrGetConversation({ otherUserId: user._id });
            setSelectedConversation(id);
            setSelectedUser(user._id);
        } catch (error) {
            console.error("Failed to start conversation:", error);
        }
    };

    return (
        <div
            onClick={handleSelectUser}
            className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all duration-200 ${isSelected
                ? "bg-primary text-primary-foreground shadow-md scale-[1.02]"
                : "hover:bg-accent"
                }`}
        >
            <div className="relative shrink-0">
                <Avatar className="h-12 w-12 border-2 border-background">
                    <AvatarImage src={user.image} />
                    <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                </Avatar>
                {isOnline && (
                    <div className={`absolute bottom-0 right-0 h-3.5 w-3.5 border-2 rounded-full ${isSelected ? "bg-green-400 border-primary" : "bg-green-500 border-background"
                        }`} />
                )}
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center pr-1">
                    <p className="font-semibold truncate">{user.name}</p>
                    {unreadCount && unreadCount > 0 && !isSelected && (
                        <Badge variant="destructive" className="h-5 w-5 flex items-center justify-center p-0 rounded-full animate-bounce">
                            {unreadCount}
                        </Badge>
                    )}
                </div>
                <p className={`text-xs truncate ${isSelected ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                    {presence?.isTyping && presence.conversationId === conversationId ? "is typing..." : (isOnline ? "Active now" : "Offline")}
                </p>

            </div>
        </div>
    );
};
