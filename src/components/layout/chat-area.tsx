"use client";

import { useChat } from "../providers/chat-provider";
import { MessageSquare, Send, Loader2, ArrowDown } from "lucide-react";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { useState, useRef, useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { ScrollArea } from "../ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { format } from "date-fns";

export const ChatArea = () => {
    const { selectedConversation, selectedUser, setSelectedConversation, setSelectedUser } = useChat();

    const [content, setContent] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const [showScrollButton, setShowScrollButton] = useState(false);

    const sendMessage = useMutation(api.messages.send);
    const updatePresence = useMutation(api.presence.updatePresence);
    const markRead = useMutation(api.readReceipts.markRead);

    const scrollRef = useRef<HTMLDivElement>(null);
    const scrollAreaRef = useRef<HTMLDivElement>(null);

    const messages = useQuery(
        api.messages.getMessages,
        selectedConversation ? { conversationId: selectedConversation } : "skip"
    );

    const otherUser = useQuery(
        api.users.getUser,
        selectedUser ? { userId: selectedUser } : "skip"
    );

    const presence = useQuery(
        api.presence.getPresence,
        selectedUser ? { userId: selectedUser } : "skip"
    );

    useEffect(() => {
        if (selectedConversation) {
            markRead({ conversationId: selectedConversation });
        }
    }, [selectedConversation, messages, markRead]);

    useEffect(() => {
        if (!showScrollButton && scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, showScrollButton]);

    useEffect(() => {
        if (!selectedConversation) return;

        const timeout = setTimeout(() => {
            if (isTyping) {
                setIsTyping(false);
                updatePresence({ isTyping: false, conversationId: selectedConversation });
            }
        }, 3000);

        return () => clearTimeout(timeout);
    }, [content, isTyping, selectedConversation, updatePresence]);

    const handleScroll = (e: any) => {
        const target = e.target;
        const isAtBottom = target.scrollHeight - target.scrollTop <= target.clientHeight + 100;
        setShowScrollButton(!isAtBottom);
    };

    const scrollToBottom = () => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
        setShowScrollButton(false);
    };

    const handleContentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setContent(e.target.value);
        if (!isTyping && selectedConversation) {
            setIsTyping(true);
            updatePresence({ isTyping: true, conversationId: selectedConversation });
        }
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!content.trim() || !selectedConversation) return;

        try {
            const messageContent = content.trim();
            setContent("");
            setIsTyping(false);
            updatePresence({ isTyping: false, conversationId: selectedConversation });

            await sendMessage({
                conversationId: selectedConversation,
                content: messageContent,
                type: "text",
            });
            scrollToBottom();
        } catch (error) {
            console.error("Failed to send message:", error);
        }
    };

    if (!selectedConversation) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center bg-accent/5 p-4">
                <div className="text-center space-y-4 max-w-sm">
                    <div className="bg-primary/10 w-24 h-24 rounded-full flex items-center justify-center mx-auto transition-transform hover:scale-110 duration-300">
                        <MessageSquare className="h-12 w-12 text-primary" />
                    </div>
                    <h2 className="text-3xl font-bold tracking-tight">Your Inbox</h2>
                    <p className="text-muted-foreground text-lg">
                        Pick a contact from the sidebar and start your real-time conversation.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 flex flex-col h-full bg-background overflow-hidden relative">
            {/* Header */}
            <div className="p-4 border-b flex items-center justify-between bg-card shrink-0 z-10">
                <div className="flex items-center gap-3">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="md:hidden -ml-2 h-8 w-8"
                        onClick={() => {
                            setSelectedConversation(null);
                            setSelectedUser(null);
                        }}
                    >
                        <MessageSquare className="h-5 w-5" />
                    </Button>
                    {otherUser ? (

                        <>
                            <div className="relative">
                                <Avatar className="h-10 w-10">
                                    <AvatarImage src={otherUser.image} />
                                    <AvatarFallback>{otherUser.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                {presence?.isOnline && (
                                    <div className="absolute bottom-0 right-0 h-3 w-3 bg-green-500 border-2 border-card rounded-full" />
                                )}
                            </div>
                            <div>
                                <h2 className="font-semibold">{otherUser.name}</h2>
                                <p className="text-xs text-muted-foreground transition-all">
                                    {presence?.isTyping && presence.conversationId === selectedConversation
                                        ? <span className="text-primary font-medium animate-pulse">typing...</span>
                                        : (presence?.isOnline ? "Online" : "Offline")}
                                </p>
                            </div>
                        </>
                    ) : (
                        <div className="flex items-center gap-2">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span className="text-sm text-muted-foreground">Loading chat...</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Messages */}
            <ScrollArea
                className="flex-1 bg-zinc-50/50 dark:bg-zinc-900/50"
                onScrollCapture={handleScroll}
            >
                <div className="p-4 space-y-6">
                    {messages?.map((msg) => {
                        const isOther = msg.senderId === selectedUser;
                        return (
                            <div
                                key={msg._id}
                                className={`flex ${isOther ? "justify-start" : "justify-end"} group animate-in fade-in slide-in-from-bottom-2 duration-300`}
                            >
                                <div className="max-w-[80%] space-y-1">
                                    <div
                                        className={`p-3 px-4 rounded-2xl shadow-sm ${isOther
                                            ? "bg-card text-card-foreground rounded-tl-none border"
                                            : "bg-primary text-primary-foreground rounded-tr-none"
                                            }`}
                                    >
                                        <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{msg.content}</p>
                                    </div>
                                    <p className={`text-[10px] text-muted-foreground ${isOther ? "text-left pl-1" : "text-right pr-1"}`}>
                                        {format(msg._creationTime, "h:mm a")}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                    <div ref={scrollRef} />
                </div>

                {!messages && (
                    <div className="flex-1 flex items-center justify-center h-full">
                        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    </div>
                )}

                {messages?.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full py-20 text-center opacity-50">
                        <MessageSquare className="h-12 w-12 mb-4" />
                        <p>No messages yet. Say hello!</p>
                    </div>
                )}
            </ScrollArea>

            {/* Scroll to bottom button */}
            {showScrollButton && (
                <Button
                    size="sm"
                    variant="secondary"
                    className="absolute bottom-20 right-8 rounded-full shadow-lg animate-in zoom-in duration-200"
                    onClick={scrollToBottom}
                >
                    <ArrowDown className="h-4 w-4 mr-2" />
                    New messages
                </Button>
            )}

            {/* Input */}
            <div className="p-4 border-t bg-card shrink-0 z-10">
                <form onSubmit={handleSendMessage} className="flex gap-2 max-w-4xl mx-auto">
                    <Input
                        placeholder="Write a message..."
                        value={content}
                        onChange={handleContentChange}
                        className="flex-1 bg-muted/50 border-none focus-visible:ring-1 focus-visible:ring-primary h-11 px-4"
                    />
                    <Button
                        type="submit"
                        size="icon"
                        disabled={!content.trim()}
                        className="h-11 w-11 shrink-0 transition-all active:scale-90"
                    >
                        <Send className="h-5 w-5" />
                    </Button>
                </form>
            </div>
        </div>
    );
};
