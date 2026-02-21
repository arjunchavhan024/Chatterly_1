"use client";

import { ChatLayout } from "@/components/layout/chat-layout";


import { Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import { SignInButton } from "@clerk/nextjs";
import { Loader2 } from "lucide-react";

export default function Home() {
  return (
    <main className="flex h-screen bg-background">
      <Authenticated>
        <ChatLayout />
      </Authenticated>


      <Unauthenticated>
        <div className="flex-1 flex flex-col items-center justify-center space-y-4">
          <div className="text-center space-y-2">
            <h1 className="text-5xl font-extrabold tracking-tight">Chatterly</h1>
            <p className="text-muted-foreground text-lg">Real-time conversations, simplified.</p>
          </div>
          <SignInButton mode="modal">
            <button className="bg-primary text-primary-foreground px-8 py-3 rounded-full font-semibold hover:opacity-90 transition-all shadow-lg hover:shadow-xl active:scale-95">
              Get Started for Free
            </button>
          </SignInButton>
        </div>
      </Unauthenticated>

      <AuthLoading>
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-sm font-medium text-muted-foreground">Loading your chats...</p>
          </div>
        </div>
      </AuthLoading>
    </main>
  );
}
