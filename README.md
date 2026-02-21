# 🗨️ Chatterly

Chatterly is a premium, real-time one-to-one chat application built for speed and visual excellence. It features instant message delivery, user presence tracking, typing indicators, and a fully responsive interface.

## ✨ Key Features

- **Real-time Messaging**: Instant delivery and receipt of messages powered by Convex.
- **User Presence**: Real-time online/offline status indicators.
- **Typing Indicators**: See when someone is typing in both the sidebar and chat window.
- **Unread Notifications**: Interactive badges showing the number of unread messages for inactive chats.
- **Smart Auto-scroll**: Intelligent scrolling behavior that stays at the bottom for new messages but allows for uninterrupted history browsing.
- **Responsive Design**: Flawless experience across mobile and desktop with a specialized layout switcher.
- **Seamless Auth**: Fast and secure authentication using Clerk.

## 🛠️ Technology Stack

- **Framework**: [Next.js 14+](https://nextjs.org/) (App Router)
- **Backend/Database**: [Convex](https://www.convex.dev/) (Real-time sync)
- **Authentication**: [Clerk](https://clerk.com/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Components**: [shadcn/ui](https://ui.shadcn.com/)
- **Icons**: [Lucide React](https://lucide.dev/)

## 📂 Folder Structure

```text
├── convex/                  # Convex backend schema and functions
│   ├── schema.ts            # Database collection definitions
│   ├── users.ts             # User management logic
│   ├── messages.ts          # Messaging logic
│   ├── presence.ts          # Real-time presence/typing indicators
│   └── readReceipts.ts      # Unread count management
├── src/
│   ├── app/                 # Next.js App Router (pages and layouts)
│   ├── components/
│   │   ├── layout/          # Core views (Sidebar, ChatArea, UserItem)
│   │   ├── providers/       # Auth, Chat State, and Presence observers
│   │   └── ui/              # shadcn/ui reusable components
│   └── lib/                 # Utility functions
├── .env.local.example       # Example environment variables
└── package.json             # Project dependencies and scripts
```

## 🚀 Getting Started

### 1. Installation

Clone the repository and install dependencies:

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the root directory and add your keys from Clerk and Convex:

```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_key
CLERK_SECRET_KEY=your_key

NEXT_PUBLIC_CONVEX_URL=your_convex_url
```

### 3. Run the Backend

Convex must be running in the background to handle real-time data:

```bash
npx convex dev
```

### 4. Run the Frontend

In a separate terminal, start the Next.js development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to start chatting!

## 🏗️ How It Works

Chatterly utilizes **Convex's** reactive queries to push data updates to the client instantly. When a message is sent or a user starts typing, the change is recorded in the Convex database and immediately broadcasted to all relevant subscribers. **Clerk** handles the authentication lifecycle, which is synced to the Convex `users` table to ensure consistent data across the entire platform.
