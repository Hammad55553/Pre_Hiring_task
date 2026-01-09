# 📱 React Native Technical Assignment - Chat Experience

> **A robust, production-grade React Native application demonstrating real-time communication, role-based access, and modern mobile architecture.**

![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![Redux](https://img.shields.io/badge/Redux-593D88?style=for-the-badge&logo=redux&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-010101?style=for-the-badge&logo=socket.io&logoColor=white)

---

## 📖 Table of Contents
- [Project Overview](#-project-overview)
- [✨ Key Features](#-key-features)
- [🛠 Tech Stack & Architecture](#-tech-stack--architecture)
- [📂 Project Structure](#-project-structure)
- [🚀 Getting Started](#-getting-started)
- [📱 Running the App](#-running-the-app)
- [🧠 Architectural Decisions](#-architectural-decisions)
- [📸 Screenshots (Placeholder)](#-screenshots)

---

## 🔍 Project Overview

This project was built as a comprehensive solution for the "React Native Technical Assignment". It demonstrates a full-stack mobile application approach, combining a **React Native** frontend with a custom **Node.js/Express** backend and **Firebase** services.

The goal was not just to meet the requirements, but to implement them in a **scalable, maintainable, and professional** manner, simulating a real-world production environment.

---

## ✨ Key Features

### 🔐 1. Authentication & Role-Based Access
- **Secure Login/Register**: Powered by Firebase Authentication.
- **Role Management**: Robust distinction between `Admin` and `User` roles.
- **Data Isolation**: User data stored securely in Firestore with role attributes.

### 📡 2. REST API Integration
- **Custom Backend**: Node.js server handling specific business logic.
- **Interceptors**: Axios configured with smart interceptors to auto-inject Firebase Auth tokens.
- **Endpoints**:
  - `GET /api/users`: Fetch available users for chat.
  - `POST /api/messages`: Securely store chat messages.

### 💬 3. Real-Time Chat System
- **Socket.io Integration**: Instant bi-directional communication.
- **Live Status**:
  - **Online/Offline Indicator**: Real-time visibility of user presence.
  - **Typing Indicators** (Ready for implementation).
- **Optimistic UI**: Messages appear instantly while syncing with the backend.

### 🔔 4. Push Notifications
- **FCM integration**: Firebase Cloud Messaging setup for background alerts.
- **Foreground Handling**: Custom Toast notifications for an unintrusive user experience while in-app.

### 🎨 5. Modern UI/UX
- **Theming System**: Centralized `colors` and `typography` using a custom theme engine.
- **Responsive Design**: Utilities (`wp`, `hp`) ensuring perfect layout across different screen sizes.
- **Professional Components**: Reusable `Card`, `Avatar`, `Button` components.

### 🎁 Bonus Features
- **Online Status**: Real-time green dot indicator using Socket.io events.
- **Clean State Management**: Fully typed Redux Toolkit implementation.
- **Code Quality**: Extensive comments, TypeScript strict typing, and modular file structure.

---

## 🛠 Tech Stack & Architecture

### Frontend (User Interface)
- **Framework**: React Native (CLI)
- **Language**: TypeScript (Strict Mode)
- **State Management**: Redux Toolkit (Slices pattern)
- **Navigation**: React Navigation (Stack)
- **Styling**: `StyleSheet` with centralized Theme system
- **Networking**: Axios + Socket.io-client

### Backend (Server & Database)
- **Server Runtime**: Node.js
- **Framework**: Express.js
- **Real-time Engine**: Socket.io
- **Database**: Firebase Firestore (NoSQL)
- **Auth Provider**: Firebase Auth
- **Notifications**: Firebase Admin SDK (FCM)

---

## 📂 Project Structure

A clean, feature-first structure designed for scalability.

```
src/
├── components/       # Reusable UI building blocks
│   └── common/       # Buttons, Inputs, Cards
├── navigation/       # Navigation configuration (Auth vs App stacks)
├── screens/          # Application screens
│   ├── admin/        # Admin-specific dashboards
│   ├── auth/         # Login & Register screens
│   ├── chat/         # Chat interface
│   └── user/         # User-specific dashboards
├── services/         # API & External service integration
│   ├── api.ts        # Axios setup with Interceptors
│   ├── auth.ts       # Firebase Auth wrapper
│   ├── notification.ts # FCM handling
│   └── user.ts       # User data fetching
├── store/            # Redux Toolkit setup
│   └── slices/       # Feature-based state slices
├── theme/            # Centralized design tokens (Colors, Spacing)
└── utils/            # Helper functions & Responsive utilities
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18+)
- **JDK** (v11 or v17)
- **Android Studio** (for Android Emulator)
- **CocoaPods** (for iOS, if on Mac)

### 1. Clone & Install Dependencies

```bash
# Clone the repository
git clone <repository_url>
cd React-native-Task

# Install Root Dependencies
npm install

# Install Server Dependencies
cd server
npm install
cd ..
```

### 2. Firebase Setup (Required) & Configuration
> **Important Note**: For security reasons, sensitive configuration files are **git-ignored** and not included in this repository. You must provide your own credentials to run the app.

1.  **Android Config**:
    - Download **`google-services.json`** from your Firebase Console.
    - Place it in: **`android/app/`**.

2.  **Server Config**:
    - Generate a new **Service Account Key** (JSON) from Firebase Console -> Project Settings -> Service Accounts.
    - Rename it to `serviceAccountKey.json` (or update index.js to match).
    - Place it in: **`server/`**.

3.  Ensure **Authentication** (Email/Password) and **Firestore** are enabled in your console.

---

## 📱 Running the App

You need to run the Backend Server and the Metro Bundler simultaneously.

### Step 1: Start the Backend Server
This handles the API and Socket.io connections.

```bash
cd server
node index.js
# Server runs on port 3000
```

### Step 2: Start Metro Bundler (New Terminal)
This bundles the JavaScript code. Keep this terminal open.

```bash
npm start
```

### Step 3: Launch the App (New Terminal)

**For Android:**
```bash
# Run on connected device or emulator
npm run android

# Alternative command
npx react-native run-android
```

**For iOS (Mac only):**
```bash
cd ios
pod install
cd ..
npm run ios
```

> **Note on Emulator Networking**:
> The app is configured to connect to `10.0.2.2:3000` for Android Emulators (which maps to localhost). If testing on a physical device, update `src/services/api.ts` with your machine's LAN IP.

---

## 🧠 Architectural Decisions

1.  **Redux Toolkit over Context API**:
    - Chosen for better debugging (Redux DevTools) and scalability. The `authSlice` clearly separates authentication state logic from UI components.

2.  **Service Layer Pattern**:
    - All external calls (Firebase, API, Sockets) are encapsulated in `src/services/`. Components explicitly do not know specific implementation details (e.g., whether we use Axios or Fetch), making the code testable and interchangeable.

3.  **Hybrid Backend Approach**:
    - While Firebase provides backend-as-a-service, we implemented a custom Node.js server to demonstrate **REST API integration skills** and custom **Socket.io** logic logic as requested in the assignment. This "best of both worlds" approach allows for maximum flexibility.

4.  **TypeScript First**:
    - Strict typing is enforced (e.g., `UserData`, `Message` interfaces) to prevent runtime errors and improve developer experience with autocomplete.

---

## 🤝 Concluding Note

This project serves as a proof of my ability to deliver high-quality, structured, and functional code under a timeline. Every component was crafted with future scalability in mind.

**Ready for deep dive review!** 🚀
