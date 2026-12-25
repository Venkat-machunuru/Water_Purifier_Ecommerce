"""
Generates a structured, publication-grade Interview Preparation PDF Guide
for the Califnco Aqua Water Purifier E-Commerce & Live Admin Panel project.
"""

import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS_DIR = ROOT / "docs"
HTML_PATH = DOCS_DIR / "Califnco_Water_Purifier_Interview_Guide.html"
PDF_PATH = DOCS_DIR / "Califnco_Water_Purifier_Interview_Guide.pdf"

HTML_CONTENT = r"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Califnco Aqua — Complete Engineering & Interview Preparation Guide</title>
<style>
  @page {
    size: A4;
    margin: 15mm 14mm 16mm 14mm;
  }
  * { box-sizing: border-box; }
  body {
    font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    color: #0f172a;
    line-height: 1.52;
    font-size: 10.5pt;
    margin: 0;
    padding: 0;
    background: #ffffff;
  }
  .cover {
    background: linear-gradient(135deg, #0f172a 0%, #0369a1 55%, #0284c7 100%);
    color: #ffffff;
    padding: 34px 30px;
    border-radius: 14px;
    margin-bottom: 20px;
  }
  .cover .badge {
    display: inline-block;
    background: rgba(255,255,255,0.18);
    border: 1px solid rgba(255,255,255,0.3);
    padding: 4px 12px;
    border-radius: 999px;
    font-size: 8.5pt;
    font-weight: 700;
    letter-spacing: 0.6px;
    text-transform: uppercase;
    margin-bottom: 12px;
  }
  .cover h1 {
    font-size: 22pt;
    line-height: 1.2;
    margin: 0 0 10px 0;
    font-weight: 800;
  }
  .cover p {
    font-size: 10.5pt;
    color: #e0f2fe;
    margin: 0 0 16px 0;
  }
  .cover-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
    margin-top: 14px;
  }
  .cover-stat {
    background: rgba(15, 23, 42, 0.35);
    border: 1px solid rgba(255,255,255,0.2);
    border-radius: 10px;
    padding: 10px;
  }
  .cover-stat .val { font-size: 13pt; font-weight: 800; color: #38bdf8; }
  .cover-stat .lbl { font-size: 8pt; color: #cbd5e1; margin-top: 2px; }

  h2 {
    font-size: 14pt;
    color: #0369a1;
    border-bottom: 2px solid #e0f2fe;
    padding-bottom: 5px;
    margin-top: 22px;
    margin-bottom: 10px;
    page-break-after: avoid;
  }
  h3 {
    font-size: 11.2pt;
    color: #0f172a;
    margin-top: 14px;
    margin-bottom: 6px;
    page-break-after: avoid;
  }
  p { margin: 0 0 8px 0; }
  ul, ol { margin: 4px 0 10px 0; padding-left: 20px; }
  li { margin-bottom: 4px; }
  code {
    font-family: 'Cascadia Code', Consolas, monospace;
    background: #f1f5f9;
    color: #0369a1;
    padding: 1px 5px;
    border-radius: 4px;
    font-size: 9pt;
  }
  pre {
    background: #0f172a;
    color: #e2e8f0;
    padding: 12px 14px;
    border-radius: 10px;
    font-family: 'Cascadia Code', Consolas, monospace;
    font-size: 8.5pt;
    line-height: 1.45;
    overflow-x: hidden;
    white-space: pre-wrap;
    page-break-inside: avoid;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 10px 0 14px 0;
    font-size: 9pt;
  }
  th {
    background: #0284c7;
    color: #ffffff;
    text-align: left;
    padding: 7px 9px;
    font-weight: 700;
  }
  td {
    border: 1px solid #e2e8f0;
    padding: 6px 9px;
    vertical-align: top;
  }
  tr:nth-child(even) td { background: #f8fafc; }
  tr { page-break-inside: avoid; }

  .callout {
    border-left: 4px solid #0284c7;
    background: #f0f9ff;
    padding: 10px 14px;
    border-radius: 0 10px 10px 0;
    margin: 10px 0 14px 0;
    page-break-inside: avoid;
  }
  .callout.amber {
    border-left-color: #d97706;
    background: #fffbeb;
  }
  .callout.green {
    border-left-color: #059669;
    background: #ecfdf5;
  }
  .callout-title {
    font-weight: 800;
    font-size: 9.5pt;
    margin-bottom: 4px;
    color: #0f172a;
  }

  .card-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin: 10px 0;
  }
  .mini-card {
    border: 1px solid #cbd5e1;
    border-radius: 10px;
    padding: 10px 12px;
    background: #ffffff;
    page-break-inside: avoid;
  }
  .mini-card h4 {
    margin: 0 0 4px 0;
    font-size: 9.8pt;
    color: #0369a1;
  }
  .qa-box {
    border: 1px solid #cbd5e1;
    border-radius: 10px;
    padding: 11px 13px;
    margin-bottom: 10px;
    page-break-inside: avoid;
  }
  .qa-q {
    font-weight: 800;
    color: #0369a1;
    margin-bottom: 4px;
  }
  .qa-a {
    color: #1e293b;
  }
  .diagram-wrap {
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 12px;
    background: #f8fafc;
    margin: 10px 0 14px 0;
    page-break-inside: avoid;
  }
  .page-break { page-break-before: always; }
</style>
</head>
<body>

<div class="cover">
  <div class="badge">Interview Preparation &amp; Architecture Master Guide</div>
  <h1>Califnco Aqua: Full-Stack Water Purifier E-Commerce &amp; Live Admin System</h1>
  <p>
    End-to-end engineering breakdown covering requirements mapping, architectural trade-offs, zero-cost (&#8377;0) cloud patterns,
    real-time synchronization, database schema, security rules, workflows, and interview Q&amp;A.
  </p>
  <div class="cover-grid">
    <div class="cover-stat">
      <div class="val">&#8377;0 / mo</div>
      <div class="lbl">100% Free-Tier Stack</div>
    </div>
    <div class="cover-stat">
      <div class="val">3 Roles</div>
      <div class="lbl">Customer, Dealer, Admin</div>
    </div>
    <div class="cover-stat">
      <div class="val">52 SKUs</div>
      <div class="lbl">5 Product Categories</div>
    </div>
    <div class="cover-stat">
      <div class="val">&lt;300ms</div>
      <div class="lbl">Zero-Refresh Live Sync</div>
    </div>
  </div>
</div>

<h2>1. Project Elevator Pitch (How to Explain This in 60 Seconds)</h2>
<div class="callout green">
  <div class="callout-title">Use this opening script in your interview:</div>
  "I built <strong>Califnco Aqua</strong>, a full-stack B2C and B2B water purifier e-commerce platform paired with a real-time operations admin panel — engineered completely on a <strong>&#8377;0 free-tier budget</strong>. On the mobile side (React Native with Expo Router &amp; TypeScript), retail customers can browse 52 curated purifiers and spares, pick delivery addresses on an interactive OpenStreetMap pin-picker, pay via Razorpay Test Checkout, track orders live, and book RO servicing. B2B dealers register with their GSTIN and remain behind a live approval gate until an Admin approves them on the Vercel Next.js dashboard — which unlocks ~30% wholesale pricing and minimum order quantity (MOQ) bulk ordering in real time via Firestore <code>onSnapshot</code> listeners. To avoid Firebase's paid Blaze plan for Cloud Functions, I designed Next.js API routes on Vercel (<code>/api/notify</code> and <code>/api/razorpay</code>) to handle server-side FCM push notifications, EmailJS receipts, and TextBee SMS alerts."
</div>

<h2>2. Requirements Identification &amp; Traceability Matrix</h2>
<p>Before writing any code, every business requirement from the specification was broken down into measurable engineering units and mapped directly to modules and verification criteria:</p>

<table>
  <thead>
    <tr>
      <th>ID</th>
      <th>Requirement</th>
      <th>Architectural Mapping (Files &amp; Modules)</th>
      <th>Verification / Acceptance</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>REQ-01</strong></td>
      <td>3-Role Authentication (Customer, Dealer, Admin)</td>
      <td><code>mobile-app/src/context/AuthContext.tsx</code>, <code>mobile-app/app/(auth)/*</code>, <code>admin-panel/src/context/AdminAuthContext.tsx</code></td>
      <td>Role stored in <code>users/{uid}.role</code>; routes gated by role &amp; enforced in <code>firestore.rules</code>.</td>
    </tr>
    <tr>
      <td><strong>REQ-02</strong></td>
      <td>Dealer GST Registration &amp; Live Approval Gate</td>
      <td><code>dealer-register.tsx</code>, <code>dealer-pending.tsx</code>, <code>admin-panel/src/app/dashboard/dealers/page.tsx</code></td>
      <td>New dealers get <code>dealerStatus: 'PENDING'</code>; Admin approval unlocks wholesale portal live via <code>onSnapshot</code>.</td>
    </tr>
    <tr>
      <td><strong>REQ-03</strong></td>
      <td>50+ Realistic Catalog Across 5 Categories</td>
      <td><code>scripts/catalog_data.py</code> (14 Purifiers, 10 Dispensers, 8 Pumps, 10 Filters, 10 Spares = 52 SKUs), <code>scripts/seed_products.py</code></td>
      <td>All 52 items seeded into Firestore with Cloudinary HTTPS URLs and technical specs.</td>
    </tr>
    <tr>
      <td><strong>REQ-04</strong></td>
      <td>Retail vs Wholesale Pricing &amp; MOQ Steppers</td>
      <td><code>shared/utils.ts</code> (<code>getEffectiveUnitPrice</code>, <code>getMinimumQty</code>), <code>CartContext.tsx</code>, <code>ProductCard.tsx</code></td>
      <td>Approved dealers see strikethrough retail price, ~30% lower wholesale price, and MOQ steps.</td>
    </tr>
    <tr>
      <td><strong>REQ-05</strong></td>
      <td>Deterministic Order &amp; Ticket IDs</td>
      <td><code>shared/utils.ts</code> (<code>generateOrderId</code>, <code>generateTicketId</code>), <code>orderService.ts</code></td>
      <td><code>ORD-YYYYMMDD-XXXX</code> used as both Firestore document ID and field for instant 3-screen correlation.</td>
    </tr>
    <tr>
      <td><strong>REQ-06</strong></td>
      <td>Razorpay Test Mode Checkout</td>
      <td><code>mobile-app/app/checkout/payment.tsx</code>, <code>admin-panel/src/app/api/razorpay/route.ts</code></td>
      <td>WebView Standard Checkout (<code>rzp_test_*</code>) captures <code>razorpay_payment_id</code> and marks order <code>PAID</code>.</td>
    </tr>
    <tr>
      <td><strong>REQ-07</strong></td>
      <td>Free Map Pin Picker &amp; Reverse Geocoding</td>
      <td><code>mobile-app/app/checkout/map-picker.tsx</code></td>
      <td>Leaflet + OpenStreetMap WebView + GPS (<code>expo-location</code>) + Geoapify/Nominatim address resolution.</td>
    </tr>
    <tr>
      <td><strong>REQ-08</strong></td>
      <td>RO Service Booking &amp; Technician Assignment</td>
      <td><code>mobile-app/app/(customer)/service.tsx</code>, <code>admin-panel/src/app/dashboard/service-desk/page.tsx</code></td>
      <td>Customers submit <code>SRV-*</code> tickets; Admin assigns technician name and updates status live.</td>
    </tr>
    <tr>
      <td><strong>REQ-09</strong></td>
      <td>Zero-Refresh Live Sync Dashboard</td>
      <td><code>admin-panel/src/services/adminFirestoreService.ts</code>, <code>orders/page.tsx</code></td>
      <td><code>onSnapshot</code> WebSocket streams push new mobile orders to Vercel dashboard in &lt;300ms.</td>
    </tr>
    <tr>
      <td><strong>REQ-10</strong></td>
      <td>Multi-Channel Alerts (Push + Email + SMS)</td>
      <td><code>admin-panel/src/app/api/notify/route.ts</code>, <code>notificationService.ts</code></td>
      <td>Parallel <code>Promise.allSettled</code> triggers Firebase Admin FCM, EmailJS REST, and TextBee SMS.</td>
    </tr>
    <tr>
      <td><strong>REQ-11</strong></td>
      <td>Clean Architecture &amp; Security Rules</td>
      <td><code>shared/models.ts</code>, <code>firestore.rules</code>, <code>firestore.indexes.json</code></td>
      <td>UI never calls Firestore directly; strict RBAC rules prevent client-side privilege escalation.</td>
    </tr>
    <tr>
      <td><strong>REQ-12</strong></td>
      <td>Bonus Polish (Dark Mode, Zoom, Referral)</td>
      <td><code>ThemeContext.tsx</code>, <code>ImageLightbox.tsx</code>, <code>SkeletonLoader.tsx</code>, <code>ProfileView.tsx</code></td>
      <td>Persisted dark theme, pinch/tap lightbox, skeleton shimmers, and <code>AQUA-*</code> &#8377;250 referral system.</td>
    </tr>
  </tbody>
</table>

<h2>3. High-Level System Architecture &amp; Live Data Flow</h2>
<div class="diagram-wrap">
  <svg viewBox="0 0 760 310" width="100%" xmlns="http://www.w3.org/2000/svg" style="font-family: Segoe UI, sans-serif;">
    <rect x="15" y="15" width="225" height="125" rx="12" fill="#ffffff" stroke="#0284c7" stroke-width="2"/>
    <rect x="15" y="15" width="225" height="28" rx="10" fill="#0284c7"/>
    <text x="127" y="34" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">ANDROID APP (Expo + RN + TS)</text>
    <text x="27" y="60" font-size="9.5" fill="#1e293b">&#8226; Customer &amp; Approved Dealer UI</text>
    <text x="27" y="76" font-size="9.5" fill="#1e293b">&#8226; 52 Cloudinary Catalog + Lightbox</text>
    <text x="27" y="92" font-size="9.5" fill="#1e293b">&#8226; OSM/Leaflet Map + Geoapify</text>
    <text x="27" y="108" font-size="9.5" fill="#1e293b">&#8226; Razorpay Test Checkout WebView</text>
    <text x="27" y="124" font-size="9.5" fill="#1e293b">&#8226; Persisted Dark Mode &amp; Referrals</text>

    <rect x="515" y="15" width="230" height="125" rx="12" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
    <rect x="515" y="15" width="230" height="28" rx="10" fill="#0f172a"/>
    <text x="630" y="34" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">VERCEL ADMIN PANEL (Next.js 15)</text>
    <text x="527" y="60" font-size="9.5" fill="#1e293b">&#8226; Live Orders Table (onSnapshot)</text>
    <text x="527" y="76" font-size="9.5" fill="#1e293b">&#8226; Dealer Approval Queue (Live)</text>
    <text x="527" y="92" font-size="9.5" fill="#1e293b">&#8226; Service Desk &amp; Tech Assignment</text>
    <text x="527" y="108" font-size="9.5" fill="#0369a1" font-weight="bold">&#8226; POST /api/notify (Blaze Bypass)</text>
    <text x="527" y="124" font-size="9.5" fill="#0369a1" font-weight="bold">&#8226; POST /api/razorpay (Test Orders)</text>

    <rect x="135" y="170" width="490" height="62" rx="12" fill="#fffbeb" stroke="#d97706" stroke-width="2"/>
    <text x="380" y="191" font-size="11" font-weight="bold" fill="#92400e" text-anchor="middle">FIREBASE SPARK FREE TIER (SINGLE SOURCE OF TRUTH)</text>
    <text x="380" y="210" font-size="9.5" fill="#78350f" text-anchor="middle">Firebase Auth (UID)  &#8226;  Cloud Firestore (WebSocket onSnapshot)  &#8226;  Role-Based Security Rules</text>

    <rect x="40" y="255" width="205" height="44" rx="10" fill="#ecfdf5" stroke="#059669" stroke-width="1.5"/>
    <text x="142" y="274" font-size="10" font-weight="bold" fill="#065f46" text-anchor="middle">Firebase Admin FCM / Expo Push</text>
    <text x="142" y="289" font-size="8.5" fill="#047857" text-anchor="middle">&#8594; Foreground Android Push Banner</text>

    <rect x="275" y="255" width="210" height="44" rx="10" fill="#f0f9ff" stroke="#0284c7" stroke-width="1.5"/>
    <text x="380" y="274" font-size="10" font-weight="bold" fill="#0369a1" text-anchor="middle">EmailJS REST API</text>
    <text x="380" y="289" font-size="8.5" fill="#0284c7" text-anchor="middle">&#8594; Transactional Order &amp; Dealer Emails</text>

    <rect x="515" y="255" width="205" height="44" rx="10" fill="#f5f3ff" stroke="#7c3aed" stroke-width="1.5"/>
    <text x="617" y="274" font-size="10" font-weight="bold" fill="#5b21b6" text-anchor="middle">TextBee Android SMS Gateway</text>
    <text x="617" y="289" font-size="8.5" fill="#6d28d9" text-anchor="middle">&#8594; Instant &#8377;0 SMS Receipt via Relay</text>

    <path d="M160 140 L210 170" stroke="#0284c7" stroke-width="2" marker-end="url(#arrow)"/>
    <path d="M550 170 L600 140" stroke="#059669" stroke-width="2" marker-end="url(#arrow)"/>
    <path d="M240 65 L515 65" stroke="#64748b" stroke-width="1.5" stroke-dasharray="5 3"/>
    <text x="377" y="59" font-size="8.5" fill="#475569" text-anchor="middle">HTTPS POST /api/notify &amp; /api/razorpay</text>
    <path d="M630 140 L630 245 L142 245 L142 255" fill="none" stroke="#475569" stroke-width="1.5"/>
    <path d="M380 245 L380 255" stroke="#475569" stroke-width="1.5"/>
    <path d="M617 245 L617 255" stroke="#475569" stroke-width="1.5"/>
    <defs>
      <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
        <path d="M0,0 L0,6 L7,3 z" fill="#0284c7"/>
      </marker>
    </defs>
  </svg>
</div>
<p><strong>What happens in &lt;300ms when a user places an order?</strong></p>
<ol>
  <li>User completes Razorpay Test payment inside the mobile WebView and receives <code>razorpay_payment_id</code>.</li>
  <li><code>orderService.ts</code> generates a deterministic ID (<code>ORD-20261218-4821</code>) and writes the document to <code>orders/{orderId}</code> in Cloud Firestore.</li>
  <li>Firestore immediately pushes that new document over an open WebSocket connection to the Vercel Admin Panel's <code>onSnapshot</code> listener — the row appears at the top of the Admin Orders table <strong>with zero page refresh</strong>.</li>
  <li>Simultaneously, the mobile app fires a non-blocking <code>POST /api/notify</code> request to Vercel, which runs FCM Push, EmailJS, and TextBee SMS concurrently using <code>Promise.allSettled</code>.</li>
</ol>

<div class="page-break"></div>

<h2>4. Key Architectural Decisions &amp; Trade-Offs ("Why X Over Y?")</h2>
<p>Interviewers rarely just ask <em>what</em> you built — they test whether you understand <em>why</em> you chose each technology and what trade-offs you accepted. Memorize these 8 decisions:</p>

<div class="card-grid">
  <div class="mini-card">
    <h4>1. Vercel Next.js API Routes vs. Firebase Cloud Functions</h4>
    <p><strong>Why:</strong> Firebase Cloud Functions require upgrading to the pay-as-you-go Blaze plan with a credit card. Moving server logic (<code>/api/notify</code>, <code>/api/razorpay</code>) to Vercel Next.js API Routes keeps secrets (<code>FIREBASE_PRIVATE_KEY</code>, <code>RAZORPAY_KEY_SECRET</code>) completely off the client while maintaining a strict &#8377;0 cost.</p>
    <p><strong>Trade-off:</strong> Notifications are client-triggered after Firestore write rather than database-trigger guaranteed, so we keep the call non-blocking and handle retries/status cleanly.</p>
  </div>

  <div class="mini-card">
    <h4>2. Firestore onSnapshot vs. REST Polling / getDocs()</h4>
    <p><strong>Why:</strong> Polling wastes Spark Plan read quotas (50K/day) and introduces latency. <code>onSnapshot</code> uses persistent WebSockets so new orders, status updates, and dealer approvals sync in &lt;300ms with zero page reload.</p>
    <p><strong>Trade-off:</strong> Must always unsubscribe inside <code>useEffect</code> cleanup functions to prevent memory leaks and zombie listeners.</p>
  </div>

  <div class="mini-card">
    <h4>3. Denormalized Order Documents vs. Normalized SQL Joins</h4>
    <p><strong>Why:</strong> Firestore has no server-side SQL JOINs. Embedding <code>userName</code>, <code>userPhone</code>, and item snapshots (<code>name</code>, <code>qty</code>, <code>unitPrice</code>) directly inside <code>orders/{orderId}</code> lets the Admin table render 50 orders in 1 query instead of N+1 reads.</p>
    <p><strong>Trade-off:</strong> Historical order snapshots stay immutable even if a product's price changes later — which is actually desirable in e-commerce!</p>
  </div>

  <div class="mini-card">
    <h4>4. Cloudinary Free CDN vs. Firebase Storage</h4>
    <p><strong>Why:</strong> Firebase Storage requires Blaze billing on newer projects. Cloudinary gives 25GB/month free bandwidth, automatic format/compression optimization, and fast global HTTPS URLs for all 52 products.</p>
  </div>

  <div class="mini-card">
    <h4>5. OpenStreetMap + Leaflet WebView + Geoapify vs. Google Maps</h4>
    <p><strong>Why:</strong> Google Maps SDK requires a billing-enabled Google Cloud account. Leaflet + OpenStreetMap inside <code>react-native-webview</code> paired with Geoapify (and OSM Nominatim fallback) gives interactive pin-drop + reverse geocoding at &#8377;0 with zero credit card.</p>
  </div>

  <div class="mini-card">
    <h4>6. Razorpay Standard Checkout in WebView vs. Native SDK</h4>
    <p><strong>Why:</strong> Native payment SDKs often break in Expo Go and complicate Gradle linking. Running Razorpay's official JS Checkout inside a WebView (<code>mixedContentMode="always"</code>) works identically in Expo Go and standalone Android APKs.</p>
  </div>

  <div class="mini-card">
    <h4>7. Unified TypeScript Monorepo (shared/) vs. Separate Repos</h4>
    <p><strong>Why:</strong> Sharing <code>shared/models.ts</code> and <code>shared/utils.ts</code> guarantees that the Mobile App and Next.js Admin Panel never drift on field names (<code>orderStatus</code>, <code>dealerStatus</code>, <code>ORD-*</code> format, MOQ rules).</p>
  </div>

  <div class="mini-card">
    <h4>8. Promise.allSettled in /api/notify vs. Sequential Await</h4>
    <p><strong>Why:</strong> Sending Push, Email, and SMS sequentially would triple checkout latency, and one failing service (e.g. carrier SMS timeout) could abort the others. <code>Promise.allSettled</code> executes all 3 channels in parallel and isolates failures per channel.</p>
  </div>
</div>

<h2>5. End-to-End Business Workflows</h2>

<h3>5.1 Customer Purchase &amp; Service Flow</h3>
<ol>
  <li><strong>Sign Up / Login:</strong> Customer creates an account (optionally entering a friend's <code>AQUA-XXXX</code> referral code). <code>AuthContext</code> creates <code>users/{uid}</code> with <code>role: 'Customer'</code>, auto-generates their unique referral code, and registers their push token.</li>
  <li><strong>Browse &amp; Filter 52 Products:</strong> Customer filters by 5 categories (<code>Purifiers</code>, <code>Dispensers</code>, <code>Pumps</code>, <code>Filters</code>, <code>Spares</code>), searches by name/SKU, sorts by price, toggles Dark Mode (persisted via <code>AsyncStorage</code>), and taps product photos for pinch-to-zoom inspection.</li>
  <li><strong>Cart, Referral &amp; Map Picker:</strong> Customer adds items, optionally applies a referral code (validated against Firestore for &#8377;250 off), and opens the Leaflet OSM Map Picker to drop a pin or tap GPS (<code>expo-location</code>) to reverse-geocode their street address.</li>
  <li><strong>Razorpay Test Checkout:</strong> App optionally requests a server-created Razorpay order from <code>/api/razorpay</code>, opens the WebView modal, captures <code>razorpay_payment_id</code>, writes <code>orders/ORD-YYYYMMDD-XXXX</code>, clears cart, and fires <code>/api/notify</code>.</li>
  <li><strong>Live Tracking &amp; Service Booking:</strong> Customer watches real-time progress (<code>PLACED &#8594; CONFIRMED &#8594; SHIPPED &#8594; DELIVERED</code>) and can submit RO Installation / Repair / AMC tickets (<code>SRV-YYYYMMDD-XXXX</code>).</li>
</ol>

<h3>5.2 B2B Dealer Approval &amp; Wholesale Flow</h3>
<ol>
  <li><strong>Business Registration:</strong> Dealer registers via <code>dealer-register.tsx</code> capturing Business Name and GSTIN. Firestore stores <code>role: 'Dealer'</code> and <code>dealerStatus: 'PENDING'</code>.</li>
  <li><strong>Live Approval Gate:</strong> Attempting to enter the app routes the unapproved dealer to <code>dealer-pending.tsx</code>, which stays locked while <code>AuthContext</code> listens to <code>users/{uid}</code> via <code>onSnapshot</code>.</li>
  <li><strong>1-Click Admin Approval:</strong> On the Vercel Admin Panel (<code>/dashboard/dealers</code>), clicking <strong>Approve Dealer</strong> updates <code>dealerStatus = 'APPROVED'</code> and sends an email/push notification.</li>
  <li><strong>Instant Unlock:</strong> The mobile app automatically transitions to <code>/(dealer)/catalog</code> without re-logging in, showing strikethrough retail prices, ~30% discounted wholesale prices, and enforced MOQ bulk steppers (e.g. 5, 10, 20 units).</li>
</ol>

<div class="page-break"></div>

<h2>6. Firestore Database Schema, Indexes &amp; Security Rules</h2>

<table>
  <thead>
    <tr>
      <th>Collection</th>
      <th>Document ID</th>
      <th>Core Fields</th>
      <th>Indexing &amp; Security Rule</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>users</code></td>
      <td><code>{firebaseUid}</code></td>
      <td><code>name</code>, <code>email</code>, <code>phone</code>, <code>role</code>, <code>dealerStatus</code>, <code>businessName</code>, <code>gstNumber</code>, <code>fcmToken</code>, <code>referralCode</code>, <code>rewardPoints</code>, <code>savedAddress</code>, <code>createdAt</code></td>
      <td>Users can create Customer or PENDING Dealer only; cannot modify own <code>role</code> or <code>dealerStatus</code> (only Admin can).</td>
    </tr>
    <tr>
      <td><code>products</code></td>
      <td><code>{slug_id}</code></td>
      <td><code>name</code>, <code>sku</code>, <code>category</code>, <code>retailPrice</code>, <code>wholesalePrice</code>, <code>minBulkQty</code>, <code>mrp</code>, <code>stock</code>, <code>imageUrl</code>, <code>gallery</code>, <code>specs</code>, <code>rating</code>, <code>isActive</code></td>
      <td>Public/auth read; Admin-only write.</td>
    </tr>
    <tr>
      <td><code>orders</code></td>
      <td><code>ORD-YYYYMMDD-XXXX</code></td>
      <td><code>orderId</code>, <code>userId</code>, <code>userName</code>, <code>userPhone</code>, <code>orderType</code>, <code>items[]</code>, <code>subtotal</code>, <code>discount</code>, <code>totalAmount</code>, <code>deliveryAddress</code>, <code>paymentId</code>, <code>paymentStatus</code>, <code>orderStatus</code></td>
      <td>Composite index: <code>(userId ASC, createdAt DESC)</code>. Users read/create own orders; Admin reads/updates all.</td>
    </tr>
    <tr>
      <td><code>service_bookings</code></td>
      <td><code>SRV-YYYYMMDD-XXXX</code></td>
      <td><code>ticketId</code>, <code>userId</code>, <code>serviceType</code>, <code>productModel</code>, <code>preferredDate</code>, <code>timeSlot</code>, <code>address</code>, <code>status</code>, <code>technicianName</code></td>
      <td>Composite index: <code>(userId ASC, createdAt DESC)</code>. Users create/read own; Admin assigns technician &amp; updates status.</td>
    </tr>
    <tr>
      <td><code>referrals</code></td>
      <td><code>{autoId}</code></td>
      <td><code>referrerUid</code>, <code>refereeUid</code>, <code>referralCode</code>, <code>rewardAmount</code>, <code>status</code>, <code>createdAt</code></td>
      <td>Prevents bloating user documents; authenticated referee creates record on valid code redemption.</td>
    </tr>
  </tbody>
</table>

<div class="callout amber">
  <div class="callout-title">Security Highlight to Mention in Interviews:</div>
  "I avoided leaving Firestore in open Test Mode. In <code>firestore.rules</code>, a user signing up can only create a document with <code>role == 'Customer'</code> or <code>role == 'Dealer' &amp;&amp; dealerStatus == 'PENDING'</code>, and update rules explicitly check <code>request.resource.data.role == resource.data.role</code> so no malicious client can escalate themselves to Admin or self-approve their dealership."
</div>

<h2>7. Clean Code Architecture &amp; Monorepo Map</h2>
<p>To earn top marks for code cleanliness and maintainability, the codebase strictly separates <strong>Presentation (UI)</strong>, <strong>State/Context</strong>, <strong>Domain Logic</strong>, and <strong>Data/Services</strong>:</p>
<pre>califnco-aqua-ecommerce/
├── shared/
│   ├── models.ts               # Single source of truth for TS interfaces (User, Product, Order, Service)
│   ├── utils.ts                # Pure functions: ORD/SRV IDs, wholesale pricing, MOQ, referral totals
│   └── utils.test.ts           # Unit tests verifying pricing, MOQ, IDs, and discounts (5/5 passing)
├── mobile-app/                 # Expo SDK 52 + TypeScript + Expo Router
│   ├── app/(auth)/             # login.tsx, register.tsx, dealer-register.tsx, dealer-pending.tsx
│   ├── app/(customer)/         # home.tsx, cart.tsx, orders.tsx, service.tsx, profile.tsx
│   ├── app/(dealer)/           # catalog.tsx, bulk-cart.tsx, dealer-orders.tsx, profile.tsx
│   ├── app/product/[id].tsx    # Specs view + pinch/tap ImageLightbox
│   ├── app/checkout/           # map-picker.tsx (Leaflet OSM) &amp; payment.tsx (Razorpay WebView)
│   └── src/
│       ├── context/            # AuthContext (live onSnapshot), CartContext, ThemeContext (Dark Mode)
│       ├── services/           # productService.ts, orderService.ts, notificationService.ts
│       └── components/         # CatalogFeed, CartCheckoutView, ProductCard, ImageLightbox, SkeletonLoader
├── admin-panel/                # Next.js 15 App Router + Tailwind CSS (Vercel)
│   └── src/app/
│       ├── login/page.tsx      # Admin role-verified login
│       ├── dashboard/          # orders/, dealers/, service-desk/, catalog/ (all onSnapshot)
│       └── api/                # notify/route.ts (FCM + EmailJS + TextBee), razorpay/route.ts
├── scripts/
│   ├── catalog_data.py         # 52 realistic water purifier/dispenser/pump/filter/spare SKUs
│   └── seed_products.py        # Generates matched SVG product renders, uploads to Cloudinary, seeds Firestore
├── firestore.rules             # Production RBAC rules
└── firestore.indexes.json      # Composite indexes for filtered + sorted queries</pre>

<div class="page-break"></div>

<h2>8. Top 12 Interview Questions &amp; Confident Model Answers</h2>

<div class="qa-box">
  <div class="qa-q">Q1. How does your Admin Panel update instantly without refreshing the page?</div>
  <div class="qa-a"><strong>Answer:</strong> Instead of one-time REST fetches or <code>getDocs()</code>, the Admin dashboard subscribes to Firestore collections using <code>onSnapshot(query(collection(db, 'orders'), orderBy('createdAt', 'desc')))</code>. Firestore maintains an open WebSocket/gRPC stream and pushes only the changed documents to the client in under 300ms whenever the mobile app writes a new order.</div>
</div>

<div class="qa-box">
  <div class="qa-q">Q2. Why did you put FCM Push, EmailJS, and TextBee inside Vercel Next.js API routes instead of Firebase Cloud Functions?</div>
  <div class="qa-a"><strong>Answer:</strong> Firebase Cloud Functions require upgrading to the Blaze pay-as-you-go plan with a credit card. Hosting <code>/api/notify</code> as a Next.js serverless API route on Vercel keeps all private keys (<code>FIREBASE_PRIVATE_KEY</code>, <code>TEXTBEE_API_KEY</code>, <code>RAZORPAY_KEY_SECRET</code>) secure on the server at &#8377;0 cost.</div>
</div>

<div class="qa-box">
  <div class="qa-q">Q3. What happens if TextBee SMS fails or times out during checkout? Does the order fail?</div>
  <div class="qa-a"><strong>Answer:</strong> No. First, the Firestore order write happens before notification dispatch. Second, <code>/api/notify</code> runs FCM, EmailJS, and TextBee inside <code>Promise.allSettled()</code>, which guarantees each channel is independent — a slow or offline SMS gateway never blocks the push notification, email receipt, or checkout confirmation screen.</div>
</div>

<div class="qa-box">
  <div class="qa-q">Q4. How do you prevent a normal customer from hacking the API to get Dealer wholesale prices or Admin access?</div>
  <div class="qa-a"><strong>Answer:</strong> Security is enforced at the database layer in <code>firestore.rules</code>, not just in UI screens. On signup, rules reject any document creation where <code>role == 'Admin'</code> or <code>dealerStatus == 'APPROVED'</code>. On updates, users cannot alter their own <code>role</code> or <code>dealerStatus</code> fields — only an authenticated Admin can approve a dealer.</div>
</div>

<div class="qa-box">
  <div class="qa-q">Q5. Why did you reuse shared components like CatalogFeed and CartCheckoutView for both Customers and Dealers?</div>
  <div class="qa-a"><strong>Answer:</strong> Both roles browse the same 52-product catalog and use the same checkout pipeline, differing mainly in pricing tier (<code>retailPrice</code> vs <code>wholesalePrice</code>) and minimum quantity (<code>1</code> vs <code>minBulkQty</code>). Parameterizing <code>CatalogFeed</code> and <code>CartCheckoutView</code> by <code>mode</code> plus pure helper functions in <code>shared/utils.ts</code> eliminates code duplication and ensures bug fixes apply to both roles automatically.</div>
</div>

<div class="qa-box">
  <div class="qa-q">Q6. How does Razorpay work in Expo without native module linking issues?</div>
  <div class="qa-a"><strong>Answer:</strong> I embedded Razorpay Standard Checkout inside a <code>react-native-webview</code> modal with <code>mixedContentMode="always"</code> and <code>originWhitelist={['*']}</code>. When the user completes test card/UPI payment, Razorpay's JS <code>handler(response)</code> posts the <code>razorpay_payment_id</code> back to React Native via <code>window.ReactNativeWebView.postMessage</code>.</div>
</div>

<div class="qa-box">
  <div class="qa-q">Q7. Why did you generate deterministic Order IDs (ORD-YYYYMMDD-XXXX) instead of Firestore auto-IDs?</div>
  <div class="qa-a"><strong>Answer:</strong> Random 20-character Firestore IDs are hard for customers, support teams, and live demo evaluators to verify across screens. Generating <code>ORD-YYYYMMDD-XXXX</code> and using it as both the document key and <code>orderId</code> field makes every order human-readable and instantly verifiable across the phone, Admin table, and Firestore Console.</div>
</div>

<div class="qa-box">
  <div class="qa-q">Q8. How would you scale this app from 52 products to 50,000 products?</div>
  <div class="qa-a"><strong>Answer:</strong> Currently we subscribe to active products in one listener, which is fast and cheap for 52 items. At 50,000 products, I would switch to cursor-based pagination (<code>limit(20)</code> + <code>startAfter()</code>), add server-side full-text search via Algolia or Typesense, and move stock deduction into a Firestore Transaction to prevent overselling under concurrency.</div>
</div>

<div class="qa-box">
  <div class="qa-q">Q9. Why does Firestore require composite indexes for your Order History query?</div>
  <div class="qa-a"><strong>Answer:</strong> Filtering on one field (<code>where('userId', '==', uid)</code>) while sorting on a different field (<code>orderBy('createdAt', 'desc')</code>) requires a composite index in Firestore because Firestore guarantees query speed proportional to result size. I pre-defined these in <code>firestore.indexes.json</code>.</div>
</div>

<div class="qa-box">
  <div class="qa-q">Q10. How did you implement free Maps &amp; Reverse Geocoding without Google Maps billing?</div>
  <div class="qa-a"><strong>Answer:</strong> I rendered Leaflet.js with OpenStreetMap tiles inside a WebView with a fixed center crosshair pin. When the user drags the map (<code>moveend</code>) or taps GPS (<code>expo-location</code>), the coordinates are reverse-geocoded via Geoapify's free API (with OSM Nominatim as a zero-key fallback) to populate the formatted delivery address.</div>
</div>

<div class="qa-box">
  <div class="qa-q">Q11. How does Dark Mode persist across app restarts without flickering?</div>
  <div class="qa-a"><strong>Answer:</strong> <code>ThemeContext.tsx</code> loads the saved theme preference from <code>AsyncStorage</code> (<code>@califnco_theme</code>) on mount and provides reactive <code>colors</code> tokens (<code>background</code>, <code>card</code>, <code>text</code>, <code>primary</code>, <code>border</code>) to every screen, while toggling writes the updated preference back to <code>AsyncStorage</code> immediately.</div>
</div>

<div class="qa-box">
  <div class="qa-q">Q12. How do you prevent a user from applying their own referral code?</div>
  <div class="qa-a"><strong>Answer:</strong> Both the Cart UI (<code>CartCheckoutView.tsx</code>) and <code>applyReferralCredit()</code> in <code>orderService.ts</code> explicitly check <code>referrerDoc.id === refereeUid</code> before crediting points or applying the &#8377;250 discount, and referral transactions are logged in the separate <code>referrals</code> collection for auditability.</div>
</div>

<h2>9. Live Demo Walkthrough Checklist (3-Screen Sync)</h2>
<ol>
  <li><strong>Setup Side-by-Side:</strong> Android phone (mirrored via <code>scrcpy</code>) | Vercel Admin Panel | Firebase Firestore Console.</li>
  <li><strong>Customer Flow:</strong> Show Dark Mode toggle, filter 52 products across categories, pinch-zoom a product image, drop an OSM map pin, pay with Razorpay Test Card (<code>4111 1111 1111 1111</code>).</li>
  <li><strong>Zero-Refresh Sync:</strong> Point to the exact <code>ORD-YYYYMMDD-XXXX</code> ID appearing simultaneously on the Phone Success screen, Admin Orders table, and Firestore Console — plus Push + Email + SMS arrival.</li>
  <li><strong>Admin &#8594; Mobile Sync:</strong> Change Order Status from <code>PLACED</code> to <code>SHIPPED</code> on Vercel and show the foreground push banner drop on the phone.</li>
  <li><strong>Dealer Live Unlock:</strong> Show Dealer waiting on Pending Approval Gate &#8594; click Approve on Vercel &#8594; phone unlocks Wholesale Catalog (~30% off + MOQ) automatically.</li>
</ol>

</body>
</html>
"""


def main():
    DOCS_DIR.mkdir(parents=True, exist_ok=True)
    HTML_PATH.write_text(HTML_CONTENT, encoding="utf-8")

    browser_candidates = [
        Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
        Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe"),
    ]
    browser = next((p for p in browser_candidates if p.exists()), None)
    if not browser:
        raise RuntimeError("Neither Microsoft Edge nor Google Chrome was found to render PDF.")

    import tempfile
    with tempfile.TemporaryDirectory() as tmp_profile:
        cmd = [
            str(browser),
            "--headless=new",
            "--disable-gpu",
            f"--user-data-dir={tmp_profile}",
            "--no-pdf-header-footer",
            f"--print-to-pdf={PDF_PATH}",
            HTML_PATH.as_uri(),
        ]
        subprocess.run(cmd, check=True, timeout=30)
    print(f"Generated PDF successfully at: {PDF_PATH} ({PDF_PATH.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
