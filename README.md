# Califnco Aqua — Water Purifier E-Commerce & Live Admin Panel

Zero-cost (₹0) full-stack solution featuring an **Expo React Native (TypeScript)** mobile application for Customers & B2B Dealers paired with a **Next.js 15 App Router** live Admin Panel deployed on **Vercel**, backed by **Firebase (Auth, Cloud Firestore, FCM)**, **Cloudinary**, **Razorpay Test Mode**, **OpenStreetMap + Leaflet + Geoapify**, **EmailJS**, and **TextBee SMS**.

## Architecture Highlights
- **Zero-Refresh Live Sync**: Uses Firestore `onSnapshot` listeners across Admin Orders, Dealer Approval Queue, Service Desk, and Mobile Dealer Approval Gate.
- **₹0 Blaze Plan Bypass**: Instead of Firebase Cloud Functions (which require Blaze billing), server-side FCM Push (`firebase-admin`), Razorpay order creation, EmailJS email receipts, and TextBee SMS alerts run inside Vercel Next.js API Routes (`/api/notify`, `/api/razorpay`).
- **Deterministic Order & Ticket IDs**: `ORD-YYYYMMDD-XXXX` and `SRV-YYYYMMDD-XXXX` are stored as both the Firestore Document ID and top-level field.
- **Role-Based Access Control**: `Customer`, `Dealer` (`PENDING`/`APPROVED`/`REJECTED`), and `Admin` enforced in both UI routing and `firestore.rules`.

## Monorepo Structure
```
├── shared/              # Shared TypeScript interfaces & pure domain utilities
├── mobile-app/          # Expo SDK 52 + Expo Router React Native app
├── admin-panel/         # Next.js 15 App Router + Tailwind CSS + API Routes
├── scripts/             # 52-product catalog & Cloudinary/Firestore seed script
├── docs/                # Requirements plan & Interview Preparation PDF Guide
├── firestore.rules      # Role-aware Firestore security rules
└── firestore.indexes.json
```

## Quick Start
1. **Configure Firebase**: Create a Spark-plan Firebase project, enable Email/Password Auth and Cloud Firestore, deploy `firestore.rules` & `firestore.indexes.json`.
2. **Seed 52 Products**:
   ```bash
   cd scripts
   cp .env.example .env
   pip install -r requirements.txt
   python seed_products.py
   ```
3. **Run / Deploy Admin Panel (`admin-panel/`)**:
   ```bash
   cd admin-panel
   cp .env.example .env.local
   npm install && npm run dev
   ```
4. **Run Mobile App (`mobile-app/`)**:
   ```bash
   cd mobile-app
   cp .env.example .env
   npm install && npx expo start
   ```
