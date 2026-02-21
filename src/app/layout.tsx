import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ConvexClientProvider } from "@/components/providers/convex-client-provider";
import { UserStorageSync } from "@/components/providers/user-storage-sync";
import { ChatProvider } from "@/components/providers/chat-provider";
import { PresenceObserver } from "@/components/providers/presence-observer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Chatterly - Real-time Chat",
  description: "A production-ready real-time one-to-one chat application.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ConvexClientProvider>
          <ChatProvider>
            <UserStorageSync />
            <PresenceObserver />
            {children}
          </ChatProvider>
        </ConvexClientProvider>
      </body>
    </html>
  );
}

