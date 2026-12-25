# Califnco Water Purifier E-Commerce & Live Admin Panel — Requirements Mapping & Implementation Plan

## 1. Requirement Identification & Traceability Matrix

| Req ID | Category | Requirement | Priority | Target Component / File(s) | Verification Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **REQ-01** | Auth & RBAC | Email/Password auth with `Customer`, `Dealer`, `Admin` roles in `users/{uid}` | P0 (30 pts) | `mobile-app/src/context/AuthContext.tsx`, `mobile-app/app/(auth)/*`, `admin-panel/src/app/login/page.tsx` | Users register/login; role determines route group & permissions |
| **REQ-02** | Dealer Flow | Dealer signup (`businessName`, `gstNumber`), `PENDING` approval gate, live unlock on approval | P0 (30 pts) | `mobile-app/app/(auth)/dealer-register.tsx`, `mobile-app/app/(dealer)/*`, `admin-panel/src/app/dashboard/dealers/page.tsx` | Unapproved dealer sees Pending Gate; Admin approve unlocks wholesale UI live via `onSnapshot` |
| **REQ-03** | Catalog (50+) | 52 realistic water purifier/spare products across 5 categories (14/10/8/10/10) with matched images | P0 (15 pts) | `scripts/catalog_data.py`, `scripts/seed_products.py`, `mobile-app/app/(customer)/home.tsx` | All 52 items seeded in Firestore with valid HTTPS image URLs, specs, retail & wholesale prices |
| **REQ-04** | Wholesale Pricing | Customers see `retailPrice`; Approved Dealers see strikethrough retail + `wholesalePrice` + MOQ steppers | P0 (30 pts) | `mobile-app/src/components/ProductCard.tsx`, `mobile-app/app/(dealer)/catalog.tsx`, `mobile-app/src/context/CartContext.tsx` | Wholesale prices (~30% off) and `minBulkQty` enforced for Dealers |
| **REQ-05** | Cart & Checkout | Cart state, quantity controls, referral discount, deterministic `ORD-YYYYMMDD-XXXX` ID | P0 (30 pts) | `mobile-app/src/context/CartContext.tsx`, `mobile-app/src/services/orderService.ts`, `mobile-app/src/utils/formatters.ts` | Order ID identical across mobile receipt, Admin table, and Firestore doc ID |
| **REQ-06** | Razorpay Checkout | Test mode (`rzp_test_*`) via WebView modal capturing `razorpay_payment_id` | P0 (5 pts) | `mobile-app/app/checkout/payment.tsx`, `admin-panel/src/app/api/razorpay/route.ts` | Test card/UPI succeeds, stores `paymentId` & `PAID` status on Firestore order |
| **REQ-07** | Maps & Address | Free OpenStreetMap + Leaflet WebView picker + Geoapify/Nominatim reverse geocoding | P0 (4 pts) | `mobile-app/app/checkout/map-picker.tsx` | Pin drop & GPS location resolve street/city/pincode into checkout address |
| **REQ-08** | Service Booking | Book Installation / Filter Change / RO Repair / AMC Renewal (`SRV-YYYYMMDD-XXXX`) | P0 (30 pts) | `mobile-app/app/(customer)/service.tsx`, `admin-panel/src/app/dashboard/service-desk/page.tsx` | Customer creates booking; Admin assigns technician and updates status live |
| **REQ-09** | Live Admin Sync | Zero-refresh `onSnapshot` listeners across Orders, Dealers, Service Desk on Vercel | P0 (8 pts) | `admin-panel/src/app/dashboard/orders/page.tsx`, `dealers/page.tsx`, `service-desk/page.tsx` | Mobile order appears in Admin table < 1s without page reload |
| **REQ-10** | Notifications | Unified `/api/notify` on Vercel: FCM Push + EmailJS Email + TextBee SMS (₹0 Blaze bypass) | P0 (11 pts) | `admin-panel/src/app/api/notify/route.ts`, `mobile-app/src/services/notificationService.ts` | Order placement & Admin status update trigger parallel Push, Email, and SMS |
| **REQ-11** | Architecture | Feature-based folders, UI/Hooks/Services separation, shared TypeScript models, Firestore rules | P0 (10 pts) | `shared/models.ts`, `mobile-app/src/services/*`, `firestore.rules`, `firestore.indexes.json` | Zero direct Firebase calls in UI components; strict role-based security rules |
| **REQ-12** | Bonus Polish | Persisted Dark Mode, Pinch-to-Zoom Image Lightbox, Skeletons/Animations, Referral Code system | P1 (+5 pts) | `ThemeContext.tsx`, `ImageLightbox.tsx`, `SkeletonLoader.tsx`, `profile.tsx`, `referrals` collection | Dark mode persists across restarts; Lightbox zooms; referral code credits ₹250 & points |

## 2. System Architecture & Zero-Cost Design Decisions

1. **Vercel Next.js API Routes instead of Firebase Cloud Functions**: Firebase Cloud Functions require upgrading to the Blaze billing plan (credit card). Hosting `/api/notify` and `/api/razorpay` as Next.js App Router API routes on Vercel keeps the entire stack 100% ₹0 on the Spark plan while keeping secrets (`FIREBASE_PRIVATE_KEY`, `RAZORPAY_KEY_SECRET`, `TEXTBEE_API_KEY`) server-side.
2. **Cloudinary (25GB free) instead of Firebase Storage**: Firebase Storage requires Blaze billing for new buckets. Cloudinary delivers optimized HTTPS product images for all 52 items.
3. **OpenStreetMap + Leaflet WebView + Geoapify/Nominatim instead of Google Maps**: Zero credit card requirement, full interactive pin-drop UX in Expo without native Google Maps SDK billing setup.
4. **Razorpay Standard Checkout in WebView**: Works reliably in both Expo Go and release APK builds without native module linking issues (`mixedContentMode="always"`).
5. **Deterministic Order/Ticket IDs (`ORD-YYYYMMDD-XXXX`, `SRV-YYYYMMDD-XXXX`)**: Used as both Firestore Document ID and top-level field so live demos show matching IDs across Phone, Admin Panel, and Firestore Console immediately.
6. **Denormalized Firestore Documents**: Order documents embed `userName`, `userEmail`, `userPhone`, and item snapshots (`productId`, `name`, `qty`, `unitPrice`, `imageUrl`) to eliminate N+1 reads and stay comfortably under Spark's 50K reads/day limit.

## 3. Execution Plan

1. **Scaffold Monorepo**: Shared TypeScript domain models (`shared/models.ts`), Firestore security rules (`firestore.rules`), composite indexes (`firestore.indexes.json`), and root documentation.
2. **Build Admin Panel (`admin-panel/`)**: Next.js 15 App Router + Tailwind CSS + Lucide Icons, Firebase client + admin SDKs, real-time `onSnapshot` dashboards (Orders, Dealers, Service Desk, Catalog), and `/api/notify` + `/api/razorpay` endpoints.
3. **Build Mobile App (`mobile-app/`)**: Expo SDK 52+ TypeScript app with Expo Router (`(auth)`, `(customer)`, `(dealer)`, `product/[id]`, `checkout/*`), `ThemeContext` (persisted dark mode), `AuthContext` (`onSnapshot` user doc for live dealer unlock), `CartContext` (retail + MOQ wholesale + referral), Services layer, and full UI polish.
4. **Create 52-Product Catalog & Seeding Pipeline (`scripts/`)**: `catalog_data.py` + `seed_products.py` (with local high-res studio-style SVG/PNG product render generator + Cloudinary upload + Firestore batch write).
5. **Verify & Test**: TypeScript type-checking (`tsc --noEmit`), Next.js production build (`npm run build`), unit tests for pricing/MOQ/order-ID/referral logic, and Expo export/lint verification.
6. **Generate Interview Preparation PDF**: Comprehensive, structured, beginner-friendly yet technically deep PDF (`docs/Califnco_Water_Purifier_Interview_Guide.pdf`) covering architecture, design rationale, workflows, schemas, code walkthrough, and interview Q&A.
