import Database from "@tauri-apps/plugin-sql";

export interface Fragment {
  id: string;
  title: string;
  category: string;
  content: string;
  tags: string[];
  image_url?: string;
  created_at?: string;
}

interface DbFragment {
  id: string;
  title: string;
  category: string;
  content: string;
  tags: string;
  image_url?: string;
  created_at: string;
}

interface CountResult {
  count: number;
}

let dbInstance: Database | null = null;

async function getDb(): Promise<Database> {
  if (!dbInstance) {
    dbInstance = await Database.load("sqlite:promptmason.db");
  }
  return dbInstance;
}

/**
 * Initializes the SQLite table if it does not exist, and seeds
 * initial template fragments if the table is empty or outdated.
 */
export async function initDatabase(): Promise<void> {
  const db = await getDb();

  // Create table
  await db.execute(`
    CREATE TABLE IF NOT EXISTS fragments (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      content TEXT NOT NULL,
      tags TEXT NOT NULL,
      image_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Migrate table: Add image_url column if it doesn't exist on older databases
  try {
    await db.execute("ALTER TABLE fragments ADD COLUMN image_url TEXT");
  } catch (e) {
    // Column already exists, ignore
  }

  // Seed data check
  const countRows = await db.select<CountResult[]>(
    "SELECT COUNT(*) as count FROM fragments"
  );
  const count = countRows[0]?.count ?? 0;

  // Re-seed if database is missing the new architecture/zero-js seeds
  if (count < 88) {
    const seeds: Omit<Fragment, "created_at">[] = [
      // ==========================================
      // 1. TYPOGRAPHY & LAYOUT
      // ==========================================
      {
        id: "skill-1",
        title: "Kinetic Typography",
        category: "Typography",
        content: "Kinetic Typography: Text that reacts dynamically to scroll events, mouse cursor movements, or duration-based ticks (e.g. letters expanding, scaling, or twisting in 2D space).",
        tags: ["typography", "motion", "scroll", "hover"]
      },
      {
        id: "skill-2",
        title: "Bento Grid Asymmetry",
        category: "Typography",
        content: "Bento Grid Asymmetry: A modular, card-based layout featuring columns and rows with varying span ratios to build organic visual hierarchy.",
        tags: ["layout", "bento", "grid", "responsive"]
      },
      {
        id: "skill-3",
        title: "Editorial Brutalism",
        category: "Typography",
        content: "Editorial Brutalism: High-contrast typography layouts mimicking classic physical print, featuring giant serif fonts, dense grids, and flat layout elements.",
        tags: ["style", "brutalism", "typography", "magazine"]
      },
      {
        id: "skill-4",
        title: "Swiss Grid Systems",
        category: "Typography",
        content: "Swiss Grid Systems: Structured, highly ordered mathematical alignment grids using clean sans-serif type, stark borders, and massive empty spacing.",
        tags: ["layout", "swiss", "grid", "alignment"]
      },
      {
        id: "skill-5",
        title: "Fluid Typography Scaling",
        category: "Typography",
        content: "Fluid Typography Scaling: Viewport-relative dynamic sizing powered by CSS clamp() (e.g. clamp(1.25rem, 5vw, 4rem)) allowing layout text to scale continuously without break-points.",
        tags: ["typography", "fluid", "clamp", "css"]
      },
      {
        id: "skill-6",
        title: "Overlapping Macro-Typography",
        category: "Typography",
        content: "Overlapping Macro-Typography: Ultra-large letterforms scaling to fill the backdrop, acting as textural elements placed behind interactive cards.",
        tags: ["typography", "backdrop", "macro", "overlap"]
      },
      {
        id: "skill-7",
        title: "Variable Font Animations",
        category: "Typography",
        content: "Variable Font Animations: Smoothly transitioning font parameters (like font-weight from 100 to 900, or font-stretch) using CSS transition or mouse events.",
        tags: ["typography", "variable", "animation", "font"]
      },
      {
        id: "skill-8",
        title: "Broken Grid Layouts",
        category: "Typography",
        content: "Broken Grid Layouts: Offsetting block elements from standard container alignments to deliberately cross borders and layer over neighbouring parts.",
        tags: ["layout", "broken", "grid", "asymmetry"]
      },
      {
        id: "skill-9",
        title: "Horizontal Scrolling Sections",
        category: "Typography",
        content: "Horizontal Scrolling Sections: Translating the user's vertical wheel scrolling actions into side-to-side viewport translation to slide horizontal pages.",
        tags: ["scroll", "horizontal", "animation", "layout"]
      },
      {
        id: "skill-10",
        title: "Sticky Section Stacking",
        category: "Typography",
        content: "Sticky Section Stacking: Designing consecutive sections that pin and layer on top of each other like a deck of playing cards during scroll progression.",
        tags: ["scroll", "sticky", "stacking", "cards"]
      },
      {
        id: "skill-11",
        title: "Typographic Masking",
        category: "Typography",
        content: "Typographic Masking: Clipping background videos or colorful moving mesh gradients inside large header text bounds using background-clip: text.",
        tags: ["typography", "masking", "gradient", "video"]
      },
      {
        id: "skill-12",
        title: "Monospace Data UI",
        category: "Typography",
        content: "Monospace Data UI: Dashboard layouts with dense grids, border frameworks, and clean monospace fonts that evoke terminal screens and data grids.",
        tags: ["typography", "mono", "dashboard", "developer"]
      },
      {
        id: "skill-13",
        title: "Minimalist Paper Aesthetic",
        category: "Typography",
        content: "Minimalist Paper Aesthetic: Flat monochromatic designs using high contrast, solid borders, sharp corners, and completely omitting gradients or shadows.",
        tags: ["style", "minimalist", "paper", "contrast"]
      },
      {
        id: "skill-14",
        title: "Ultra-Maximalism",
        category: "Typography",
        content: "Ultra-Maximalism: Bold designs using overlapping text blocks, marquee animations, acid colors, and chaotic font configurations.",
        tags: ["style", "maximalism", "marquee", "color"]
      },
      {
        id: "skill-15",
        title: "Off-Canvas Navigation",
        category: "Typography",
        content: "Off-Canvas Navigation: Overlay menus that cover the screen, showing site links with staggered animations on open.",
        tags: ["layout", "menu", "navigation", "overlay"]
      },

      // ==========================================
      // 2. 3D & SPATIAL (WebGL / Three.js)
      // ==========================================
      {
        id: "skill-16",
        title: "WebGL Liquid Shaders",
        category: "WebGL",
        content: "WebGL Liquid Shaders: Mouse-reactive GLSL fragment shader distortions that mimic water ripples, displacement, or liquid warping on hover.",
        tags: ["webgl", "shader", "displacement", "fluid"]
      },
      {
        id: "skill-17",
        title: "Interactive Particle Systems",
        category: "WebGL",
        content: "Interactive Particle Systems: Creating particle clouds in WebGL/Three.js that move in wave patterns and disperse dynamically from the cursor coordinate.",
        tags: ["webgl", "particles", "mouse", "threejs"]
      },
      {
        id: "skill-18",
        title: "3D Product Configurators",
        category: "WebGL",
        content: "3D Product Configurators: Interactive Three.js/R3F scenes that allow users to inspect, spin, and customize options (colors, components) of loaded GLTF models.",
        tags: ["webgl", "threejs", "model", "configurator"]
      },
      {
        id: "skill-19",
        title: "Distortion Hover Effects",
        category: "WebGL",
        content: "Distortion Hover Effects: Bulging, pixelating, or waving image effects triggered by mouse coordinates on hover overlays.",
        tags: ["webgl", "hover", "image", "distortion"]
      },
      {
        id: "skill-20",
        title: "GLTF Model Scroll Integration",
        category: "WebGL",
        content: "GLTF Model Scroll Integration: Animating a 3D model's translation, rotation, and camera parameters directly tied to page scroll coordinates.",
        tags: ["webgl", "scroll", "threejs", "gltf"]
      },
      {
        id: "skill-21",
        title: "Raymarching Environments",
        category: "WebGL",
        content: "Raymarching Environments: Real-time rendering of infinite, mathematically defined 3D landscapes inside a single fragment shader.",
        tags: ["webgl", "shader", "raymarching", "math"]
      },
      {
        id: "skill-22",
        title: "Infinite 3D Tunnels",
        category: "WebGL",
        content: "Infinite 3D Tunnels: Designing tunnel scenes in WebGL where the camera flies continuously forward through rings, lines, or stars.",
        tags: ["webgl", "camera", "tunnel", "procedural"]
      },
      {
        id: "skill-23",
        title: "Custom Cursor Torches",
        category: "WebGL",
        content: "Custom Cursor Torches: Implementing a cursor mask in canvas that acts as a torch spotlight, revealing a detailed textured layer beneath a dark overlay.",
        tags: ["webgl", "canvas", "mask", "spotlight"]
      },
      {
        id: "skill-24",
        title: "Kinetic 3D Typography",
        category: "WebGL",
        content: "Kinetic 3D Typography: Generating extruded 3D text in a WebGL canvas that reacts to lights, tilts on hover, or splits into particles.",
        tags: ["webgl", "typography", "3d", "text"]
      },
      {
        id: "skill-25",
        title: "Volumetric Lighting",
        category: "WebGL",
        content: "Volumetric Lighting: Shading techniques in 3D WebGL scenes that simulate realistic light columns, dust, and god rays.",
        tags: ["webgl", "lighting", "shader", "depth"]
      },
      {
        id: "skill-26",
        title: "Ripple/Displacement Maps",
        category: "WebGL",
        content: "Ripple/Displacement Maps: Generating expanding concentric circular waves on images when clicked, using 2D displacement maps.",
        tags: ["webgl", "ripple", "displacement", "mouse"]
      },
      {
        id: "skill-27",
        title: "Softbody Physics Interactions",
        category: "WebGL",
        content: "Softbody Physics Interactions: Applying elastic physics configurations to meshes so they squish, deform, and wobble when dragged.",
        tags: ["webgl", "physics", "elastic", "interact"]
      },
      {
        id: "skill-28",
        title: "Cloth Simulations",
        category: "WebGL",
        content: "Cloth Simulations: Render flags, canvas sails, or ribbons that wave realistically based on wind speed vectors and grid anchors.",
        tags: ["webgl", "cloth", "physics", "simulation"]
      },
      {
        id: "skill-29",
        title: "Audio-Reactive Visuals",
        category: "WebGL",
        content: "Audio-Reactive Visuals: Connecting Web Audio API analyzer frequency nodes to deform Three.js mesh scales or particle waves in real-time.",
        tags: ["webgl", "audio", "react", "spectrogram"]
      },
      {
        id: "skill-30",
        title: "3D Carousel Galleries",
        category: "WebGL",
        content: "3D Carousel Galleries: Positioning image nodes on a cylindrical carousel in 3D WebGL space, rotating them on drag swipe.",
        tags: ["webgl", "gallery", "carousel", "threejs"]
      },

      // ==========================================
      // 3. MOTION & INTERACTION
      // ==========================================
      {
        id: "skill-31",
        title: "Scrollytelling Narratives",
        category: "Motion",
        content: "Scrollytelling Narratives: Syncing layout transformations, camera pans, and text reveals to the viewport scroll coordinate using tools like GSAP ScrollTrigger.",
        tags: ["gsap", "scroll", "narrative", "storytelling"]
      },
      {
        id: "skill-32",
        title: "Magnetic UI Elements",
        category: "Motion",
        content: "Magnetic UI Elements: UI elements (like round action icons) that slide toward the cursor's coordinates within a specific proximity threshold.",
        tags: ["framer-motion", "magnetic", "button", "mouse"]
      },
      {
        id: "skill-33",
        title: "Seamless Page Transitions",
        category: "Motion",
        content: "Seamless Page Transitions: View changes using page entry/exit animations (using Barba.js or Framer Motion) with no white flashes.",
        tags: ["motion", "transition", "spa", "routes"]
      },
      {
        id: "skill-34",
        title: "SVG Line Drawing",
        category: "Motion",
        content: "SVG Line Drawing: Animating vector path borders (using stroke-dashoffset) to make lines draw themselves as they enter the screen.",
        tags: ["svg", "draw", "stroke", "gsap"]
      },
      {
        id: "skill-35",
        title: "Staggered Text Reveals",
        category: "Motion",
        content: "Staggered Text Reveals: Splitting heading text into individual lines wrapped in overflow-hidden divs, sliding them up sequentially.",
        tags: ["gsap", "stagger", "text", "reveal"]
      },
      {
        id: "skill-36",
        title: "Smooth Inertia Scrolling",
        category: "Motion",
        content: "Smooth Inertia Scrolling: Adding velocity-based scroll dampening (e.g. Lenis scroll) to make viewport scrolling feel soft and cinematic.",
        tags: ["scroll", "inertia", "lenis", "smooth"]
      },
      {
        id: "skill-37",
        title: "Custom Hardware-Accelerated Cursors",
        category: "Motion",
        content: "Custom Hardware-Accelerated Cursors: Hiding the system cursor and replacing it with a custom element that morphs and expands on interactive hover.",
        tags: ["mouse", "cursor", "hardware", "hover"]
      },
      {
        id: "skill-38",
        title: "Drag-to-Explore Interfaces",
        category: "Motion",
        content: "Drag-to-Explore Interfaces: Creating infinite board grids that users can click, drag, and throw to navigate collections of content.",
        tags: ["drag", "canvas", "explore", "pan"]
      },
      {
        id: "skill-39",
        title: "Parallax Depth Layering",
        category: "Motion",
        content: "Parallax Depth Layering: Translating multiple backdrop, middle, and foreground layers at varying speeds during scrolling to create 3D depth.",
        tags: ["scroll", "parallax", "depth", "layers"]
      },
      {
        id: "skill-40",
        title: "Hover-triggered Video Previews",
        category: "Motion",
        content: "Hover-triggered Video Previews: Automatically fading in and looping silent project preview clips when the cursor enters visual cards.",
        tags: ["video", "hover", "preview", "media"]
      },
      {
        id: "skill-41",
        title: "Morphing SVG Shapes",
        category: "Motion",
        content: "Morphing SVG Shapes: Liquid transitions morphing one vector path outline (like a clean square) into another (like an organic blob shape).",
        tags: ["svg", "morph", "blob", "animation"]
      },
      {
        id: "skill-42",
        title: "Skeleton-to-Content Springs",
        category: "Motion",
        content: "Skeleton-to-Content Springs: Smooth spring transitions that bounce and expand elements as skeleton placeholders load into real content.",
        tags: ["react", "spring", "skeleton", "loading"]
      },
      {
        id: "skill-43",
        title: "Lottie Micro-interactions",
        category: "Motion",
        content: "Lottie Micro-interactions: Integrating lightweight Lottie JSON animations triggered by hover, click, or progress benchmarks.",
        tags: ["lottie", "micro", "icon", "interact"]
      },
      {
        id: "skill-44",
        title: "Dynamic Color Theme Switching",
        category: "Motion",
        content: "Dynamic Color Theme Switching: Gradual shifting of page colors as specific sections enter the viewport, matching theme colors.",
        tags: ["gsap", "color", "theme", "bg"]
      },
      {
        id: "skill-45",
        title: "Scroll-linked Progress Rings",
        category: "Motion",
        content: "Scroll-linked Progress Rings: Sticky radial path loaders that fill up to represent current scroll progress relative to page length.",
        tags: ["scroll", "progress", "radial", "svg"]
      },

      // ==========================================
      // 4. MATERIALITY & DEPTH
      // ==========================================
      {
        id: "skill-46",
        title: "Glassmorphism",
        category: "Materiality",
        content: "Glassmorphism: UI styling featuring CSS backdrop-filter: blur(), highly translucent white fills, thin borders, and soft drop shadows.",
        tags: ["css", "glass", "blur", "backdrop"]
      },
      {
        id: "skill-47",
        title: "Neumorphism",
        category: "Materiality",
        content: "Neumorphism: Tactile UI paneling blending with background colors using dual light/dark offset shadows to look extruded or inset.",
        tags: ["css", "shadow", "tactile", "neumorphic"]
      },
      {
        id: "skill-48",
        title: "Claymorphism",
        category: "Materiality",
        content: "Claymorphism: Fluffy, inflated UI blocks styled with dual inset shadows, outer glows, and colorful gradients.",
        tags: ["css", "clay", "3d", "shadow"]
      },
      {
        id: "skill-49",
        title: "Neobrutalism",
        category: "Materiality",
        content: "Neobrutalism: Heavy black border outlines, flat high-contrast primary colors (acid green/yellow), and hard offset solid shadows.",
        tags: ["style", "neobrutalism", "borders", "retro"]
      },
      {
        id: "skill-50",
        title: "Holographic Gradients",
        category: "Materiality",
        content: "Holographic/Iridescent Gradients: Shimmering multi-stop pastels reflecting light dynamically across elements.",
        tags: ["gradient", "holographic", "color", "css"]
      },
      {
        id: "skill-51",
        title: "Mesh Gradients",
        category: "Materiality",
        content: "Mesh Gradients: Fluid color spots generated by overlapping blurred radial gradients shifting position over time.",
        tags: ["gradient", "mesh", "blur", "animation"]
      },
      {
        id: "skill-52",
        title: "Grain/Noise Overlays",
        category: "Materiality",
        content: "Grain/Noise Overlays: Texturing solid colors with a subtle SVG noise filter to add a vintage film quality.",
        tags: ["svg", "grain", "noise", "texture"]
      },
      {
        id: "skill-53",
        title: "Skeuomorphic Touches",
        category: "Materiality",
        content: "Skeuomorphic Touches: Adding realistic metallic reflections, paper textures, or leather fibers to buttons and container panels.",
        tags: ["style", "skeuomorphic", "texture", "realistic"]
      },
      {
        id: "skill-54",
        title: "Dark Mode with Neon Glows",
        category: "Materiality",
        content: "Dark Mode with Neon Glows: Cyberpunk accents featuring glowing cyan, magenta, or lime border highlights against deep gray backdrops.",
        tags: ["style", "cyberpunk", "neon", "glow"]
      },
      {
        id: "skill-55",
        title: "Metallic Surface Reflections",
        category: "Materiality",
        content: "Metallic Surface Reflections: Linear chrome, gold, or silver reflection gradients mapped to surfaces.",
        tags: ["gradient", "metal", "chrome", "gold"]
      },
      {
        id: "skill-56",
        title: "Chromatic Aberration Effects",
        category: "Materiality",
        content: "Chromatic Aberration Effects: RGB color channel splits applied to text or image edges.",
        tags: ["css", "filters", "rgb", "splitting"]
      },
      {
        id: "skill-57",
        title: "Prism/Refraction Physics",
        category: "Materiality",
        content: "Prism/Refraction Physics: Bending and scaling background pixels under glass layers.",
        tags: ["webgl", "refraction", "glass", "lens"]
      },
      {
        id: "skill-58",
        title: "Matte/Soft-Touch Aesthetics",
        category: "Materiality",
        content: "Matte/Soft-Touch Aesthetics: Understated, low-contrast palettes (warm greys, off-whites) that omit harsh white highlights.",
        tags: ["style", "matte", "minimal", "flat"]
      },
      {
        id: "skill-59",
        title: "E-Ink / Monochrome Grid",
        category: "Materiality",
        content: "E-Ink / Monochrome Grid: High-contrast monochrome cards featuring dithered shadows and retro-grid textures.",
        tags: ["style", "monochrome", "dithered", "grid"]
      },
      {
        id: "skill-60",
        title: "Translucent Layering",
        category: "Materiality",
        content: "Translucent Layering: Stacking several low-opacity cards with overlapping positions and z-indexes to build visual hierarchy.",
        tags: ["css", "layer", "opacity", "depth"]
      },

      // ==========================================
      // 5. ADVANCED UI PARADIGMS
      // ==========================================
      {
        id: "skill-61",
        title: "Command Palette (CMD+K)",
        category: "Paradigms",
        content: "Command Palette (CMD+K): Keyboard-accessible modal interface for fast app-wide action dispatching and searches.",
        tags: ["ui", "shortcut", "menu", "command"]
      },
      {
        id: "skill-62",
        title: "Floating macOS-style Docks",
        category: "Paradigms",
        content: "Floating macOS-style Docks: Sticky docks magnifying icons proportionally as cursor approaches.",
        tags: ["ui", "dock", "apple", "magnify"]
      },
      {
        id: "skill-63",
        title: "Dynamic Island Notifications",
        category: "Paradigms",
        content: "Dynamic Island Notifications: Expanding pill layouts at the top of the viewport for notifications.",
        tags: ["ui", "island", "toast", "notification"]
      },
      {
        id: "skill-64",
        title: "Contextual Radial Menus",
        category: "Paradigms",
        content: "Contextual Radial Menus: A circular action ring displaying pie menu items at right-click coordinates.",
        tags: ["ui", "radial", "menu", "context"]
      },
      {
        id: "skill-65",
        title: "Conversational UI",
        category: "Paradigms",
        content: "Conversational UI: Natural language chat prompt input fields that coordinate application operations.",
        tags: ["ui", "chat", "nlp", "minimalist"]
      },
      {
        id: "skill-66",
        title: "Spatial Audio Interfaces",
        category: "Paradigms",
        content: "Spatial Audio Interfaces: Interactive sound elements panning stereo coordinates relative to mouse hover locations.",
        tags: ["audio", "stereo", "spatial", "pan"]
      },
      {
        id: "skill-67",
        title: "Gamified Onboarding",
        category: "Paradigms",
        content: "Gamified Onboarding: Interactive tutorials with milestone achievements, progress trackers, and animations.",
        tags: ["ui", "tutorial", "gamification", "onboarding"]
      },
      {
        id: "skill-68",
        title: "Immersive Full-Screen Takeovers",
        category: "Paradigms",
        content: "Immersive Full-Screen Takeovers: Expanding card items to morph into full-viewport page states.",
        tags: ["layout", "modal", "expand", "morph"]
      },
      {
        id: "skill-69",
        title: "Code-Snippet Terminals",
        category: "Paradigms",
        content: "Code-Snippet Terminals: Faux console code blocks equipped with line numbers, code tags, syntax highlighting, and copy options.",
        tags: ["ui", "code", "terminal", "prism"]
      },
      {
        id: "skill-70",
        title: "Data Visualization Dashboards",
        category: "Paradigms",
        content: "Data Visualization Dashboards: Fluid data dashboards displaying interactive graphs, charts, and metrics.",
        tags: ["ui", "dashboard", "charts", "graphs"]
      },
      {
        id: "skill-71",
        title: "Endless Marquee Tickers",
        category: "Paradigms",
        content: "Endless Marquee Tickers: Infinitely looping bands of horizontal text banners.",
        tags: ["ui", "marquee", "loop", "ticker"]
      },
      {
        id: "skill-72",
        title: "Generative AI Placeholders",
        category: "Paradigms",
        content: "Generative AI Placeholders: Shimmering placeholder animations that represent active background computation.",
        tags: ["ui", "ai", "placeholder", "loader"]
      },
      {
        id: "skill-73",
        title: "Context-Aware Tooltips",
        category: "Paradigms",
        content: "Context-Aware Tooltips: Popup tooltips that flip placement orientation to prevent overlapping container edges.",
        tags: ["ui", "tooltip", "context", "flip"]
      },
      {
        id: "skill-74",
        title: "Split-Screen Dual Scrolling",
        category: "Paradigms",
        content: "Split-Screen Dual Scrolling: A layout splitting columns where one column pins in place while the other scrolls.",
        tags: ["layout", "scrolling", "split", "pin"]
      },
      {
        id: "skill-75",
        title: "Minimalist Zen Mode Toggles",
        category: "Paradigms",
        content: "Minimalist Zen Mode Toggles: Hiding sidebar options and headers to focus on pure content.",
        tags: ["ui", "zen", "toggle", "minimalist"]
      },

      // ==========================================
      // 6. ARCHITECTURE, SYSTEMS & GENERATIVE
      // ==========================================
      {
        id: "skill-76",
        title: "Atomic Design Structure",
        category: "System",
        content: "Atomic Design Structure: Structure all components adhering strictly to Brad Frost's Atomic Design principles. Separate components into atoms, molecules, organisms, and templates.",
        tags: ["architecture", "atomic", "components", "react"]
      },
      {
        id: "skill-77",
        title: "Semantic Design Tokens",
        category: "System",
        content: "Semantic Design Tokens: Define a comprehensive design token system using native CSS variables mapped to Tailwind configuration (e.g., --color-surface-elevated) to support automatic theming.",
        tags: ["css", "tokens", "tailwind", "theming"]
      },
      {
        id: "skill-78",
        title: "CSS View Transitions API",
        category: "Motion",
        content: "CSS View Transitions API: Implement seamless, app-like morphing between visual states using the native CSS View Transitions API (::view-transition).",
        tags: ["css", "motion", "view-transitions", "spa"]
      },
      {
        id: "skill-79",
        title: "Native CSS Scroll-Driven Animations",
        category: "Motion",
        content: "Native CSS Scroll-Driven Animations: Create scrollytelling parallax and reveal effects utilizing exclusively the modern CSS animation-timeline: scroll() function.",
        tags: ["css", "scroll", "animation-timeline", "parallax"]
      },
      {
        id: "skill-80",
        title: "Algorithmic Flow Fields",
        category: "WebGL",
        content: "Algorithmic Flow Fields: Embed a responsive HTML5 Canvas background running a real-time generative flow field or cellular automata algorithm.",
        tags: ["canvas", "generative", "noise", "math"]
      },
      {
        id: "skill-81",
        title: "Data-Driven Brutalism",
        category: "Paradigms",
        content: "Data-Driven Brutalism: Design a brutalist layout where the physical dimensions, border thicknesses, and font weights are mathematically driven by data feeds.",
        tags: ["ui", "brutalism", "data", "generative"]
      },
      {
        id: "skill-82",
        title: "Strict WCAG AAA Compliance",
        category: "System",
        content: "Strict WCAG AAA Compliance: Strictly enforce WCAG AAA accessibility standards. Provide robust keyboard focus trapping and media prefers-reduced-motion queries.",
        tags: ["a11y", "wcag", "accessibility", "inclusive"]
      },

      // ==========================================
      // 7. PROMPT ARCHITECTURES / TEMPLATES
      // ==========================================
      {
        id: "template-1",
        title: "Awwwards Interactive Generator (React + Framer Motion)",
        category: "Templates",
        content: `Act as a world-class Frontend Developer and Awwwards-winning Art Director. 
Build a {{library|React|Vue|Solid}} component using {{styling|Tailwind CSS|Vanilla CSS|CSS Modules}} and {{animation|Framer Motion|GSAP|Vanilla CSS Transitions}} that implements:
1. Bento Grid Asymmetry 
2. Magnetic UI Elements
3. Neobrutalism aesthetics

Requirements:
- Use strict TypeScript. Define a specific interface for your props and data structures. Under no circumstances should you use 'any' types.
- The Bento Grid should have at least 5 distinct cards. Use Tailwind's \`grid-cols-4\` and \`col-span\` utilities to create an asymmetric layout.
- For the Neobrutalist aesthetic: use thick 3px black borders, hard offset black shadows (e.g., \`shadow-[4px_4px_0px_rgba(0,0,0,1)]\`), and high-contrast background colors (acid green, bright yellow, pure white).
- Implement a custom React hook \`useMagneticHover\` that utilizes Framer Motion's \`useMotionValue\` and \`useSpring\` to pull buttons slightly toward the user's cursor on hover.
- Wrap the cards in Framer Motion \`<motion.div>\` tags and stagger their entrance on mount.`,
        tags: ["framer-motion", "magnetic", "bento", "neobrutalism", "awwwards"]
      },
      {
        id: "template-2",
        title: "Spatial WebGL Generator (React Three Fiber)",
        category: "Templates",
        content: `Act as an expert Creative Developer specializing in React Three Fiber (R3F) and WebGL shaders.
Create a full-screen canvas background that implements:
1. Interactive Particle Systems
2. Raymarching-style environment depth
3. Dark Mode with Neon Glows

Requirements:
- Ensure the code uses strict TypeScript. Create specific generic types or interfaces for Three.js refs and instanced meshes. Do not use 'any'.
- Use \`@react-three/fiber\` and \`@react-three/drei\`.
- Create an \`InstancedMesh\` of {{particle_count|1,000|5,000|10,000}} tiny {{particle_shape|spheres|boxes|toruses}}.
- Use a custom vertex shader (via \`shaderMaterial\`) to animate the particles in a slow, continuous wave.
- Tie the \`useFrame\` hook to the mouse position so that the particle wave reacts and displaces when the cursor moves over it.
- Use \`EffectComposer\` from \`@react-three/postprocessing\` to add a strong \`Bloom\` effect, giving the particles a neon, cyberpunk glow against a pure \`#050505\` background.`,
        tags: ["webgl", "threejs", "particles", "shaders", "react-three-fiber"]
      },
      {
        id: "template-3",
        title: "Modern Editorial Setup (Next.js + GSAP + Tailwind)",
        category: "Templates",
        content: `Act as a Principal UI Engineer. Build a high-end editorial landing page section in Next.js using GSAP and Tailwind CSS.
Integrate the following design skills:
1. Kinetic Typography
2. Staggered Text Reveals
3. Grain/Noise Overlays

Requirements:
- Write robust TypeScript. Use explicit return types for your functional components and type all DOM refs properly (e.g., \`RefObject<HTMLDivElement>\`). No 'any' types allowed.
- Generate a full-screen hero section. The background should feature a subtle SVG noise/grain filter overlay created entirely in CSS/SVG.
- The typography must use a high-contrast {{font_style|serif|sans-serif|monospace}} font style.
- Use \`gsap.fromTo\` and \`ScrollTrigger\` (or just an intersection observer) to reveal an oversized headline. Break the headline into lines, set the parent to \`overflow-hidden\`, and animate the lines translating up from \`y: 100%\` to \`y: 0%\` with a custom ease (e.g., \`power4.out\`).
- Include a kinetic typography element—a circular "Scroll Down" badge—that infinitely rotates in the bottom right corner using GSAP.`,
        tags: ["gsap", "typography", "nextjs", "editorial", "scrollytelling"]
      },
      {
        id: "template-4",
        title: "The Enterprise SaaS 'Wow' Dashboard",
        category: "Templates",
        content: `Act as a Principal Frontend Architect. Build a premium Enterprise SaaS dashboard layout using React and Tailwind CSS.
1. Use a Bento Grid Asymmetry layout for the main metric widgets.
2. Style the widgets using Glassmorphism against a dark, dynamic background.
3. Implement Semantic Design Tokens in the Tailwind config to easily swap between a dark and a 'midnight' theme.
4. Include a fully keyboard-accessible Command Palette (CMD+K) for global navigation.
Constraint: Write production-ready, strictly typed TypeScript. Do not use 'any'.`,
        tags: ["saas", "dashboard", "bento", "glassmorphism", "tokens"]
      },
      {
        id: "template-5",
        title: "The Immersive E-Commerce Storefront",
        category: "Templates",
        content: `Act as an Awwwards-winning Creative Developer. Build an immersive product detail page for a high-end streetwear brand.
1. Integrate a 3D Product Configurator using React Three Fiber to display the apparel.
2. Use the native CSS View Transitions API to seamlessly morph the product image from the gallery grid into the 3D canvas state.
3. Apply Magnetic UI logic to the 'Add to Cart' and sizing buttons.
4. Theme the page using Ultra-Maximalism (acid colors, overlapping marquee text, chaotic font pairings).
Constraint: Include @media (prefers-reduced-motion) fallbacks for all magnetic and view transition animations.`,
        tags: ["ecommerce", "3d", "view-transitions", "maximalism"]
      },
      {
        id: "template-6",
        title: "The 'Zero-JS' Scrollytelling Landing Page",
        category: "Templates",
        content: `Act as a CSS Wizard. Build a high-performance, scrollytelling editorial landing page.
1. Design the layout using Editorial Brutalism (giant serif fonts, flat layout elements, massive borders).
2. Implement Typographic Masking so the giant hero text clips a looping background video.
3. Animate the sections entering and exiting the viewport using ONLY Native CSS Scroll-Driven Animations (animation-timeline), without any GSAP or JavaScript observers.
Constraint: The solution must rely purely on HTML and CSS for layout and animation logic.`,
        tags: ["css", "scrollytelling", "brutalism", "zero-js"]
      }
    ];

    for (const seed of seeds) {
      let imageUrl = `/thumbnails/${seed.category.toLowerCase()}.webp`;
      if (seed.id === "skill-76") {
        imageUrl = "/thumbnails/atomic_design.png";
      } else if (seed.id === "template-1") {
        imageUrl = "/thumbnails/awwwards_interactive_generator.png";
      } else if (seed.id === "template-2") {
        imageUrl = "/thumbnails/spatial_webgl_generator.png";
      } else if (seed.id === "template-3") {
        imageUrl = "/thumbnails/modern_editorial_setup.png";
      } else if (seed.id === "template-4") {
        imageUrl = "/thumbnails/enterprise_saas_wow_dashboard.png";
      } else if (seed.id === "template-5") {
        imageUrl = "/thumbnails/immersive_ecommerce_storefront.png";
      } else if (seed.id === "template-6") {
        imageUrl = "/thumbnails/zero_js_scrollytelling_landing_page.png";
      }

      await db.execute(
        "INSERT OR IGNORE INTO fragments (id, title, category, content, tags, image_url) VALUES ($1, $2, $3, $4, $5, $6)",
        [
          seed.id,
          seed.title,
          seed.category,
          seed.content,
          JSON.stringify(seed.tags),
          imageUrl
        ]
      );
    }

    // Enforce custom templates thumbnails
    const customThumbnails = [
      { id: "skill-76", url: "/thumbnails/atomic_design.png" },
      { id: "template-1", url: "/thumbnails/awwwards_interactive_generator.png" },
      { id: "template-2", url: "/thumbnails/spatial_webgl_generator.png" },
      { id: "template-3", url: "/thumbnails/modern_editorial_setup.png" },
      { id: "template-4", url: "/thumbnails/enterprise_saas_wow_dashboard.png" },
      { id: "template-5", url: "/thumbnails/immersive_ecommerce_storefront.png" },
      { id: "template-6", url: "/thumbnails/zero_js_scrollytelling_landing_page.png" }
    ];

    for (const item of customThumbnails) {
      await db.execute(
        "UPDATE fragments SET image_url = $1 WHERE id = $2",
        [item.url, item.id]
      );
    }

    // Update existing records with missing image_url values to point to default templates
    const categoriesToUpdate = [
      { cat: "Typography", url: "/thumbnails/typography.webp" },
      { cat: "WebGL", url: "/thumbnails/webgl.webp" },
      { cat: "Motion", url: "/thumbnails/motion.webp" },
      { cat: "Materiality", url: "/thumbnails/materiality.webp" },
      { cat: "Paradigms", url: "/thumbnails/paradigms.webp" },
      { cat: "System", url: "/thumbnails/system.webp" },
      { cat: "Templates", url: "/thumbnails/templates.webp" }
    ];
    for (const item of categoriesToUpdate) {
      await db.execute(
        "UPDATE fragments SET image_url = $1 WHERE category = $2 AND (image_url IS NULL OR image_url = '')",
        [item.url, item.cat]
      );
    }
  }
}

/**
 * Fetch all fragments from the database.
 */
export async function getFragments(): Promise<Fragment[]> {
  const db = await getDb();
  const rows = await db.select<DbFragment[]>(
    "SELECT id, title, category, content, tags, image_url, created_at FROM fragments ORDER BY created_at DESC"
  );

  return rows.map((row) => {
    let parsedTags: string[] = [];
    try {
      parsedTags = JSON.parse(row.tags);
      if (!Array.isArray(parsedTags)) {
        parsedTags = [];
      }
    } catch {
      // Fallback in case tags are comma-separated rather than JSON
      parsedTags = row.tags
        ? row.tags.split(",").map((t) => t.trim()).filter(Boolean)
        : [];
    }

    return {
      id: row.id,
      title: row.title,
      category: row.category,
      content: row.content,
      tags: parsedTags,
      image_url: row.image_url || undefined,
      created_at: row.created_at
    };
  });
}

/**
 * Add a new fragment to the database.
 */
export async function addFragment(
  fragment: Omit<Fragment, "id" | "created_at">
): Promise<Fragment> {
  const db = await getDb();
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  
  const knownCategories = ["typography", "webgl", "motion", "materiality", "paradigms", "system", "templates"];
  const catLower = fragment.category.toLowerCase();
  const catKey = knownCategories.includes(catLower) ? catLower : "templates";
  const imageUrl = fragment.image_url || `/thumbnails/${catKey}.webp`;

  await db.execute(
    "INSERT INTO fragments (id, title, category, content, tags, image_url, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7)",
    [
      id,
      fragment.title,
      fragment.category,
      fragment.content,
      JSON.stringify(fragment.tags),
      imageUrl,
      createdAt
    ]
  );

  return {
    ...fragment,
    id,
    image_url: imageUrl,
    created_at: createdAt
  };
}

/**
 * Delete a fragment by ID.
 */
export async function deleteFragment(id: string): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM fragments WHERE id = $1", [id]);
}

/**
 * Update an existing fragment in the database.
 */
export async function updateFragment(fragment: Fragment): Promise<void> {
  const db = await getDb();
  await db.execute(
    "UPDATE fragments SET title = $1, category = $2, content = $3, tags = $4, image_url = $5 WHERE id = $6",
    [
      fragment.title,
      fragment.category,
      fragment.content,
      JSON.stringify(fragment.tags),
      fragment.image_url || null,
      fragment.id
    ]
  );
}
