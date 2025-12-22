# Design Guidelines for Prontô - AI-Powered Service Marketplace

## Design Approach
**AI-Enhanced Service Platform**: Modern marketplace inspired by TaskRabbit's clarity with Intercom's conversational AI intelligence. KORA (the AI assistant) is a first-class citizen, guiding users through service discovery, matching, and communication.

**Core Principle**: Trust through intelligent assistance. Every interaction should feel supported by KORA's guidance while maintaining human connection between clients and service providers.

## Color Palette

### Official Colors
- **Laranja (Primary Action)**: #FF7A00 - CTAs, user chat bubbles, energy, urgency
- **Verde (Intelligence/Trust)**: #00A86B - KORA branding, AI responses, success states, active status
- **Neutrals**: 
  - White (#FFFFFF) - main backgrounds
  - Light Gray (#F8F9FA) - secondary backgrounds
  - Medium Gray (#6B7280) - body text
  - Dark Gray (#1F2937) - headings

### Application Rules
- **Primary Actions**: Laranja - "Hire Now", "Send Message", "Confirm Service"
- **KORA Elements**: Verde - AI chat bubbles, assistant badge, smart suggestions
- **Status Indicators**:
  - Active/Available: Verde
  - Pending: Laranja
  - Completed: Verde with checkmark
  - Cancelled: Red (#DC2626)

## Typography
**Font**: Inter via Google Fonts
- **H1**: 2.5rem (40px), bold - landing hero
- **H2**: 2rem (32px), semibold - page titles
- **H3**: 1.5rem (24px), semibold - section headers
- **Body**: 1rem (16px), regular - paragraphs
- **Small**: 0.875rem (14px) - metadata
- **Tiny**: 0.75rem (12px), medium - badges

## Layout System
**Spacing**: Tailwind units 2, 4, 6, 8, 12, 16, 20, 24
- Component padding: p-4, p-6
- Section spacing: py-16, py-20, py-24
- Grid gaps: gap-6, gap-8
- Containers: max-w-7xl for dashboards, max-w-2xl for forms

## Component Library

### KORA AI Assistant
- **Chat Bubble (KORA)**: Verde background (#00A86B), white text, rounded-2xl, max-w-md, avatar left (40px circle with KORA logo)
- **Chat Bubble (User)**: Laranja background (#FF7A00), white text, rounded-2xl, max-w-md, right-aligned
- **Smart Suggestions**: Verde-50 background cards with Verde-700 border-l-4, icon (lightbulb), suggestion text, "Ask KORA" CTA
- **AI Badge**: Small Verde pill with robot icon, "AI-Powered" or "KORA Verified"
- **KORA Avatar**: 40px circle, Verde gradient background, white robot icon

### Cards
- **Provider Card**: White background, shadow-md, rounded-xl, p-6, includes: large avatar (80px), name (text-xl, semibold), rating (stars + count), KORA verification badge, service tags (Verde-100 background), distance badge, Laranja CTA button
- **Service Request Card**: White card with colored left border (Laranja=new, Verde=active), status badge top-right, client info row, service description, location with map pin icon, timestamp, dual action buttons
- **Category Card**: Gradient background (orange-50 to verde-50), 64px icon in colored circle, category name (text-lg, semibold), service count (text-sm, gray-600), hover lift effect (shadow-xl)

### Navigation
- **Header**: White background, border-b, logo left (includes KORA mascot element), search bar center with AI icon, user menu right, notification bell with badge
- **Mode Toggle**: Prominent rounded-full toggle pills, "Find Services" (Laranja when active) vs "Offer Services" (Verde when active), icons included
- **Footer**: Three-column layout, company info, quick links, KORA help section with chat launcher

### Forms
- **Input Fields**: h-12, border-gray-300, rounded-lg, focus:ring-2 focus:ring-orange-500, focus:border-orange-500
- **AI-Enhanced Inputs**: Small KORA icon right-2, tooltips on hover with suggestions
- **Primary Button**: bg-orange-600, hover:bg-orange-700, text-white, rounded-lg, px-6, py-3, font-medium, shadow-sm
- **Secondary Button**: border-2 border-verde-600, text-verde-700, hover:bg-verde-50
- **Text Areas**: rows-4, KORA suggestion panel appears below on focus

### Status & Feedback
- **Badges**: Rounded-full, px-3, py-1, text-xs, font-medium
  - Active: bg-verde-100, text-verde-800
  - Pending: bg-orange-100, text-orange-800
  - Completed: bg-verde-100, text-verde-800, checkmark icon
- **Progress Tracker**: Numbered circles connected by lines, Verde for completed, Laranja for current, gray for upcoming
- **Toast Notifications**: Top-right, KORA avatar included, Verde border-l-4 for success, Laranja for info

## Images

### Hero Section (Landing Page)
**Large hero image required**: Full-width, min-h-[600px], professional service providers in action (plumber, electrician, cleaner), warm lighting, diverse team. Image overlaid with gradient (from orange-900/40 via transparent to verde-900/20). Centered content includes large headline (text-5xl, text-white), subtitle with KORA mention, dual CTA buttons with backdrop-blur-md backgrounds (Laranja primary, Verde secondary with border).

### KORA Branding
- **KORA Mascot**: Friendly robot illustration, Verde primary color, used in empty states, onboarding, help sections
- **Category Icons**: Use lucide-react icons, 48px, placed in colored gradient circles matching category theme
- **Provider Avatars**: 64px in listings, 96px in profiles, 40px in chat, rounded-full, border-2 border-white shadow
- **Placeholder Images**: Illustrated service scenarios when no photos available

### Map Integration
- **Map Container**: min-h-[500px], Leaflet with custom markers
- **Provider Markers**: Verde circles (available), gray (busy), Laranja (selected), include rating overlay
- **User Location**: Pulsing Laranja circle with white border

## Screen Patterns

### Landing Page
Three-column category grid below hero, "How KORA Helps" section with Verde accent cards (icons: search, match, communicate), testimonials with provider photos, CTA banner with KORA illustration

### Chat Interface
Fixed header (provider info + status badge), scrollable message area, KORA bubbles left-aligned (Verde), user bubbles right-aligned (Laranja), proposal cards with special styling (white card, Verde border-l-4), input bar with KORA quick suggestions above, attachment and emoji icons

### Dashboard
Four-stat grid (Laranja numbers, Verde trend indicators), KORA insights card (Verde-50 background, suggestions list), tabbed content area, quick actions sidebar with KORA shortcuts

### Provider Listings
Toggle for List/Map view, KORA filter assistant in sidebar (Verde accent), provider cards in grid (grid-cols-1 md:grid-cols-2 lg:grid-cols-3), infinite scroll with KORA "loading more" message

## Accessibility
- Minimum 44px touch targets
- Form labels visible (not placeholder-only)
- WCAG AA contrast ratios (white text on Laranja/Verde passes)
- Focus visible (ring-2 ring-offset-2)
- KORA responses include aria-live regions for screen readers

## Animation
**Minimal, purposeful motion**:
- Button hover: opacity-90, 150ms
- Card hover: shadow-lg, translateY(-2px), 200ms
- KORA typing indicator: three-dot pulse animation only
- Loading states: subtle spinner, no skeleton screens
- No page transitions, no scroll animations