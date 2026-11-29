# 🎨 CIRCLE APP — FRONTEND

> **Modern Real-Time Social Media & Thread-Based Web Application**  
> Engineered with **React 18 + TypeScript + Vite**, styled with **Chakra UI & Framer Motion**, and powered by **Redux Toolkit**, **TanStack React Query**, and **Socket.io Client**.

---

<div align="center">

[![React](https://img.shields.io/badge/React-18.2.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2.2-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.2.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Chakra UI](https://img.shields.io/badge/Chakra_UI-2.8.2-319795?style=for-the-badge&logo=chakraui&logoColor=white)](https://chakra-ui.com/)
[![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2.2.3-764ABC?style=for-the-badge&logo=redux&logoColor=white)](https://redux-toolkit.js.org/)
[![React Query](https://img.shields.io/badge/React_Query-5.28.9-FF4154?style=for-the-badge&logo=reactquery&logoColor=white)](https://tanstack.com/query)
[![Socket.io Client](https://img.shields.io/badge/Socket.io_Client-4.8.4-010101?style=for-the-badge&logo=socketdotio&logoColor=white)](https://socket.io/)

</div>

---

## 🌟 Overview

This is the frontend client for **Circle App**, a responsive, real-time thread-based social media web application. It communicates with the Circle App Backend REST & WebSocket API to provide infinite-scroll feeds, real-time notifications, 1-on-1 direct messaging, bookmarks, hashtag/mention discovery, theme switching, and multi-language support.

---

## 🚀 Key Features

- 🔐 **Complete Auth Flow & UX**
  - Login, Register, Forgot Password, and Reset Password pages with `Component_PasswordInput` visibility toggle.
  - Persistent JWT session restoration and top-right toast notifications (`react-toastify`).

- 🏠 **Infinite Scroll Feed (`For You` vs `Following`)**
  - Tabbed Home feed powered by **TanStack React Query** `useInfiniteQuery` and `IntersectionObserver` auto-loading.
  - Publish, **Edit** (`• Edited` label), **Delete** (with confirmation modal), and **Repost / Quote Thread** across all feeds.
  - Auto-detected clickable **`#hashtags`** and **`@mentions`**, plus a **Trending Topics** widget in the right sidebar.

- 🔔 **Real-Time Notifications & 💬 1-on-1 Direct Messages (`Socket.io`)**
  - Instant notification updates (`new_notification`) for Likes, Replies, and Follows with live unread bell badge.
  - Real-time 1-on-1 Direct Messaging (`/messages`, `/messages/:userId`) with conversation list, user picker, and direct **Message** button on user profiles.

- 🔖 **Bookmarks & 🔍 Multi-Tab Search**
  - Save favorite threads to **Bookmarks** (`/bookmarks`).
  - Search across **Users**, **Threads**, and **Media** (`/search`) with debounced queries.

- 👥 **Real-Time Follow System & `Follow Back`**
  - Live Followers/Following counts via `follow_updated` Socket.io events and automatic **`Follow Back`** button state.

- 🌗 **Light / Dark Mode & 🌐 Multi-Language (`EN` / `ID`)**
  - One-click Light/Dark theme switcher (`useColorMode` + CSS variables) and English/Indonesian language switcher (`localStorage` persisted).
  - Route-level code splitting via `React.lazy()` + `Suspense` and Vite `manualChunks`.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | React `18.2.0` + TypeScript `5.2.2` |
| **Bundler** | Vite `5.2.0` (with `React.lazy` & `manualChunks` code splitting) |
| **UI Components** | Chakra UI `2.8.2`, Framer Motion `11.0.20`, `@fontsource/raleway`, Sass |
| **State Management** | Redux Toolkit `2.2.3` + React Redux `9.1.0` |
| **Server State & HTTP** | TanStack React Query `5.28.9` + Axios `1.6.8` |
| **Real-Time** | Socket.io Client `4.8.4` |
| **Routing & Auth** | React Router DOM `6.22.3`, `jwt-decode 4.0.0`, `@supabase/supabase-js 2.43.4` |
| **Notifications & UI** | `react-toastify 10.0.5`, `react-spinners 0.13.8`, `react-awesome-slider 4.1.0`, `react-icons 5.1.0`, `date-fns 3.6.0` |

---

## ⚡ Quick Start Guide

1. **Clone the repository:**
   ```bash
   git clone https://github.com/ravano-2464/Circle_Apps-Frontend.git
   cd Circle_Apps-Frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Copy `.env-example` to `.env` in the root directory:
   ```env
   VITE_BASE_URL="http://localhost:3000"
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Open in browser:**
   ```
   http://localhost:5173
   ```

---

## 📜 Available Scripts

| Script | Command | Description |
|---|---|---|
| `npm run dev` | `vite` | Start Vite development server with HMR |
| `npm run build` | `tsc && vite build` | Type-check and build production bundle |
| `npm run lint` | `eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0` | Run ESLint checks |
| `npm run preview` | `vite preview` | Preview production build locally |

---

## 🗺️ Application Routes

| Path | Page | Access | Description |
|---|---|---|---|
| `/` | `Page_Home` | Protected | Main feed (`For You` / `Following`) & composer |
| `/detail/:threadId` | `Page_ThreadDetail` | Protected | Thread details & paginated replies |
| `/image/:threadId` | `Page_ThreadImageDetail` | Protected | Full-screen thread image viewer |
| `/detail/image/:threadId` | `Page_ImageDetail` | Protected | Detailed image modal view |
| `/profile/:userId` | `Page_ProfileDetail` | Protected | Public user profile & direct Message button |
| `/my-profile` | `Page_MyProfile` | Protected | Current user profile & editor |
| `/search` | `Page_Search` | Protected | Search Users, Threads, and Media |
| `/follow` | `Page_Follow` | Protected | Followers & Following lists |
| `/notifications` | `Page_Notifications` | Protected | Real-time notifications feed |
| `/bookmarks` | `Page_Bookmarks` | Protected | Saved bookmarked threads |
| `/hashtag/:tag` | `Page_Hashtag` | Protected | Threads filtered by `#hashtag` |
| `/messages` | `Page_Messages` | Protected | Real-time 1-on-1 Direct Messages |
| `/messages/:userId` | `Page_Messages` | Protected | Open DM directly with a specific user |
| `/login` | `Page_Login` | Guest | User login |
| `/register` | `Page_Register` | Guest | New account registration |
| `/forgot-password` | `Page_ForgotPassword` | Guest | Request password reset email |
| `/reset-password` | `Page_ResetPassword` | Guest | Set new password via token |
