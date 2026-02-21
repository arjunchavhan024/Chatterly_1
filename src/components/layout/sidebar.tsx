"use client";

import { UserButton } from "@clerk/nextjs";
import { Search, MessageSquarePlus } from "lucide-react";
import { Input } from "../ui/input";
import { ScrollArea } from "../ui/scroll-area";
import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { UserItem } from "./user-item";

export const Sidebar = () => {
    const [search, setSearch] = useState("");
    const users = useQuery(api.users.getUsers);

    const filteredUsers = users?.filter((u) =>
        u.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="w-80 border-r h-full flex flex-col bg-background shrink-0">
            <div className="p-4 border-b flex justify-between items-center bg-card">
                <h1 className="text-xl font-bold tracking-tight">Chatterly</h1>
                <div className="flex items-center gap-2">
                    <button className="p-2 hover:bg-accent rounded-full transition-colors hidden sm:block">
                        <MessageSquarePlus className="h-5 w-5" />
                    </button>
                    <UserButton afterSignOutUrl="/" />
                </div>
            </div>

            <div className="p-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search contacts..."
                        className="pl-9 bg-muted/50 border-none focus-visible:ring-1 focus-visible:ring-primary h-10"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            <ScrollArea className="flex-1 px-2">
                <div className="space-y-1 pb-4">
                    {filteredUsers?.map((user) => (
                        <UserItem key={user._id} user={user} />
                    ))}

                    {filteredUsers?.length === 0 && (
                        <div className="text-center py-12 text-muted-foreground flex flex-col items-center gap-2">
                            <Search className="h-8 w-8 opacity-20" />
                            <p className="text-sm">No contacts found</p>
                        </div>
                    )}

                    {!users && (
                        <div className="space-y-4 p-2">
                            {[1, 2, 3, 4, 5].map(i => (
                                <div key={i} className="flex items-center gap-3 animate-pulse">
                                    <div className="h-12 w-12 bg-muted rounded-full" />
                                    <div className="flex-1 space-y-2">
                                        <div className="h-4 bg-muted rounded w-1/2" />
                                        <div className="h-3 bg-muted rounded w-1/4" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </ScrollArea>
        </div>
    );
};
