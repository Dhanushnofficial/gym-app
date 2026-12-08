# ⚡ GymPro - Production Gym Management Platform

> **High-Performance Gym Management Platform** featuring **Role-Based Access Control (RBAC)** across **Manager**, **Employee**, and **User** access tiers, built with **React JS** (Web) and **React Native / Expo** (Mobile), powered by **Firebase** and **Cloudinary**.

---

## 🏛️ Project Architecture

```
GYM/
├── gymapp-web/               # React JS + Tailwind CSS Web Dashboard
│   ├── src/
│   │   ├── components/       # Layouts, UI, and shared modals
│   │   │   ├── layout/       # Navbar, Sidebar
│   │   │   └── shared/       # ProfileModal, MemberModal, PaymentModal, etc.
│   │   ├── context/          # AuthContext (RBAC), GymDataContext, ThemeContext
│   │   ├── pages/            # Role pages (manager/, employee/, user/, auth/)
│   │   ├── services/         # Firebase, Cloudinary, PDF/CSV generator
│   │   └── utils/            # QR Generator, Date Helpers, i18n Translations
│   ├── index.html
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── gymapp-mobile/            # React Native + Expo Mobile Application
│   ├── src/
│   │   ├── navigation/       # RoleBasedNavigator.js (Stack & Tabs)
│   │   ├── screens/          # Manager/, Employee/, User/, Auth/ screens
│   │   ├── store/            # Zustand store (useGymStore.js)
│   │   ├── services/         # Mobile Firebase, Cloudinary, FCM notifications
│   │   ├── utils/            # QR generator & date helpers
│   │   └── data/             # Offline cached seed data
│   ├── App.js
│   └── app.json
│
├── firebase/                 # Firebase Backend & Security Rules
│   ├── firestore.rules       # Granular role-based Firestore security rules
│   ├── storage.rules         # Storage access security rules
│   ├── functions/            # Scheduled QR rotation, FCM payment reminders
│   │   ├── index.js
│   │   └── package.json
│   └── seed/                 # Master Seed Data for demo accounts & logs
│       └── seedData.js
│
└── README.md
```

---

## 👥 Role-Based Access Control (RBAC)

| Feature / Permission | 👑 Manager | 📷 Employee / Staff | 🏋️ Member / User |
| :--- | :---: | :---: | :---: |
| **Manage Members (Add / Edit / Deactivate / Delete)** | ✅ Full | ❌ | ❌ |
| **Promote / Demote Roles (User ↔ Employee)** | ✅ Full | ❌ | ❌ |
| **Set Global Pricing & Custom Member Overrides** | ✅ Full | ❌ | ❌ |
| **Auto-Generate Monthly Payment Dues** | ✅ Full | ❌ | ❌ |
| **Collect Payments (Cash & UPI with Receipt)** | ✅ Full | ❌ (View only) | ❌ (Own dues only) |
| **Send FCM Payment Reminders** | ✅ Full | ❌ | ❌ |
| **Download Official PDF Receipts** | ✅ All | ❌ | ✅ Own receipts |
| **Export Reports (CSV / PDF)** | ✅ Full | ❌ | ❌ |
| **Add / Edit / Maintain Gym Equipment (Cloudinary)** | ✅ Full | ❌ | ❌ (Browse & Fav only) |
| **Broadcast Announcements & Closure Dates** | ✅ Full | ❌ | ❌ (Read-only) |
| **Trainer Assessment Notes** | ✅ Add / Edit | ❌ | ❌ (Read on profile) |
| **QR Check-in Scanner (Live Camera)** | ✅ | ✅ Dedicated Terminal | ❌ |
| **Unique Rotating Daily QR Access Pass** | ✅ | ❌ | ✅ Prominent Display |
| **Daily Workout Tracker & Volume Analytics** | ✅ View all | ❌ | ✅ Full Logging & PRs |
| **Body Composition (BMI, Weight) & Water Tracker**| ✅ View | ❌ | ✅ Log & Track |

---

## 🔑 Demo Accounts (Instant 1-Click Login)

The app comes pre-configured with **1-click Role Switchers** on both Web and Mobile:

| Role | Demo Email | Name | Key Capabilities |
| :--- | :--- | :--- | :--- |
| **Manager** | `manager@gympro.com` | Alex Rivera | Full app management, dues generation, equipment, members |
| **Employee** | `employee@gympro.com` | Marcus Vance | Dedicated QR Camera Scanner terminal, today's check-ins |
| **User (Member)** | `user@gympro.com` | John Connor | Digital QR Pass, workout logger, attendance heatmap, billing |

---

## 🚀 Getting Started

### 1. Web Dashboard (`gymapp-web`)

```bash
cd gymapp-web

# Install dependencies (already completed)
npm install

# Start Vite dev server
npm run dev

# Build for production
npm run build
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

### 2. Mobile App (`gymapp-mobile`)

```bash
cd gymapp-mobile

# Install dependencies (already completed)
npm install

# Start Expo development server
npx expo start

# Run on iOS simulator
npx expo start --ios

# Run on Android emulator
npx expo start --android

# Run in Web browser
npx expo start --web
```

---

## ⚙️ Environment Variables Setup

### Web App (`gymapp-web/.env`)

```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=AIzaSyGymProDemoKey1234567890abcdef
VITE_FIREBASE_AUTH_DOMAIN=gympro-app.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=gympro-app
VITE_FIREBASE_STORAGE_BUCKET=gympro-app.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
VITE_FIREBASE_APP_ID=1:123456789012:web:abcdef123456

# Cloudinary Configuration
VITE_CLOUDINARY_CLOUD_NAME=gympro-cloud
VITE_CLOUDINARY_UPLOAD_PRESET=gympro_unsigned
```

> **Note on Zero-Config Mode**: If live Firebase or Cloudinary keys are not yet provided, GymPro automatically runs in **Offline/Demo Synchronized Mode** with full interactivity, local persistence, and FileReader fallbacks.

---

## 🔒 Firebase Security Rules Deployment

Deploy the role-based Firestore and Storage rules:

```bash
cd firebase

# Deploy Firestore Security Rules
firebase deploy --only firestore:rules

# Deploy Cloud Storage Rules
firebase deploy --only storage:rules

# Deploy Cloud Functions (QR rotation & FCM reminders)
firebase deploy --only functions
```

---

## ☁️ Cloudinary Folder Organization & Presets

- **Profile Pictures**: `gymapp/profiles/{userId}/` with preset `c_thumb,g_face,w_200,h_200`
- **Equipment Photos**: `gymapp/equipment/{equipmentId}/` with preset `c_fill,w_800,h_600`
- **Workout Photos**: `gymapp/workouts/{userId}/{logId}/` with preset `c_limit,w_1080,h_1080`
- **Payment Receipts**: `gymapp/payments/{paymentId}/` with preset `c_fit,w_1200`

---

## 🌍 Multi-Language Ready (i18n)

GymPro includes an internationalization dictionary supporting:
- 🇺🇸 **English** (`en`)
- 🇪🇸 **Spanish** (`es`)
- 🇮🇳 **Hindi** (`hi`)

Switch languages in real time from the top navigation bar!
