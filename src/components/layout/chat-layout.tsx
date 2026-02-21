"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { ChatArea } from "@/components/layout/chat-area";
import { useChat } from "@/components/providers/chat-provider";

export const ChatLayout = () => {
    const { selectedConversation } = useChat();

    return (
        <div className="flex h-full w-full overflow-hidden">
            <div className={`${selectedConversation ? 'hidden md:flex' : 'flex'} h-full w-full md:w-80 shrink-0`}>
                <Sidebar />
            </div>
            <div className={`${selectedConversation ? 'flex' : 'hidden md:flex'} flex-1 h-full`}>
                <ChatArea />
            </div>
        </div>
    );
};
