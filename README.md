# MindBridge: Blockchain-Powered Mental Health Peer Support Platform

## Table of Contents
- [Why MindBridge](#why-mindbridge)
- [What is MindBridge](#what-is-mindbridge)
- [Key Features](#key-features)
- [Architecture](#architecture)
- [Technical Stack](#technical-stack)
- [Platform Flows](#platform-flows)
- [User Journey](#user-journey)
- [Getting Started](#getting-started)

---

## Why MindBridge

Mental health is a critical yet stigmatized issue. Many people struggle in silence, unable to access affordable therapy or reluctant to share with people they know. Peer support has been proven to be highly effective for emotional well-being, but traditional peer support platforms face challenges:

- **Privacy concerns**: Users worry about their identity being exposed
- **Trust issues**: Anonymous support often lacks accountability or reputation systems
- **Monetization pressures**: Platforms often exploit user data or add paywalls for meaningful interactions
- **Digital permanence**: Users worry their vulnerable moments will be permanently recorded or misused

**MindBridge solves these problems by combining:**
- **Anonymous connections** for privacy and psychological safety
- **Blockchain-based reputation** so users can build trust without revealing identity
- **Peer-to-peer support** without intermediaries extracting value
- **Creative expression tools** (drawing, journaling) to help process emotions non-verbally

---

## What is MindBridge

MindBridge is an **anonymous peer support platform** where users connect with others facing similar emotional challenges. The platform facilitates meaningful human connection through:

1. **Text-based support chats** - Connect anonymously in themed support rooms
2. **Collaborative drawing sessions** - Express emotions through art with other users
3. **Private journaling** - Secure notes stored on-chain for personal reflection
4. **Reputation system** - Build credibility through peer feedback without revealing identity
5. **NFT collectibles** - Mint collaborative drawings as proof of shared healing moments

All user identity and interactions are powered by the **Aptos blockchain**, ensuring:
- True anonymity (no personal data required)
- Transparent reputation tracking
- User-controlled data ownership
- Censorship-resistant experience

---

## Key Features

### 🤝 Anonymous Peer Support Rooms

Users can join themed support rooms based on their current needs:
- **Work Stress** - Navigate career challenges
- **Anxiety & Overthinking** - Manage racing thoughts
- **Loneliness & Connection** - Find meaningful companionship
- **Relationship Pain** - Process emotional hurt
- **Life Direction & Motivation** - Find purpose and clarity
- **Just Need Someone to Listen** - Vent without judgment

Each room automatically pairs users for one-on-one conversations with optional text-based support feedback.

### 🎨 Collaborative Scribble Rooms

Creative expression through drawing with others:
- **Draw Through Stress** - Release tension with colors and lines
- **Express Without Words** - Communicate feelings non-verbally
- **Hope & Healing Colors** - Create together with intention
- **Just Wanna Doodle** - Playful, judgment-free creation

Features real-time synchronization so two users see each other's brushstrokes instantly. Drawings can be saved and minted as NFTs on-chain.

### 📊 Blockchain Reputation System

Reputation built transparently on-chain without revealing identity:
- **Support Score** - How much others felt helped by your support (0-100)
- **Openness Score** - How vulnerable and authentic you are (0-100)
- **Total Sessions** - Number of support interactions completed
- **Flagging System** - Community safety through reporting unsafe behavior

### 📝 Private Journal

Secure journaling with on-chain privacy:
- Write personal reflections and thoughts
- Encrypted storage with only the user holding the key
- Optional sharing with trusted peers
- Note hashes stored on-chain for authenticity proof

### 🖼️ NFT Collectibles

Mint collaborative drawings as digital proof of shared support moments:
- Solo or collaborative drawing NFTs
- Stored on IPFS with metadata on Aptos blockchain
- Represents the emotional journey and peer connection
- Tradeable as proof of engagement in the community

---

## Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     MindBridge Platform                      │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────────────┐          ┌──────────────────────┐ │
│  │   Frontend (React)   │          │   Backend (Express)  │ │
│  ├──────────────────────┤          ├──────────────────────┤ │
│  │ • Pages              │  HTTP    │ • REST Routes        │ │
│  │ • Components         │◄────────►│ • Socket.IO Server   │ │
│  │ • Wallet Context     │          │ • Session Management │ │
│  │ • Canvas Drawing     │          │ • Room Matching      │ │
│  └──────────────────────┘          └──────────────────────┘ │
│           │                                 │                │
│           │              ┌──────────────────┤                │
│           │              │                  │                │
│           ▼              ▼                  ▼                │
│  ┌────────────────────────────────────────────────────┐    │
│  │          PostgreSQL Database                       │    │
│  │  ┌────────────────┬──────────────┬──────────────┐ │    │
│  │  │ Room Sessions  │ Scribble     │ Users        │ │    │
│  │  │ • socketId     │ Drawings     │ • address    │ │    │
│  │  │ • address      │ • roomId     │ • nickname   │ │    │
│  │  │ • roomId       │ • strokes    │ • avatar     │ │    │
│  │  │ • nickname     │ • creator    │              │ │    │
│  │  └────────────────┴──────────────┴──────────────┘ │    │
│  └────────────────────────────────────────────────────┘    │
│                         │                                    │
│                         ▼                                    │
│           ┌─────────────────────────┐                       │
│           │   Aptos Blockchain      │                       │
│           ├─────────────────────────┤                       │
│           │ • User Profiles         │                       │
│           │ • Reputation Scores     │                       │
│           │ • NFT Collections       │                       │
│           │ • Session History       │                       │
│           │ • Safety Flags          │                       │
│           └─────────────────────────┘                       │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow

**1. Authentication Flow:**
```
User → Petra Wallet → Connect() → Get Account → 
→ Check Profile on Aptos → Load/Create Profile → 
→ Set Session State → Ready to Use Platform
```

**2. Real-time Chat Flow:**
```
User A: Message        → Socket.IO → Server → 
→ Find Partner Socket → User B: Message Received
                      → Database: Log Session
                      → Post-Session: Blockchain Reputation Update
```

**3. Collaborative Drawing Flow:**
```
User A: DrawStroke → Canvas.onStrokeAdded() → 
→ Socket.emit("scribble_stroke") → Server: Broadcast to Room → 
→ User B: Socket.on("remote_stroke") → Display on Canvas
```

---

## Technical Stack

### Frontend
- **Framework**: React + TypeScript
- **Routing**: Wouter (lightweight client-side routing)
- **UI Components**: Shadcn + Radix UI + Tailwind CSS
- **State Management**: React Hooks + TanStack Query
- **Real-time**: Socket.IO Client
- **Canvas**: HTML5 Canvas API with custom drawing engine
- **Web3**: Aptos TypeScript SDK + Petra Wallet

### Backend
- **Server**: Express.js with TypeScript
- **Real-time**: Socket.IO
- **Database**: PostgreSQL with Drizzle ORM
- **Blockchain**: Aptos TypeScript SDK
- **IPFS**: Pinata (for NFT image storage)

### Blockchain
- **Network**: Aptos Testnet
- **Smart Contract**: Move language
- **Features**:
  - User profile management
  - Reputation tracking
  - NFT collection creation and minting
  - Session history recording
  - Safety flagging system

### Database Schema

**room_sessions** - Active users in waiting/support rooms
```sql
id, socketId, address, nickname, roomId, joinedAt, updatedAt
```

**scribble_drawings** - Saved collaborative drawings
```sql
id, roomId, creatorAddress, strokes, isCollaborative, 
collaborators, ipfsHash, nftTransactionHash, createdAt
```

**users** - (Optional) Additional user data
```sql
id, username, hashedPassword, email
```

---

## Platform Flows

### 1. Support Chat Room Flow

```
Landing Page
    ↓
[Connect Wallet] → Petra Wallet Auth
    ↓
[Create Profile] → Select Avatar + Nickname → Create on Aptos
    ↓
[Home Hub] - View reputation scores, active rooms
    ↓
[Browse Support Rooms] → Select themed room
    ↓
[Waiting Room] → See other users, nickname + address
    ↓
[Start Chat] → Paired with another user OR chat alone
    ↓
[Chat Room] → Real-time text conversation
    ↓
[End Session] → Both users see feedback modal
    ↓
[Rate Partner] → Submit feedback (Supported/Nice/Unsafe)
    ↓
Feedback submitted → Blockchain reputation updated
    ↓
Back to Home
```

### 2. Scribble Room Flow

```
[Home Hub]
    ↓
[Browse Scribble Rooms] → Select creative room theme
    ↓
[Waiting Room] → See active artists, join waiting list
    ↓
[Start Drawing] → Either solo or with partner
    ↓
[Canvas] → Real-time collaborative drawing
    │   ├─ Draw strokes (instant sync to partner)
    │   ├─ Change colors
    │   ├─ Use eraser
    │   ├─ Adjust brush size
    │   └─ Clear canvas
    ↓
[Save/Download] → Download as image or save to database
    ↓
[Mint NFT] (Optional) → Upload to IPFS → Create NFT on Aptos
    ↓
Back to Home or Continue Drawing
```

### 3. Journal Flow

```
[Home Hub]
    ↓
[Open Journal]
    ↓
[Write/Edit Entries] → Personal reflections
    ↓
[Save Note] → Optional on-chain hash
    ↓
[View History] → See all past entries
    ↓
[Close Journal]
```

---

## User Journey

### First-Time User

1. **Landing**: User sees MindBridge mission, features, and CTA
2. **Wallet Connection**: Prompted to connect Petra wallet (Aptos)
3. **Profile Creation**: 
   - Select avatar from options
   - Enter anonymous nickname
   - Blockchain creates profile
4. **Home Hub**: Sees available rooms, reputation scoreboard, quick stats
5. **Choose Path**:
   - Support: Seek emotional connection
   - Scribble: Express through art
   - Journal: Reflect privately

### Returning User

1. **Landing**: Quick wallet connect button
2. **Auto-load Profile**: Immediately loaded from blockchain
3. **Home Hub**: See updated reputation, new room recommendations
4. **Continue**: Join rooms, draw, or journal

### Support Seeker Journey

1. Browse support rooms → Find one matching current need
2. Enter waiting room → See who's available
3. Join session → Start one-on-one chat with peer
4. Support conversation → Exchange emotional support
5. End & Feedback → Rate partner's support quality
6. Blockchain update → Reputation reflected in profile
7. Continue → Can chat with others or take break

### Support Giver Journey

1. See people waiting for support
2. Join session with someone in need
3. Listen and offer perspective/validation
4. Receive positive feedback → Support score increases
5. Build reputation → Become trusted peer supporter
6. Continue helping → Ongoing role in community

### Creative Journey

1. Enter scribble room → See active artists
2. Pair with someone or draw alone
3. Real-time drawing sync → Feel connected through art
4. Save drawing → Document the moment
5. Mint NFT (Optional) → Proof of shared creative moment
6. Share or keep private → User's choice

---

## Getting Started

### Prerequisites
- Node.js 16+
- npm or yarn
- Petra wallet extension installed (for Aptos testnet)
- PostgreSQL database

### Installation

```bash
# Clone repository
git clone <repo-url>
cd mindbridge

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local

# Configure database
# Update DATABASE_URL in .env.local

# Start development server
npm run dev
```

### Environment Variables

```
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/mindbridge

# Aptos
VITE_APTOS_MODULE_ADDRESS=0xd92600c59a919bfb90ddfc974ba6f2f82fdaacdfc716d1a565901fc2a40864f7

# IPFS (Pinata)
VITE_PINATA_API_KEY=<your-api-key>
VITE_PINATA_API_SECRET=<your-api-secret>

# Server
PORT=5000
NODE_ENV=development
```

### Database Setup

```bash
# Run migrations
npm run db:migrate

# Seed initial data (optional)
npm run db:seed
```

### Build for Production

```bash
npm run build
npm run start
```

---

## Key Design Decisions

### 1. **Anonymity with Accountability**
- Users are identified by wallet address (not personal info)
- Reputation system ensures peers can be trusted
- Safety flags maintain community standards

### 2. **Blockchain as Source of Truth**
- User profiles live on-chain (cannot be deleted)
- Reputation immutable and transparent
- Smart contracts enforce system rules

### 3. **Real-time Synchronization**
- Socket.IO for instant message/drawing updates
- Low-latency peer connections
- Fallback to database if needed

### 4. **User-Owned Data**
- Each user controls their profile
- Drawings can be private or shared
- Journal entries optional on-chain

### 5. **Session-Based Pairing**
- Sessions isolated in own socket rooms
- Partners matched randomly or by choice
- Clean separation prevents data leakage

---

## Security Considerations

### Privacy
- No personal identifiable information stored
- Wallet addresses are pseudonymous
- Chat/drawing history only stored if user chooses
- Journal entries encrypted at rest

### Safety
- Community flagging system for unsafe users
- Behavior stored on-chain (immutable safety record)
- Mutable session data in database (can be deleted)
- Rate limiting on API endpoints

### Smart Contract
- Multi-signature administration
- Pause mechanisms for emergencies
- Upgrade-safe architecture
- Event logging for transparency

---

## Roadmap

### Phase 1: Core Platform ✅
- [x] Wallet authentication
- [x] Support chat rooms
- [x] Scribble drawing
- [x] Blockchain profiles
- [x] Reputation tracking

### Phase 2: Enhanced Features 🚀
- [ ] Advanced matching algorithm
- [ ] Peer mentor roles
- [ ] Group support sessions
- [ ] Video calling (optional)
- [ ] Mobile app

### Phase 3: Ecosystem Expansion 📈
- [ ] DAO governance
- [ ] Creator rewards
- [ ] Integration with mental health resources
- [ ] Partnerships with therapists
- [ ] Multi-chain support

---

## Support & Contact

- **Issues**: Report bugs on GitHub
- **Feedback**: Join our Discord community
- **Email**: support@mindbridge.app

---

## License

MIT License - See LICENSE.md for details

---

## Acknowledgments

Built with ❤️ for peer support and mental health awareness.

**Contributors & Inspirations:**
- Aptos team for blockchain infrastructure
- Mental health professionals for domain expertise
- Open-source community for amazing tools
- All users supporting each other anonymously

---

**MindBridge: Where anonymous peers become trusted friends.**
