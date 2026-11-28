# 🎨 CIRCLE APP — FRONTEND

> **Modern Social Media & Thread-Based Web Application**  
> Engineered with **React 18 + TypeScript + Vite**, styled with **Chakra UI & Framer Motion**, and powered by **Redux Toolkit & TanStack React Query**.

---

<div align="center">

[![React](https://img.shields.io/badge/React-18.2.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2.2-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.2.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Chakra UI](https://img.shields.io/badge/Chakra_UI-2.8.2-319795?style=for-the-badge&logo=chakraui&logoColor=white)](https://chakra-ui.com/)
[![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2.2.3-764ABC?style=for-the-badge&logo=redux&logoColor=white)](https://redux-toolkit.js.org/)
[![React Query](https://img.shields.io/badge/React_Query-5.28.9-FF4154?style=for-the-badge&logo=reactquery&logoColor=white)](https://tanstack.com/query)

</div>

---

## 🌟 Overview

This is the frontend client for **Circle App**, a responsive thread-based social media web application. It communicates with the Circle App Backend REST API to provide seamless thread publishing, real-time interactions, user discovery, and profile customization.

---

## 🚀 Key Features

- 🔐 **Complete Auth Flow**
  - Login, Register, Forgot Password, and Reset Password pages.
  - Persistent JWT session restoration on startup with protected route wrappers (`IsLogin` / `IsNotLogin`).

- 🏠 **Home Feed & Thread Interactions**
  - Publish threads with multi-image previews and instant feed updates via **TanStack React Query**.
  - Interactive like/unlike buttons, reply counters, and thread detail views (`/detail/:threadId`).
  - Dedicated full-screen image & thread gallery viewer (`/image/:threadId`, `/detail/image/:threadId`).

- 👥 **Follow System & User Search**
  - Dedicated **Follow** page (`/follow`) with Followers and Following tabs.
  - Real-time **Search** page (`/search`) to discover other users.
  - "Suggested for You" sidebar widget for quick following.

- 👤 **Profile Management**
  - Personal profile page (`/my-profile`) with modal-based profile editing (name, username, bio, avatar, and cover image).
  - Public user profile view (`/profile/:userId`).

- 📱 **Responsive Layout**
  - Adaptive desktop sidebar (`Component_Sidebar`) + right telemetry/profile panel (`Component_ProfileRightSide`), plus mobile navigation (`Component_SidebarMobile`).

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | React `18.2.0` + TypeScript `5.2.2` |
| **Bundler** | Vite `5.2.0` |
| **UI Components** | Chakra UI `2.8.2`, Framer Motion `11.0.20`, `@fontsource/raleway`, Sass |
| **State Management** | Redux Toolkit `2.2.3` + React Redux `9.1.0` |
| **Server State & HTTP** | TanStack React Query `5.28.9` + Axios `1.6.8` |
| **Routing** | React Router DOM `6.22.3` |
| **Notifications & UI** | React Toastify, React Spinners, React Awesome Slider, React Icons |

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
   Create a `.env` file in the root directory:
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
| `/` | `Page_Home` | Protected | Main thread feed & composer |
| `/detail/:threadId` | `Page_ThreadDetail` | Protected | Thread details & replies |
| `/image/:threadId` | `Page_ThreadImageDetail` | Protected | Full-screen thread image viewer |
| `/detail/image/:threadId` | `Page_ImageDetail` | Protected | Detailed image modal view |
| `/profile/:userId` | `Page_ProfileDetail` | Protected | Public user profile |
| `/my-profile` | `Page_MyProfile` | Protected | Current user profile & editor |
| `/search` | `Page_Search` | Protected | Search users |
| `/follow` | `Page_Follow` | Protected | Followers & Following lists |
| `/login` | `Page_Login` | Guest | User login |
| `/register` | `Page_Register` | Guest | New account registration |
| `/forgot-password` | `ForgotPassword` | Guest | Request password reset email |
| `/reset-password` | `ResetPassword` | Guest | Set new password via token |
