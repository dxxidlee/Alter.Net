# 🧾 Product Requirements Document (PRD)
**Project Title:** I+DENTITY
**Version:** 1.0  
**Author:** David Lee
**Date:** 2025-11-06  

---

## 1. Overview
**Concept:**  
I+DENTITY is a conceptual e-commerce experience where users can “buy” and “sell” digital identities. The interface mimics forensic archives, blending bureaucratic precision with emotional unease. It visually references official documents — boxes, crosshair grids, and typographic codes — to critique how online identities are commodified.

**Primary Goal:**  
Create an interactive web experience that looks like a **classified digital archive** but functions as an **online shop**, allowing users to:
- Browse “identities” as products (each with a face, alias, and metadata)
- Optionally click into individual product pages (to be decided after prototype)
- Access an interactive **“Scan Your Face”** upload section that visually simulates data collection

---

## 2. Tech Stack
| Layer | Tool | Purpose |
|-------|------|----------|
| IDE | **Cursor** | Core code editing, versioning, & AI-assisted dev |
| Co-AI | **Claude** | Ideation, microcopy, visual concepts, metadata text |
| Framework | **Next.js + React** | Routing, dynamic pages |
| Styling | **TailwindCSS** | For precise grid layouts + responsive typography |
| Animations | **GSAP** or **Framer Motion** | Hover effects & page transitions |
| Deployment | **Vercel** | Hosting |
| Database (if needed) | **JSON mock data / Firebase** | To simulate product identity catalog |
| Face Upload | **File upload + canvas** (conceptual) | Users upload image; script animates “scan” effect |

---

## 3. User Flow (Prime Workflow)
1. **Landing Page**
   - Archive header like `(TYPE) DIGITAL IDENTITY MARKET`
   - Scroll prompt → enters main shop  
2. **Shop Page (Main Focus)**
   - Grid of identity cards (hover = video or name reveal, like Demon Footwear)
   - Each card = minimal product tile with metadata `(IMG-001)`, `(FILE:01-B)`
3. **Product Detail Page (optional)**
   - Enlarged identity photo, metadata, mock “buy” action
   - “CLASSIFIED FILE” style layout
4. **Upload/Scan Page**
   - “SCAN YOUR FACE” with drop zone + animated scanning overlay
   - Once uploaded → mock result assigns fake identity data
5. **Checkout Simulation**
   - “Transaction Approved / New Identity Generated” screen  
   - Option to download fake ID PDF

---

## 4. Visual + UI Direction
**Aesthetic Reference:**  
Your “Tinder Swindler” dossier layout — heavy boxes, visible grids, technical corners, circular markers, type labels.

**Design Language:**
- Style: forensic archive / declassified file  
- Palette: black & white + single accent (Federal Blue)  
- Typefaces: `IBM Plex Mono`, `OCR-A`, `Neue Haas Grotesk`  
- Common motifs:
  - `(TYPE)`, `(STATUS)`, `(FILE ID)`, `(EVIDENCE)`  
  - Crosshair `+` markers  
  - `⦿` circles on intersections  
  - File code headers like `(A)` or `(IMG-001)`

---

## 5. Core Components
| Component | Function | Description |
|------------|-----------|-------------|
| `Navbar` | Global | Displays “IDENTITY MARKET [PUBLIC LEAK]” + nav links |
| `IdentityGrid` | Main shop | Responsive grid w/ hover image or video transitions |
| `IdentityCard` | Product tile | Metadata tags, image hover, link to details |
| `IdentityDetail` | Product page | Large photo, file info, “buy” button |
| `FaceScan` | Upload page | Upload + animated scanning overlay |
| `CheckoutResult` | Confirmation | “Identity Created” message |
| `Footer` | Persistent | Technical footer with copyright + file code |

---

## 6. Data Structure Example
```json
{
  "id": "file01-A",
  "name": "Ava Lin",
  "type": "Synthetic Influencer",
  "origin": "Seoul, KR",
  "yearsActive": "2022–2025",
  "status": "Leaked",
  "image": "/assets/ava.png",
  "videoHover": "/assets/ava_hover.mp4",
  "price": "$180",
  "description": "Generated persona used for product seeding campaigns."
}
