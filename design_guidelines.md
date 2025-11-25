# Empath Haven Design Guidelines

## Core Design Philosophy

**Visual Identity**: Sunflower field at golden hour - Van Gogh's sunflowers meet a cozy therapy space. Warm, hopeful, earthy, alive. This should feel handmade and human—like an artist friend built this with love, not a corporate product.

**Mobile-First Mandate**: Design for mobile screens first, scale up to desktop.

## Color Palette

### Primary Colors
- **Sunflower Gold**: #FFD666 (main accent, buttons, highlights)
- **Warm Cream**: #FFF8E7 (backgrounds, cards)
- **Honey Amber**: #FFAB40 (hover states, active elements)
- **Soft Terracotta**: #E89F71 (secondary accents)
- **Sage Green**: #9FBC8F (calming elements, success states)

### Neutral Base
- **Deep Earth**: #3A2E28 (primary text, dark mode base)
- **Warm Gray**: #6B5D57 (secondary text)
- **Parchment**: #FAF4E8 (light backgrounds)

### Accent Touches
- **Sky Blue**: #A8DADC (scribble room hints)
- **Gentle Peach**: #FFB5A0 (emotional warmth)

### Dark Mode (Evening Sunflower Field)
- **Background**: #2A2419 (rich dark soil)
- **Cards**: #3D342A (warm dark)
- **Text**: #F5E6D3 (cream text on dark)
- **Accents**: Sunflower gold, slightly desaturated

## Typography

**Headings**: DM Serif Display (character with readability)
**Body Text**: Karla (warm and friendly)
**Accent/Quotes**: Caveat (handwritten feel for emotional quotes)

### Type Styling
- Line-height: 1.7 for body text
- Generous margins, let text breathe
- NOT everything bolded and centered
- Occasional hand-drawn underlines or highlights (CSS)

## Layout & Spacing

- **Organic spacing** - Not strict 8px grid everywhere
- Use Tailwind units: 2, 4, 6, 8, 12, 16, 20 for consistent rhythm
- Generous padding on cards and sections for breathing room
- Mobile: p-4 to p-6, Desktop: p-8 to p-12

## Component Design Patterns

### Cards
- Look like warm paper with soft shadows
- Slightly rounded but not pill-shaped (rounded-2xl)
- Subtle torn-edge effect on corners (CSS clip-path)
- Soft glow on hover, like sunlight
- Subtle texture overlay (grain/paper effect)

### Buttons
- Feel like pressed clay or warm wax
- Slight 3D depth (not flat, not glossy)
- Hover: lift slightly + warm glow (transform + shadow)
- Click: squish down gently (scale transform)
- Blurred backgrounds when on images

### Backgrounds
- Never solid colors
- Subtle gradients (cream → light gold)
- Grain texture overlay (CSS noise)
- Occasional organic blob shapes (SVG)

## Human-Centered Details

- **Imperfect shapes** - Organic border-radius, not perfect circles
- **Subtle textures** - Canvas grain, paper texture on cards
- **Hand-drawn touches** - Wavy underlines, sketchy borders (SVG paths)
- **Playful micro-interactions** - Gentle bounces, soft fades, slight wobbles on hover

## Navigation & Flow

Landing → Wallet Connect → Avatar/Nickname → Home Hub
- Support Rooms (chat)
- Scribble Rooms (draw + talk)
- Private Notes (encrypted journal)
- Reputation display (💜 Support Score, 🔔 Openness Score)

## Images

**Landing Hero**: Warm, artistic sunflower field at golden hour - abstract/painterly style, not photorealistic. Full viewport height with soft gradient overlay.

**Avatar Selection**: Simple, friendly icon illustrations (fox, panda, leaf, moon, whale, crystal) with warm outlines.

**Room Cards**: Subtle background patterns or illustrations that evoke each room's theme (clouds for anxiety, hearts for relationships, etc.)

## Key Screens to Design

1. Landing page with hero
2. Wallet connection modal
3. Avatar + nickname picker
4. Home hub dashboard
5. Support room list
6. Chat interface (timer, messages, controls)
7. Post-chat reflection
8. Scribble room with canvas
9. Private notes journal
10. Reputation stats view

## Accessibility

- High contrast text on all backgrounds
- Focus states with warm glow (not harsh blue)
- Comfortable touch targets (min 44px)
- Clear visual hierarchy
- Readable font sizes (16px minimum body)