"""
Seeds all 52 Califnco Aqua products into Cloud Firestore with matched,
studio-style product images uploaded to Cloudinary (free tier, zero Blaze billing).

Usage:
  1. Copy scripts/.env.example -> scripts/.env and fill Cloudinary + Firebase Admin credentials.
  2. pip install -r scripts/requirements.txt
  3. python scripts/seed_products.py
"""

import os
import html
from pathlib import Path
from dotenv import load_dotenv
import cloudinary
import cloudinary.uploader
import firebase_admin
from firebase_admin import credentials, firestore

from catalog_data import PRODUCTS

load_dotenv(Path(__file__).parent / ".env")

CATEGORY_PALETTES = {
    "Purifiers": ("#0284c7", "#e0f2fe", "RO + UV + MINERAL"),
    "Dispensers": ("#0d9488", "#ccfbf1", "HOT • COLD • PURE"),
    "Pumps": ("#4f46e5", "#e0e7ff", "HIGH-PRESSURE DC"),
    "Filters": ("#059669", "#d1fae5", "MULTI-STAGE MEDIA"),
    "Spares": ("#475569", "#f1f5f9", "GENUINE OEM SPARE"),
}


def render_category_svg(product: dict) -> str:
    """Generates a crisp 1:1 600x600 studio-style SVG render matched to product & category."""
    accent, tint, tagline = CATEGORY_PALETTES[product["category"]]
    name = html.escape(product["name"])
    sku = html.escape(product["sku"])
    cap = html.escape(product["specs"]["capacity"])
    tech = html.escape(product["specs"]["technology"])

    # Split product name into 2 clean lines for typography
    words = name.split()
    mid = max(1, len(words) // 2)
    line1 = " ".join(words[:mid])
    line2 = " ".join(words[mid:])

    # Category-specific clean vector silhouette
    cat = product["category"]
    if cat == "Purifiers":
        icon_svg = f'''
          <rect x="215" y="135" width="170" height="225" rx="22" fill="#ffffff" stroke="{accent}" stroke-width="6"/>
          <rect x="235" y="155" width="130" height="90" rx="12" fill="{tint}"/>
          <circle cx="300" cy="200" r="24" fill="{accent}"/>
          <path d="M300 184 C309 196 312 204 300 214 C288 204 291 196 300 184 Z" fill="#ffffff"/>
          <rect x="285" y="285" width="30" height="14" rx="5" fill="{accent}"/>
          <path d="M300 299 v20" stroke="{accent}" stroke-width="6" stroke-linecap="round"/>
        '''
    elif cat == "Dispensers":
        icon_svg = f'''
          <rect x="235" y="125" width="130" height="240" rx="18" fill="#ffffff" stroke="{accent}" stroke-width="6"/>
          <rect x="255" y="148" width="90" height="75" rx="8" fill="{tint}"/>
          <circle cx="278" cy="185" r="10" fill="#ef4444"/>
          <circle cx="322" cy="185" r="10" fill="{accent}"/>
          <rect x="255" y="245" width="90" height="95" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
        '''
    elif cat == "Pumps":
        icon_svg = f'''
          <rect x="195" y="175" width="140" height="115" rx="20" fill="#ffffff" stroke="{accent}" stroke-width="6"/>
          <circle cx="345" cy="232" r="46" fill="{tint}" stroke="{accent}" stroke-width="6"/>
          <circle cx="345" cy="232" r="16" fill="{accent}"/>
          <line x1="220" y1="205" x2="290" y2="205" stroke="{accent}" stroke-width="5" stroke-linecap="round"/>
          <line x1="220" y1="232" x2="290" y2="232" stroke="{accent}" stroke-width="5" stroke-linecap="round"/>
          <line x1="220" y1="259" x2="290" y2="259" stroke="{accent}" stroke-width="5" stroke-linecap="round"/>
        '''
    elif cat == "Filters":
        icon_svg = f'''
          <rect x="245" y="135" width="110" height="220" rx="16" fill="#ffffff" stroke="{accent}" stroke-width="6"/>
          <rect x="265" y="155" width="70" height="180" rx="8" fill="{tint}"/>
          <line x1="265" y1="195" x2="335" y2="195" stroke="{accent}" stroke-width="3" stroke-dasharray="6 4"/>
          <line x1="265" y1="245" x2="335" y2="245" stroke="{accent}" stroke-width="3" stroke-dasharray="6 4"/>
          <line x1="265" y1="295" x2="335" y2="295" stroke="{accent}" stroke-width="3" stroke-dasharray="6 4"/>
        '''
    else:
        icon_svg = f'''
          <circle cx="300" cy="235" r="95" fill="{tint}" stroke="{accent}" stroke-width="6"/>
          <path d="M265 235 h70 M300 200 v70" stroke="{accent}" stroke-width="10" stroke-linecap="round"/>
          <circle cx="300" cy="235" r="24" fill="#ffffff" stroke="{accent}" stroke-width="5"/>
        '''

    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="100%" stop-color="{tint}"/>
    </linearGradient>
  </defs>
  <rect width="600" height="600" fill="url(#bg)"/>
  <rect x="24" y="24" width="552" height="552" rx="32" fill="#ffffff" fill-opacity="0.72" stroke="#e2e8f0" stroke-width="2"/>
  <rect x="48" y="48" width="185" height="32" rx="16" fill="{accent}"/>
  <text x="140" y="69" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">{tagline}</text>
  <text x="550" y="69" font-family="monospace" font-size="14" font-weight="bold" fill="#475569" text-anchor="end">{sku}</text>
  {icon_svg}
  <text x="300" y="425" font-family="Arial, sans-serif" font-size="21" font-weight="bold" fill="#0f172a" text-anchor="middle">{line1}</text>
  <text x="300" y="454" font-family="Arial, sans-serif" font-size="21" font-weight="bold" fill="#0f172a" text-anchor="middle">{line2}</text>
  <rect x="110" y="480" width="380" height="40" rx="12" fill="{tint}"/>
  <text x="300" y="505" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="{accent}" text-anchor="middle">{cap} • {tech[:32]}</text>
  <text x="300" y="552" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#64748b" text-anchor="middle">CALIFNCO AQUA CERTIFIED</text>
</svg>'''


def main():
    out_dir = Path(__file__).parent / "generated_images"
    out_dir.mkdir(exist_ok=True)

    cloud_name = os.getenv("CLOUDINARY_CLOUD_NAME")
    cloud_key = os.getenv("CLOUDINARY_API_KEY")
    cloud_secret = os.getenv("CLOUDINARY_API_SECRET")
    use_cloudinary = bool(cloud_name and cloud_key and cloud_secret)

    if use_cloudinary:
        cloudinary.config(
            cloud_name=cloud_name,
            api_key=cloud_key,
            api_secret=cloud_secret,
            secure=True,
        )
        print("Cloudinary configured. Uploading 52 matched product assets...")
    else:
        print("Cloudinary credentials not found in scripts/.env — generating local SVGs only.")

    sa_env = os.getenv("FIREBASE_SERVICE_ACCOUNT_PATH")
    sa_path = None
    if sa_env:
        candidates = [
            Path(sa_env),
            (Path(__file__).parent / sa_env).resolve(),
            (Path(__file__).parent.parent / sa_env).resolve(),
        ]
        for candidate in candidates:
            if candidate.exists():
                sa_path = candidate
                break

    use_firestore = sa_path is not None
    if use_firestore:
        cred = credentials.Certificate(str(sa_path))
        firebase_admin.initialize_app(cred)
        db = firestore.client()
        batch = db.batch()
        print("Firebase Admin initialized. Preparing Firestore batch write...")
    else:
        db = None
        batch = None
        print("FIREBASE_SERVICE_ACCOUNT_PATH not found — skipping Firestore write.")

    for idx, product in enumerate(PRODUCTS, start=1):
        png_path = out_dir / f"{product['id']}.png"
        jpg_path = out_dir / f"{product['id']}.jpg"
        asset_path = png_path if png_path.exists() else jpg_path if jpg_path.exists() else None

        if asset_path is None:
            svg_path = out_dir / f"{product['id']}.svg"
            svg_path.write_text(render_category_svg(product), encoding="utf-8")
            asset_path = svg_path

        if use_cloudinary:
            upload_kwargs = {
                "folder": "califnco-aqua/products",
                "public_id": product["id"],
                "overwrite": True,
                "resource_type": "image",
            }
            if asset_path.suffix.lower() == ".svg":
                upload_kwargs["format"] = "png"
            upload_res = cloudinary.uploader.upload(str(asset_path), **upload_kwargs)
            image_url = upload_res["secure_url"]
        else:
            image_url = f"https://res.cloudinary.com/demo/image/upload/v1/{product['id']}.png"

        doc_data = {
            **product,
            "imageUrl": image_url,
            "gallery": [image_url],
        }

        if use_firestore and batch is not None and db is not None:
            ref = db.collection("products").document(product["id"])
            batch.set(ref, doc_data)

        print(f"[{idx:02d}/52] Prepared {product['sku']} -> {product['name']}")

    if use_firestore and batch is not None:
        batch.commit()
        print("Successfully seeded all 52 products into Firestore!")
    else:
        print("Generated 52 local product renders in scripts/generated_images/.")


if __name__ == "__main__":
    main()
