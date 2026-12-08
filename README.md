# 🎨 CIRCLE APP — FRONTEND

> **Modern Real-Time Social Media & Thread-Based Web Application**  
> Engineered with **React 18 + TypeScript + Vite**, styled with **Chakra UI, GSAP SVG Motion & Framer Motion**, and powered by **Redux Toolkit**, **TanStack React Query**, **Socket.io Client**, **Vitest**, and **Playwright**.

---

<div align="center">

[![React](https://img.shields.io/badge/React-18.2.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2.2-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.2.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Chakra UI](https://img.shields.io/badge/Chakra_UI-2.8.2-319795?style=for-the-badge&logo=chakraui&logoColor=white)](https://chakra-ui.com/)
[![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2.2.3-764ABC?style=for-the-badge&logo=redux&logoColor=white)](https://redux-toolkit.js.org/)
[![React Query](https://img.shields.io/badge/React_Query-5.28.9-FF4154?style=for-the-badge&logo=reactquery&logoColor=white)](https://tanstack.com/query)
[![Socket.io Client](https://img.shields.io/badge/Socket.io_Client-4.8.4-010101?style=for-the-badge&logo=socketdotio&logoColor=white)](https://socket.io/)
[![Vitest](https://img.shields.io/badge/Vitest-2.1.9-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)

</div>

---

## 🌟 Overview

This is the frontend client for **Circle App**, a responsive, real-time thread-based social media web application. It communicates with the Circle App Backend REST & WebSocket API to provide infinite-scroll feeds, polls, Open Graph link previews, optimistic interactions, real-time notifications, 1-on-1 direct messaging with typing/read/presence indicators, user moderation, PWA support, theme switching, and multi-language (`EN` / `ID`) support.

---

## 🚀 Key Features

- 🔐 **Complete Auth Flow & Settings / Privacy**
  - Login, Register, Forgot Password, and Reset Password pages with `Component_PasswordInput` visibility toggle.
  - **Settings & Privacy** (`/settings`) to manage **Blocked Users** (Unblock), **Muted Users** (Unmute), and **Change Password** while logged in.

- 🏠 **Infinite Scroll Feed, Polls & Link Previews**
  - Tabbed Home feed (`For You` vs `Following`) powered by **TanStack React Query** `useInfiniteQuery` and `IntersectionObserver`.
  - Publish (with unlimited multi-image & video attachments, real-time **`0%–100%` upload progress bar**, per-item preview removal, and auto-resetting polls), **Edit** (`• Edited`), **Delete**, **Pin**, **Repost / Quote Thread**, and **Poll / Voting** (`2–4` options, `1h–7d` duration) with live percentage bars.
  - **Open Graph Link Preview** cards automatically fetched for URLs in threads, plus clickable **`#hashtags`**, **`@mentions`**, and **Trending Topics**.
  - **Optimistic Updates** for **Like**, **Bookmark**, **Repost**, and **Follow** with automatic rollback on failure.

- 🖼️ **Fullscreen Image Lightbox & Media Galleries**
  - Click any thread or profile media image to open `Modal_ImageLightbox` with **Zoom In/Out/Reset**, **Prev/Next** keyboard & thumbnail navigation, and **direct image download**.

- 🔔 **Real-Time Notifications & 💬 Direct Messages (`Socket.io`)**
  - Instant notification updates (`new_notification`) and live **Followers/Following** sync (`follow_updated` + **`Follow Back`**).
  - 1-on-1 Direct Messaging (`/messages`, `/messages/:userId`) with **Image/Video attachments & upload progress**, **Message Unsend** (`message_deleted`), **Typing Indicator** (`typing` / `stop_typing`), **Read Receipts** (`readAt` checkmarks), and **Online / Last Seen** presence badges (`user_status`).
  - **Web Push Notifications** via `public/sw.js` and **Settings** (`/settings`) toggle for background alerts on replies, likes, follows, reposts, and DMs.

- 🛡️ **Admin Panel, Moderation, Resilience, PWA & i18n**
  - **Admin Panel** (`/admin`, `ADMIN` role): manage **Word Filter** (`BlockedWord`), moderate **Reported Threads** (view, dismiss, or delete thread), and manage **Users** with **status filters** (`All / Active / Suspended / Admin`), **pagination**, suspend `1d–5y` with optional reason, unsuspend, permanent ban/unban email, and promote/demote `USER` ↔ `ADMIN`.
  - **Block / Mute User** and **Report Thread** (`Modal_ReportThread`) from thread cards and user profiles.
  - **Floating Mobile Navigation** (`Component_SidebarMobile`): sticky mobile topbar with left drawer overlay, unread badges, Settings, and Admin links.
  - **React Error Boundary** (`Component_ErrorBoundary`) with themed fallback UI, reload, and route-reset support.
  - **Installable PWA** (`public/sw.js`, `public/offline.html`, `public/manifest.webmanifest`, and Open Graph / Twitter meta tags in `index.html`) and **Docker + Nginx** (`Dockerfile`, `nginx.conf`).
  - **GSAP SVG Motion** (`Component_CircleSvgMotion`, `Component_GsapSvgIcon`, & stroke-based `Component_SidebarIcons`): animated SVG path-drawing, orbital logo motion, and interactive hover/active micro-animations across navigation, auth pages, thread actions, composer, and DMs.
  - **Light / Dark Mode** (`useColorMode` + CSS variables) and consistent **English / Indonesian (`EN` / `ID`)** i18n across all pages, modals, and toasts.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | React `18.2.0` + TypeScript `5.2.2` |
| **Bundler** | Vite `5.2.0` (with `React.lazy`, `manualChunks`, & PWA manifest) |
| **UI & Animations** | Chakra UI `2.8.2`, **GSAP `3.15.1`** (SVG Motion), Framer Motion `11.0.20`, `@fontsource/raleway`, Sass |
| **State Management** | Redux Toolkit `2.2.3` + React Redux `9.1.0` |
| **Server State & HTTP** | TanStack React Query `5.28.9` + Axios `1.6.8` |
| **Real-Time** | Socket.io Client `4.8.4` |
| **Routing & Auth** | React Router DOM `6.22.3`, `jwt-decode 4.0.0`, `@supabase/supabase-js 2.43.4` |
| **Notifications & UI** | `react-toastify 10.0.5`, `react-spinners 0.13.8`, `react-awesome-slider 4.1.0`, `react-icons 5.1.0`, `date-fns 3.6.0` |
| **Testing & CI** | `vitest 2.1.9`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`, GitHub Actions CI |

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
   VITE_BASE_URL="http://localhost:3000/"
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Run with Docker (Full Stack):**
   From the parent `Circle Apps` directory:
   ```bash
   docker compose up --build
   ```

---

## 📜 Available Scripts

| Script | Command | Description |
|---|---|---|
| `npm run dev` | `vite` | Start Vite development server with HMR |
| `npm run build` | `tsc && vite build` | Type-check and build production bundle |
| `npm run lint` | `eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0` | Run ESLint checks (0 errors, 0 warnings) |
| `npm test` | `vitest run` | Run Vitest + React Testing Library unit/component tests |
| `npm run test:watch` | `vitest` | Run tests in watch mode |
| `npm run test:e2e` | `playwright test` | Run end-to-end browser tests in Chromium (`e2e/`) |
| `npm run preview` | `vite preview` | Preview production build locally |

---

## 🗺️ Application Routes

| Path | Page | Access | Description |
|---|---|---|---|
| `/` | `Page_Home` | Protected | Main feed (`For You` / `Following`) & composer (with Poll creator) |
| `/detail/:threadId` | `Page_ThreadDetail` | Protected | Thread details & paginated replies |
| `/image/:threadId` | `Page_ThreadImageDetail` | Protected | Full-screen thread image viewer |
| `/detail/image/:threadId` | `Page_ImageDetail` | Protected | Detailed image modal view |
| `/profile/:userId` | `Page_ProfileDetail` | Protected | Public user profile, Message, Follow & Block/Mute menu |
| `/my-profile` | `Page_MyProfile` | Protected | Current user profile & editor |
| `/search` | `Page_Search` | Protected | Search Users, Threads, Media, and **Videos** |
| `/follow` | `Page_Follow` | Protected | Followers & Following lists |
| `/notifications` | `Page_Notifications` | Protected | Real-time notifications feed |
| `/bookmarks` | `Page_Bookmarks` | Protected | Saved bookmarked threads |
| `/hashtag/:tag` | `Page_Hashtag` | Protected | Threads filtered by `#hashtag` |
| `/messages` | `Page_Messages` | Protected | Real-time DMs with Typing, Read Receipts & Online/Last Seen |
| `/messages/:userId` | `Page_Messages` | Protected | Open DM directly with a specific user |
| `/settings` | `Page_Settings` | Protected | Push Notifications toggle, Blocked/Muted Users & Change Password |
| `/admin` | `Page_Admin` | Admin Only | Word Filter (`BlockedWord`), Reported Threads, and User Suspend/Ban/Role management |
| `/login` | `Page_Login` | Guest | User login |
| `/register` | `Page_Register` | Guest | New account registration |
| `/forgot-password` | `Page_ForgotPassword` | Guest | Request password reset email |
| `/reset-password` | `Page_ResetPassword` | Guest | Set new password via token |
