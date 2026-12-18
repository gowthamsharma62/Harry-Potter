# 🪄 Hogwarts Magical Gallery

> A Harry Potter-themed magical image gallery application with immersive Wizarding World aesthetics.

![Theme](https://img.shields.io/badge/Theme-Harry%20Potter-gold)
![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![License](https://img.shields.io/badge/License-MIT-blue)

## ✨ Features

### 🖼️ Magical Gallery
- Responsive grid layout with enchanted photo frames
- Lazy loading for optimal performance
- Full-screen lightbox with spell-like transitions
- Sort by upload time or file size

### 📤 Wizard's Archive (Upload)
- Drag & drop file upload
- Add images via URL (Google Images, Unsplash)
- File validation (JPG, PNG, WEBP)
- Size limit: 10MB

### 🌧️ Atmospheric Effects
- Animated rain overlay
- Floating magical particles
- Golden glow on image hover

### 🧭 Navigation
- Sticky responsive navbar
- Sections for Home, Gallery, Upload, Clips, Spells, and Books
- Magical hover animations

### 🔮 Spells & Effects Control
Toggle various magical effects:
- Rain
- Particles
- Candles
- Glow effects
- Animations
- Night mode

## 🚀 Quick Start

### Prerequisites
- Node.js 18 or higher
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start the server
npm start
```

The application will be available at `http://localhost:3000`

## Kokonut UI workspace

The existing gallery remains an Express-served HTML app. A separate React, Vite,
and Tailwind workspace is available for Kokonut UI components:

```bash
cd kokonut-ui
npm run dev
```

Install components from the Kokonut UI registry from that directory:

```bash
npx shadcn@latest add @kokonutui/<component-name>
```

## 📁 Project Structure

```
hogwarts-gallery/
├── public/
│   ├── assets/             # Static assets grouped by section
│   │   ├── books/covers/
│   │   ├── home/
│   │   └── shared/
│   ├── css/
│   │   ├── sections/       # Section and shared style modules
│   │   └── style.css       # Ordered CSS import manifest
│   ├── js/                 # Section-specific application scripts
│   │   ├── books/
│   │   ├── gallery/
│   │   ├── home/
│   │   ├── layout/
│   │   ├── shared/
│   │   ├── spells/
│   │   ├── upload/
│   │   └── videos/
│   ├── layout/
│   │   └── index.html      # Main page shell
│   ├── sections/           # HTML fragments grouped by section
│   └── index.html          # Generated page served by Express
├── scripts/
│   └── build.js            # Assembles the section HTML fragments
├── data/
│   ├── images.json         # Image metadata storage
│   └── videos.json         # Video metadata storage
├── uploads/                # Uploaded image and video files
├── server.js              # Express backend
├── package.json
└── README.md
```

Run `npm run build` to regenerate `public/index.html` from the layout shell and
section fragments. Both `npm start` and `npm run dev` build the page before
starting the server.

## 🎨 Design Features

### Color Palette
- **Deep Blacks & Browns**: Castle stone backgrounds
- **Gold (#d4af37)**: Primary accent color
- **Emerald (#2ecc71)**: Secondary magical highlights
- **Crimson (#c0392b)**: Warning states
- **Parchment (#d4c4a8)**: Text and light elements

### Typography
- **Cinzel**: Display headings (wizardly serif)
- **Crimson Text**: Body text (elegant serif)
- **MedievalSharp**: Accent text (fantasy style)

### Effects
- Subtle rain animation
- Floating golden particles
- Candle flame flickering
- Hover glow transitions
- Spell-flash lightbox animation

## 🔧 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/images` | Get all images (supports `sort` and `order` params) |
| POST | `/api/upload` | Upload image file |
| POST | `/api/add-url` | Add image from URL |
| DELETE | `/api/images/:id` | Delete an image |

## ⚡ Performance

- Lazy loading for images
- Intersection Observer for efficient rendering
- CSS-based animations (GPU accelerated)
- Optimized for 4K images

## 🧙‍♂️ Theme Summary

A fully functional Harry Potter-inspired magical image gallery, blending modern full-stack development with immersive Wizarding World visuals, animated rain ambience, and high-resolution fantasy imagery.

---

*"It does not do to dwell on dreams and forget to live."* — Albus Dumbledore

