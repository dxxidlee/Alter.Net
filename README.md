# I+DENTITY

A conceptual e-commerce experience exploring digital identity commodification through a forensic archive interface.

## 🎯 Project Overview

I+DENTITY is an interactive web experience that critiques how online identities are bought, sold, and commodified. The interface mimics classified documents and forensic archives, creating an unsettling juxtaposition between bureaucratic precision and the human cost of digital surveillance.

## 🛠 Tech Stack

- **Framework:** Next.js 15 + React 18
- **Language:** TypeScript
- **Styling:** TailwindCSS
- **Animations:** Framer Motion
- **Deployment:** Vercel (recommended)

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

```bash
npm run build
npm start
```

## 📁 Project Structure

```
I+DENTITY/
├── app/                    # Next.js app directory
│   ├── page.tsx           # Landing page
│   ├── shop/              # Shop/archive page
│   ├── identity/[id]/     # Individual identity detail pages
│   ├── scan/              # Face scan upload page
│   ├── checkout/          # Transaction completion page
│   ├── layout.tsx         # Root layout with Navbar/Footer
│   └── globals.css        # Global styles and animations
├── components/            # React components
│   ├── Navbar.tsx
│   ├── Footer.tsx
│   ├── IdentityGrid.tsx
│   └── IdentityCard.tsx
├── data/                  # Mock data
│   └── identities.json    # Identity catalog
└── public/                # Static assets (images, fonts)
```

## 🎨 Design System

### Visual Language
- **Aesthetic:** Forensic archive / declassified documents
- **Palette:** Black & white with Federal Blue accent (#3B4D82)
- **Typography:** IBM Plex Mono, OCR-A, Neue Haas Grotesk

### Design Motifs
- `(TYPE)`, `(STATUS)`, `(FILE ID)` labels
- Crosshair `+` markers
- Circle `⦿` corner markers
- Grid overlays
- Scan line animations

## 📄 Pages

1. **Landing (/)** - Archive entry point with classification headers
2. **Shop (/shop)** - Grid of identity cards with hover effects
3. **Identity Detail (/identity/[id])** - Full metadata and purchase interface
4. **Face Scan (/scan)** - Upload interface with animated scanning
5. **Checkout (/checkout)** - Mock transaction confirmation

## 🎭 Features

- **Interactive Identity Cards** - Hover effects with scan lines
- **Face Upload Simulation** - Animated biometric scanning
- **Mock Transactions** - Conceptual purchase flow
- **Responsive Design** - Works on mobile, tablet, and desktop
- **Forensic Aesthetics** - Classified document styling throughout

## 🖼 Adding Real Images

To replace placeholder images with actual photos:

1. Add images to `/public/assets/` directory
2. Name them: `identity-01.jpg`, `identity-02.jpg`, etc.
3. Optional: Add hover videos as `identity-01-hover.mp4`
4. The system will automatically use them

## ⚠️ Disclaimer

This is a **conceptual art project** exploring themes of digital identity, surveillance, and commodification. No actual personal data is collected, stored, or sold. All identities and transactions are fictional.

## 📝 License

© 2025 David Lee. All rights reserved.

This project is for educational and artistic purposes only.

---

**Created by:** David Lee  
**Version:** 1.0.0  
**Date:** November 6, 2025

