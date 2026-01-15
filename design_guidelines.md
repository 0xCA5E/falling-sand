# Powder Pocket — Design Guidelines

## 1. Brand Identity

**Purpose**: A tactile physics sandbox where players create emergent particle interactions. The simulation is the hero—the UI should frame it, not compete with it.

**Aesthetic Direction**: **Clean Laboratory** – Minimal, scientific precision with playful touches. Think premium science toy: restrained interface, satisfying haptics, and sharp contrast. The canvas is sacred space; controls are surgical tools.

**Memorable Element**: The simulation canvas fills the entire screen with UI elements floating as minimal, semi-transparent overlays. Materials have distinct, saturated colors that pop against dark or neutral backgrounds.

## 2. Navigation Architecture

**Root Navigation**: Single-screen app (no tabs/drawer).

**Screen Structure**:
- **GameScreen** (main) – Full-screen canvas with floating UI overlays
- **Settings Modal** (future) – Accessed via gear icon in top bar

## 3. Screen-by-Screen Specifications

### GameScreen (Main)
**Purpose**: The entire gameplay experience—draw materials, watch physics, experiment.

**Layout**:
- **Header**: Transparent, floating overlay at top
  - Left: FPS counter (small, mono font, toggleable via long-press)
  - Right: Pause/Play icon button (outline style)
  - Height: 52px, no background blur
  - Safe area: top inset + 8px padding
  
- **Main Content**: Full-screen WebView (simulation canvas)
  - No scroll, fills entire viewport
  - Background: #000000 (simulation renders on top)
  - Safe area: None (canvas bleeds to edges)
  
- **Bottom Toolbar**: Floating overlay, horizontally centered
  - Material selector: 3-4 circular material buttons (MVP: Wall, Sand, Water)
  - Brush size selector: 4 size options (1px, 2px, 4px, 8px) as small circular buttons
  - Clear button: Icon-only, destructive red accent
  - Container: Pill-shaped, semi-transparent dark background with subtle shadow
  - Height: 72px, width: auto (fits content + padding)
  - Safe area: bottom inset + 16px

**Visual Feedback**:
- Selected material: bold border + scale 1.1x
- Pressed state: scale 0.95x + opacity 0.7
- Haptic tap on all button interactions

**Empty State**: Not applicable (simulation always active)

---

## 4. Color Palette

**Background**:
- Canvas: `#000000` (pure black, emphasizes particles)
- Toolbar overlay: `rgba(20, 20, 25, 0.88)` (dark translucent)

**UI Elements**:
- Primary (Pause/Play icon): `#FFFFFF`
- Secondary (FPS text): `rgba(255, 255, 255, 0.6)`
- Destructive (Clear button): `#FF3B30`

**Material Colors** (in-simulation):
- Wall: `#8E8E93` (neutral gray, matte)
- Sand: `#FFD60A` (vibrant yellow, warm)
- Water: `#0A84FF` (electric blue, fluid)

**Selection State**:
- Selected border: `#FFFFFF`, 2px width

---

## 5. Typography

**Font**: SF Pro (iOS system default) – surgical precision, excellent legibility at small sizes.

**Type Scale**:
- FPS counter: 11px, Regular, monospace variant (`SF Mono`)
- Button labels (if added): 13px, Semibold

---

## 6. Visual Design

**Icons**: Use Feather icons from `@expo/vector-icons`:
- Pause: `pause-circle`
- Play: `play-circle`
- Clear: `trash-2`
- Brush sizes: `circle` (scaled)

**Shadows** (toolbar only):
- shadowOffset: `{width: 0, height: 4}`
- shadowOpacity: `0.15`
- shadowRadius: `8`
- elevation (Android): `4`

**Material Buttons**:
- Shape: Circle (48px diameter)
- Fill: Solid material color
- Border: 3px transparent (becomes white when selected)
- Icon: None (color conveys material)

**Brush Size Buttons**:
- Shape: Circle (32px diameter for container)
- Inner indicator: Filled circle sized to brush value (4px, 8px, 12px, 16px)
- Border: 2px white when selected

---

## 7. Assets to Generate

**App Identity**:
1. **icon.png** – App icon showing colorful particle explosion on black, abstract geometric sand pile, vibrant yellow/blue gradient
   - **Where Used**: Device home screen

2. **splash-icon.png** – Simplified version of app icon, centered on black
   - **Where Used**: Launch screen

**In-App Illustrations**:
3. **tutorial-swipe.png** – Minimalist line drawing of finger swiping gesture
   - **Where Used**: First-time overlay tutorial (future)

4. **empty-canvas-hint.png** – Subtle ghost outline of a simple shape (house, mountain) made from particles
   - **Where Used**: Watermark on empty canvas (optional, very low opacity)

**Material Textures** (optional enhancement):
5. **sand-grain.png** – 8×8px subtle noise texture overlay
   - **Where Used**: Applied to sand particles for tactile feel

All illustrations: Geometric, minimal, single-color line art. No gradients except app icon.