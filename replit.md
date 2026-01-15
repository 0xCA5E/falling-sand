# Powder Pocket - Replit.md

## Overview

Powder Pocket is a mobile falling-sand physics sandbox game where players draw materials (sand, water, wall) and watch them interact through particle physics simulation. The app uses a hybrid architecture with a React Native (Expo) shell wrapping a WebView-based canvas simulation for optimal performance and cross-platform compatibility.

The core gameplay loop is simple: select a material, draw on the canvas, and watch emergent physics interactions unfold in real-time. The UI follows a "Clean Laboratory" aesthetic—minimal, scientific precision with the simulation canvas as the hero element.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture (React Native/Expo)

**Problem**: Need a cross-platform mobile app that runs on iOS and Android with native-feeling interactions.

**Solution**: Expo SDK 54 with React Native, using a single-screen architecture where the game canvas fills the entire screen with floating UI overlays.

**Key Components**:
- `GameScreen`: Main screen containing WebView simulation and floating controls
- `TopBar`: Transparent overlay with FPS counter and pause/play toggle
- `Toolbar`: Bottom floating pill-shaped container with material selector, brush sizes, and clear button
- Navigation uses React Navigation's native stack with minimal configuration (single Game screen)

**Design Decisions**:
- WebView embeds the physics simulation for canvas performance
- All UI elements are semi-transparent overlays that don't obstruct the simulation
- Dark theme enforced (`userInterfaceStyle: "dark"`) to match the black canvas background
- Haptic feedback on all button interactions via `expo-haptics`

### Backend Architecture (Express)

**Problem**: Need to serve the simulation HTML and potentially handle future API needs.

**Solution**: Lightweight Express server that serves static HTML templates and provides API structure.

**Key Routes**:
- `GET /sim`: Serves the falling sand simulation HTML (loaded by WebView)

**Storage**: Currently uses in-memory storage (`MemStorage` class) with a Drizzle schema prepared for PostgreSQL migration.

### Physics Simulation (WebView Canvas)

**Problem**: Canvas-based particle simulation needs high performance on mobile devices.

**Solution**: Self-contained HTML/JavaScript simulation served from the Express backend, loaded in a WebView.

**How it Works**:
- Canvas renders at pixelated resolution for retro sand-game aesthetic
- React Native communicates with simulation via `postMessage` API
- Messages include: material selection, brush size, pause/play, clear commands
- Simulation reports FPS back to the app for optional display

**Material Types (MVP)**:
- Wall: Static, immovable particles
- Sand: Falls and piles with gravity
- Water: Flows and fills spaces

### Communication Bridge

**Problem**: React Native UI needs to control WebView simulation state.

**Solution**: Two-way message passing:
- Native → WebView: `postMessage(JSON.stringify({type, ...data}))`
- WebView → Native: `onMessage` handler receives FPS updates and other events

## External Dependencies

### Core Framework
- **Expo SDK 54**: App framework with managed workflow
- **React Native 0.81.5**: Underlying mobile framework
- **React 19.1.0**: UI library

### Navigation & UI
- **React Navigation**: Native stack and bottom tab navigators
- **expo-haptics**: Touch feedback
- **expo-blur**: Blur effects for iOS tab bar
- **react-native-reanimated**: Smooth animations
- **react-native-gesture-handler**: Touch handling
- **react-native-webview**: Hosts the simulation canvas

### Data & State
- **TanStack React Query**: Server state management (prepared for API calls)
- **Drizzle ORM**: Database schema and queries (PostgreSQL-ready)
- **Zod**: Schema validation via drizzle-zod

### Backend
- **Express**: HTTP server
- **PostgreSQL (pg)**: Database driver (not yet provisioned)

### Development
- **TypeScript**: Type safety throughout
- **Babel with module-resolver**: Path aliases (`@/` → `./client`, `@shared/` → `./shared`)
- **ESLint + Prettier**: Code formatting

### Environment Variables Required
- `DATABASE_URL`: PostgreSQL connection string (for Drizzle)
- `EXPO_PUBLIC_DOMAIN`: API server domain for WebView communication
- `REPLIT_DEV_DOMAIN`: Used in development for Expo packager

## Recent Changes (January 2026)

### MVP Implementation Complete
- **GameScreen**: Full-screen simulation with WebView (native) or iframe (web) embedding
- **TopBar**: Floating overlay with FPS counter toggle and pause/play button
- **Toolbar**: Pill-shaped floating toolbar with material selection (Wall, Sand, Water), 4 brush sizes, and clear button
  - **Collapsible**: Auto-hides when drawing on canvas, expands when drawing stops
  - **Pinnable**: Lock button keeps toolbar visible while drawing
  - **Extensible**: Modular ToolSection components for easy feature additions
- **Physics Simulation**: Canvas-based falling sand with sand piling and water flowing behaviors
- **Platform Support**: Works on both web (iframe) and native (WebView) platforms
- **Haptic Feedback**: Touch feedback on all button interactions (native only)
- **Animations**: Smooth spring animations on button presses and selection states

### Files Modified
- `client/screens/GameScreen.tsx` - Main game screen with platform-specific simulation rendering
- `client/components/TopBar.tsx` - Top bar with FPS and pause/play controls
- `client/components/Toolbar.tsx` - Bottom toolbar with material and brush controls
- `client/navigation/RootStackNavigator.tsx` - Simplified to single-screen navigation
- `client/constants/theme.ts` - Added GameColors for simulation UI
- `server/routes.ts` - Added /sim endpoint for simulation HTML
- `server/templates/simulation.html` - Complete falling sand physics simulation
- `app.json` - Updated app name, icons, and dark theme configuration