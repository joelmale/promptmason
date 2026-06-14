import { Fragment } from "./db";

export interface CommunityTemplate {
  id: string;
  title: string;
  description: string;
  author: string;
  downloads: number;
  tags: string[];
  fragments: Omit<Fragment, "id" | "created_at">[];
}

export const communityTemplates: CommunityTemplate[] = [
  {
    id: "comm-temp-1",
    title: "Brutalist Bento Creative Portfolio",
    description: "An Awwwards-style creative developer portfolio layout utilizing Bento Grid asymmetry and high-contrast Neobrutalist design.",
    author: "mason_dev",
    downloads: 1420,
    tags: ["bento", "portfolio", "neobrutalism", "react"],
    fragments: [
      {
        title: "Awwwards Creative Director Persona",
        category: "System",
        content: "Act as a world-class Frontend Developer and Awwwards-winning Art Director. Adopt a hyper-creative, premium tone and build interfaces that are visually striking, functional, and layout-perfect.",
        tags: ["persona", "creative", "system"]
      },
      {
        title: "React + Tailwind + Framer Motion Stack",
        category: "System",
        content: "Tech Stack: React, Vite, Tailwind CSS v4, TypeScript, and Framer Motion for premium web layout animations.",
        tags: ["react", "tailwind", "stack"]
      },
      {
        title: "Bento Grid Asymmetry",
        category: "Typography",
        content: "Bento Grid Asymmetry: A modular, card-based layout featuring columns and rows with varying span ratios to build organic visual hierarchy.",
        tags: ["layout", "bento", "grid", "responsive"]
      },
      {
        title: "Neobrutalism UI Styling",
        category: "Materiality",
        content: "Neobrutalism: Heavy black border outlines, flat high-contrast primary colors (acid green/yellow), and hard offset solid shadows.",
        tags: ["style", "neobrutalism", "borders", "retro"]
      },
      {
        title: "Strict TypeScript - Zero Any",
        category: "System",
        content: "Constraint: Use strict TypeScript. Define a specific interface for your props and data structures. Under no circumstances should you use 'any' types.",
        tags: ["typescript", "strict", "enforce"]
      }
    ]
  },
  {
    id: "comm-temp-2",
    title: "Neon Cyberpunk WebGL Landing Page",
    description: "A full-screen Three.js environment featuring audio-reactive particle fields and glowing cyberpunk neon glassmorphism.",
    author: "shader_wizard",
    downloads: 980,
    tags: ["webgl", "particles", "cyberpunk", "threejs"],
    fragments: [
      {
        title: "Creative WebGL Developer Persona",
        category: "System",
        content: "Act as an expert Creative Developer specializing in React Three Fiber (R3F), WebGL shaders, and high-performance immersive math graphics.",
        tags: ["persona", "webgl", "system"]
      },
      {
        title: "React Three Fiber Stack",
        category: "System",
        content: "Tech Stack: React, Vite, React Three Fiber (@react-three/fiber), Three.js, @react-three/drei, and post-processing tools.",
        tags: ["threejs", "r3f", "webgl"]
      },
      {
        title: "Interactive Particle Systems",
        category: "WebGL",
        content: "Interactive Particle Systems: Creating particle clouds in WebGL/Three.js that move in wave patterns and disperse dynamically from the cursor coordinate.",
        tags: ["webgl", "particles", "mouse", "threejs"]
      },
      {
        title: "Dark Mode with Neon Glows",
        category: "Materiality",
        content: "Dark Mode with Neon Glows: Cyberpunk accents featuring glowing cyan, magenta, or lime border highlights against deep gray backdrops.",
        tags: ["style", "cyberpunk", "neon", "glow"]
      },
      {
        title: "Glassmorphism panels",
        category: "Materiality",
        content: "Glassmorphism: UI styling featuring CSS backdrop-filter: blur(), highly translucent white fills, thin borders, and soft drop shadows.",
        tags: ["css", "glass", "blur", "backdrop"]
      }
    ]
  },
  {
    id: "comm-temp-3",
    title: "Minimal Editorial News Ticker",
    description: "High-contrast editorial grid featuring kinetic typography and a vintage film noise grain overlay.",
    author: "swiss_designer",
    downloads: 742,
    tags: ["editorial", "typography", "grain", "swiss"],
    fragments: [
      {
        title: "Swiss Minimalist Persona",
        category: "System",
        content: "Act as a Lead UI Engineer adhering to Swiss Design principles. Focus on mathematical grids, absolute visual order, and stark typographical hierarchy.",
        tags: ["persona", "swiss", "system"]
      },
      {
        title: "Swiss Grid Systems",
        category: "Typography",
        content: "Swiss Grid Systems: Structured, highly ordered mathematical alignment grids using clean sans-serif type, stark borders, and massive empty spacing.",
        tags: ["layout", "swiss", "grid", "alignment"]
      },
      {
        title: "Endless Marquee Tickers",
        category: "Paradigms",
        content: "Endless Marquee Tickers: Infinitely looping bands of horizontal text banners.",
        tags: ["ui", "marquee", "loop", "ticker"]
      },
      {
        title: "Grain/Noise Overlays",
        category: "Materiality",
        content: "Grain/Noise Overlays: Texturing solid colors with a subtle SVG noise filter to add a vintage film quality.",
        tags: ["svg", "grain", "noise", "texture"]
      }
    ]
  }
];
