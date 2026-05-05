# Synapse Feed Frontend

> [!IMPORTANT]
> **Privacy Note:** This repository serves as technical documentation and architectural overview. The source code is private for proprietary reasons. This component mirrors the structure and configuration of the production system.

---

<div align="center">


### AI Tools & Tech News Publishing Platform

**Next.js 16 · React 19 · TypeScript · TailwindCSS · FastAPI Backend**

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?logo=vercel)](https://vercel.com/)
[![PWA](https://img.shields.io/badge/PWA-Enabled-5A0FC8?logo=pwa)](https://web.dev/progressive-web-apps/)

---

*Synapse Feed is a production-grade editorial platform for deeply researched AI tool reviews and breaking technology news. The platform combines the performance of Next.js App Router with a purpose-built FastAPI backend, serving thousands of readers with sub-second page loads and a fully-featured content management system.*

**[Live Site →](https://synapsefeed.com)**

</div>

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Key Features](#2-key-features)
3. [System Architecture](#3-system-architecture)
4. [Tech Stack](#4-tech-stack)
5. [Application Structure](#5-application-structure)
6. [Authentication & Security](#6-authentication--security)
7. [Admin Panel](#7-admin-panel)
8. [SEO & Performance](#8-seo--performance)
9. [Progressive Web App](#9-progressive-web-app)
10. [Infrastructure & Deployment](#10-infrastructure--deployment)
11. [Environment Variables](#11-environment-variables)
12. [Local Development](#12-local-development)

---

## 1. Project Overview

Synapse Feed is a full-featured content publishing platform built for the AI and technology media niche. The frontend is a **Next.js 16 App Router** application that consumes a decoupled **FastAPI** REST backend. It supports multi-role user accounts (readers, admins, super admins), a full TipTap-powered WYSIWYG editor for authors, dynamic category hierarchies, real-time comment threads, newsletter subscriptions, and monetisation via Google AdSense.

The design philosophy follows an **Apple-inspired aesthetic** — clean, minimal, and premium — with smooth Lenis scrolling, fluid Framer Motion animations, and a fully responsive layout across every screen size.

---

## 2. Key Features

### For Readers
- **Hero Slider** — Featured articles displayed in a responsive full-width carousel powered by Swiper.js
- **Category Navigation** — Hierarchical categories with nested dropdown menus (desktop) and an accordion (mobile)
- **Article Pages** — Rich content rendered from TipTap JSON: code blocks with syntax highlighting, tables, images, YouTube embeds, and more
- **Reading Experience** — Sticky Table of Contents, estimated reading time, and smooth-scroll page anchors
- **Article Actions** — Like, bookmark, and share buttons with live counters
- **Related Articles** — Algorithmically surfaced relevant content in every article sidebar
- **Review Scores** — Structured review ratings displayed inline for product review articles
- **Full-Text Search** — Instant article search across the entire content library
- **Comment System** — Threaded comments with moderation
- **Newsletter** — Email subscription CTA with backend-managed subscriber lists
- **RSS Feed** — Standards-compliant `/feed.xml` for feed readers
- **Dark / Light / Black Themes** — Three-way theme switcher persisted across sessions

### For Content Teams
- **Admin Dashboard** — Real-time stats cards (article counts, users, comments, subscribers)
- **TipTap WYSIWYG Editor** — Block-based rich editor with bubble menus, floating menus, image uploads, tables, code blocks with language selection, and character counters
- **Media Library** — Upload and manage images stored on Cloudflare R2
- **Flexible Taxonomies** — Categories (with parent/child hierarchy), tags, and author profiles
- **Partner Management** — Sponsor/partner logos displayed in an auto-scrolling ribbon
- **Page Builder** — Create static pages (About, Privacy Policy, Terms of Service) with URL rewrites
- **Site Settings** — Configurable site name, logo, featured category, social links, and more
- **Newsletter Management** — View, export, and manage subscriber lists

---

## 3. System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client (Browser)                         │
│  • Next.js Hydration    • Service Worker (PWA Cache)             │
│  • React 19 Components  • Cookie-based Auth Token                │
└──────────────────────────────┬──────────────────────────────────┘
                               │  HTTPS
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Vercel Edge Network / CDN                      │
│  • Static Asset CDN      • Image Optimization (AVIF/WebP)        │
│  • Edge Middleware        • Vercel Analytics & Speed Insights     │
│  • Next.js App Router                                             │
│                                                                   │
│   ┌────────────────────────────────────────────────────────┐    │
│   │              Next.js Server (Node.js Runtime)          │    │
│   │  • Server Components (SSR/ISR)                         │    │
│   │  • Route Handlers (API Routes)                         │    │
│   │  • Middleware (Route Protection)                       │    │
│   │  • Cookie Management (httpOnly JWT)                    │    │
│   └───────────────────────┬────────────────────────────────┘    │
└───────────────────────────┼─────────────────────────────────────┘
                            │  Internal API Calls (Bearer Token)
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                     FastAPI Backend (Python)                      │
│  REST API  /api/v1/...                                           │
│                                                                   │
│   ┌──────────────┐  ┌───────────────┐  ┌──────────────────┐    │
│   │  Auth Router  │  │ Content Router│  │  Admin Router    │    │
│   │  /auth/*      │  │ /articles/*   │  │  /admin/*        │    │
│   │  /users/*     │  │ /categories/* │  │  (Role-gated)    │    │
│   │               │  │ /tags/*       │  │                  │    │
│   │               │  │ /comments/*   │  │                  │    │
│   └──────┬───────┘  └───────┬───────┘  └────────┬─────────┘    │
│          └──────────────────┴──────────────────┘               │
│                             │                                    │
│                    ┌────────▼────────┐                          │
│                    │   PostgreSQL DB  │                          │
│                    │  (Persistent    │                          │
│                    │   Data Store)   │                          │
│                    └─────────────────┘                          │
└──────────────────────────────┬──────────────────────────────────┘
                               │
              ┌────────────────▼──────────────────┐
              │       Cloudflare R2 (Object Store)  │
              │  media.synapsefeed.com (CDN-backed) │
              │  • Article images                   │
              │  • Author avatars                   │
              │  • Partner logos                    │
              └───────────────────────────────────┘
```

### Request Lifecycle

```
Browser Request
     │
     ▼
[1] Vercel Edge Middleware
     │  Reads auth_token cookie
     │  Redirects unauthenticated users away from /account, /admin
     │  Redirects authenticated users away from /login, /register
     ▼
[2] Next.js App Router
     │  Server Component fetches data from FastAPI
     │  (Bearer token forwarded from cookie)
     │  ISR / on-demand revalidation for public pages
     │  no-cache for auth-sensitive pages
     ▼
[3] Page Rendered (HTML + Hydration payload)
     │
     ▼
[4] Client Hydration
     │  React Context provides auth state
     │  Client components attach event handlers
     ▼
[5] User Interactions (Client-side)
     │  API calls proxied through /api/* route handlers
     │  Token injected server-side (never exposed to JS)
```

### Data Flow — Authentication

```
 User Login Form
      │  POST /api/auth/login  (Next.js Route Handler)
      ▼
 Next.js API Route
      │  Forwards credentials to FastAPI /api/v1/auth/login
      │  Receives JWT access_token
      │  Sets httpOnly + Secure cookie  "auth_token"
      ▼
 Subsequent Requests
      │  Server Components read cookie via next/headers
      │  Pass Bearer token to FastAPI
      │  Client Components use AuthContext (state only, no token exposure)
```

---

## 4. Tech Stack

### Core Framework

| Technology | Version | Purpose |
|---|---|---|
| [Next.js](https://nextjs.org/) | 16 | App Router, SSR/ISR, API Routes, Image Optimisation |
| [React](https://react.dev/) | 19 | UI component model, Server & Client components |
| [TypeScript](https://www.typescriptlang.org/) | 5.7 | End-to-end type safety |
| [Node.js](https://nodejs.org/) | ≥ 20 | Runtime requirement |

### Styling & UI

| Technology | Version | Purpose |
|---|---|---|
| [Tailwind CSS](https://tailwindcss.com/) | 3.4 | Utility-first styling, custom design tokens |
| [@tailwindcss/typography](https://tailwindcss.com/docs/typography-plugin) | 0.5 | Rich article body typography |
| [Radix UI](https://www.radix-ui.com/) | Various | Accessible headless primitives (Dialog, Dropdown, Select, etc.) |
| [Framer Motion](https://www.framer-motion.com/) | 11 | Smooth animations and page transitions |
| [Lenis](https://lenis.studiofreight.com/) | 1.0 | Silky smooth scroll behaviour |
| [Lucide React](https://lucide.dev/) + [Phosphor Icons](https://phosphoricons.com/) | Latest | Icon libraries |
| [next-themes](https://github.com/pacocoursey/next-themes) | 0.4 | Dark/light/black theme switching |

### Content & Editor

| Technology | Version | Purpose |
|---|---|---|
| [TipTap](https://tiptap.dev/) | 3 | Rich text editor (articles, pages) |
| [Swiper.js](https://swiperjs.com/) | 11 | Touch-enabled article carousels and hero slider |
| [Lowlight](https://github.com/wooorm/lowlight) | 3 | Syntax highlighting in code blocks |

### Forms & Validation

| Technology | Version | Purpose |
|---|---|---|
| [React Hook Form](https://react-hook-form.com/) | 7 | Performant form state management |
| [Zod](https://zod.dev/) | 4 | Schema validation for all forms |
| [@hookform/resolvers](https://github.com/react-hook-form/resolvers) | 5 | Bridge between React Hook Form and Zod |

### Analytics & Monetisation

| Technology | Purpose |
|---|---|
| [Vercel Analytics](https://vercel.com/analytics) | Privacy-friendly web analytics |
| [Vercel Speed Insights](https://vercel.com/docs/speed-insights) | Core Web Vitals monitoring |
| Google Analytics 4 (via GTM) | Advanced audience analytics |
| Google Tag Manager | Tag management without redeploys |
| Google AdSense | Display advertising revenue |

### PWA & Caching

| Technology | Version | Purpose |
|---|---|---|
| [next-pwa](https://github.com/shadowwalker/next-pwa) | 5.6 | Service Worker, offline caching |
| [date-fns](https://date-fns.org/) | 4 | Lightweight date formatting |

---

## 5. Application Structure

```
├── app/                          # Next.js App Router
│   ├── layout.tsx                # Root layout — font, metadata, GTM, header, footer
│   ├── page.tsx                  # Homepage (SSR) — hero, carousels, newsletter
│   ├── articles/[slug]/          # Article detail page (ISR)
│   ├── categories/[slug]/        # Category listing page (ISR)
│   ├── tags/[slug]/              # Tag listing page
│   ├── authors/[slug]/           # Author profile page
│   ├── search/                   # Full-text search results
│   ├── feed.xml/                 # RSS feed route
│   ├── sitemap.ts                # Dynamic XML sitemap
│   ├── robots.ts                 # robots.txt generation
│   │
│   ├── auth/                     # Email verification callbacks
│   ├── login/                    # Login page
│   ├── register/                 # Registration page
│   ├── forgot-password/          # Password reset request
│   ├── reset-password/           # Password reset confirmation
│   ├── verify-email/             # Email verification landing
│   ├── resend-verification/      # Resend verification email
│   │
│   ├── account/                  # Protected user account section
│   │   ├── page.tsx              # Profile overview
│   │   ├── settings/             # Account settings
│   │   ├── saved/                # Bookmarked articles
│   │   └── liked/                # Liked articles
│   │
│   ├── admin/                    # Protected admin panel
│   │   ├── layout.tsx            # Admin layout (role check + redirect)
│   │   ├── page.tsx              # Dashboard with stats
│   │   ├── articles/             # Article CRUD
│   │   ├── categories/           # Category management
│   │   ├── tags/                 # Tag management
│   │   ├── pages/                # Static page management
│   │   ├── partners/             # Partner/sponsor management
│   │   ├── users/                # User management (super admin)
│   │   ├── comments/             # Comment moderation
│   │   ├── newsletter/           # Subscriber list management
│   │   ├── media/                # Media library
│   │   └── settings/             # Site settings
│   │
│   └── api/                      # Next.js Route Handlers (BFF layer)
│       ├── auth/login/           # Login — sets httpOnly cookie
│       ├── auth/logout/          # Logout — clears cookie
│       ├── auth/register/        # User registration
│       ├── auth/session/         # Session check for client components
│       ├── auth/verify-email/    # Email verification proxy
│       ├── user/update-profile/  # Profile update
│       ├── user/upload-avatar/   # Avatar upload
│       ├── admin/                # Admin action proxies
│       ├── newsletter/           # Newsletter subscription
│       └── settings/             # Site settings proxy
│
├── components/                   # Reusable UI components
│   ├── Header.tsx                # Navigation header
│   ├── Footer.tsx                # Site footer
│   ├── HeroSlider.tsx            # Swiper.js featured article slider
│   ├── ArticleCarousel.tsx       # Horizontal scrolling article cards
│   ├── ArticleCard.tsx           # Article thumbnail card
│   ├── ArticleGrid.tsx           # Grid layout for article lists
│   ├── ArticleBodyRenderer.tsx   # TipTap JSON → React renderer
│   ├── ArticleActions.tsx        # Like / bookmark / share buttons
│   ├── ArticleSidebar.tsx        # Sticky article sidebar
│   ├── TableOfContents.tsx       # Desktop TOC (sticky)
│   ├── MobileTableOfContents.tsx # Mobile TOC (collapsible)
│   ├── CommentSection.tsx        # Threaded comment thread
│   ├── RelatedArticles.tsx       # Related content widget
│   ├── ReviewDetailsDisplay.tsx  # Structured review score component
│   ├── SearchBar.tsx             # Global search input
│   ├── NewsletterCTA.tsx         # Newsletter subscription banner
│   ├── PartnerRibbon.tsx         # Infinite-scroll partner logo ribbon
│   ├── ThemeSwitcher.tsx         # Light / dark / black mode toggle
│   ├── Pagination.tsx            # Page navigation
│   ├── ShareButtons.tsx          # Social share buttons
│   │
│   ├── admin/                    # Admin-only components
│   │   ├── AdminLayoutClient.tsx # Client wrapper for admin sidebar layout
│   │   ├── AdminSidebar.tsx      # Collapsible admin navigation
│   │   ├── editor/TiptapEditor.tsx # Rich text editor
│   │   ├── editor/EditorToolbar.tsx # Editor toolbar (formatting, media)
│   │   ├── articles/ArticleForm.tsx # Article create/edit form
│   │   ├── DataTable.tsx         # Reusable sortable data table
│   │   └── ImageUpload.tsx       # Drag-and-drop media uploader
│   │
│   └── ui/                       # shadcn/ui primitives (Button, Input, etc.)
│
├── lib/                          # Business logic & utilities
│   ├── api-client.ts             # Public FastAPI client (SSR-safe)
│   ├── admin-api.ts              # Admin FastAPI client
│   ├── auth-context.tsx          # React context for client auth state
│   ├── server-auth.ts            # Server-side auth helpers (cookies)
│   ├── env.ts                    # Type-safe environment variables
│   ├── utils.ts                  # Shared utility functions
│   └── types/                    # TypeScript type definitions
│       ├── Article.ts            # Article, TiptapContent, etc.
│       ├── user.ts               # User, UserProfile, auth types
│       ├── category.ts           # Category, CategoryWithChildren
│       ├── comment.ts            # Comment, CommentCreateRequest
│       ├── admin.ts              # Admin-specific types
│       └── index.ts              # Barrel export
│
├── hooks/                        # Custom React hooks
│   └── use-toast.ts              # Toast notification hook
│
├── proxy.ts                      # Next.js middleware (route protection)
├── next.config.js                # Next.js + next-pwa configuration
├── tailwind.config.ts            # Tailwind theme and plugins
└── tsconfig.json                 # TypeScript configuration
```

---

## 6. Authentication & Security

### Authentication Model

The platform uses a **cookie-based JWT strategy** — never exposing tokens to client-side JavaScript. This eliminates the risk of XSS-based token theft.

```
┌─────────────────────────────────────────────────────────────────┐
│                    Authentication Flow                           │
│                                                                  │
│  1. User submits credentials via login form                      │
│  2. React Hook Form + Zod validate input client-side            │
│  3. POST /api/auth/login  (Next.js Route Handler — server)      │
│  4. Route Handler calls FastAPI /api/v1/auth/login              │
│  5. FastAPI returns JWT access_token                            │
│  6. Route Handler writes httpOnly + Secure cookie               │
│     (token never touches client JS memory)                      │
│  7. Subsequent requests: Next.js reads cookie server-side       │
│     and forwards as Bearer token to FastAPI                     │
└─────────────────────────────────────────────────────────────────┘
```

### Cookie Configuration

| Property | Value | Reason |
|---|---|---|
| `httpOnly` | `true` | Inaccessible to JavaScript — prevents XSS theft |
| `secure` | `true` (production) | HTTPS only |
| `sameSite` | `lax` | CSRF mitigation |
| `maxAge` | 7 days | Persistent session |
| `path` | `/` | Available site-wide |

### Role-Based Access Control (RBAC)

| Role | Permissions |
|---|---|
| `registered_user` | Read public content, like/bookmark articles, post comments, manage own profile |
| `admin` | All of the above + full CMS access (articles, categories, tags, pages, partners, media, comments, newsletter) |
| `super_admin` | All of the above + user management, role assignment, site-wide settings |

### Middleware Route Protection

`proxy.ts` (Next.js middleware) runs at the Vercel Edge before any page is rendered:

```
Protected routes (/account/*)      → redirect to /login if no cookie
Admin routes     (/admin/*)        → redirect to /login if no cookie
Auth routes      (/login, /register) → redirect to / if already authenticated
```

Admin pages perform a **second server-side role check** in their layout — even if middleware is bypassed, an unauthorised user will be redirected before any admin data is fetched.

### Additional Security Measures

- **Image Remote Patterns** — `next.config.js` allowlists the only acceptable image hosts (Cloudflare R2 domains), blocking open redirect attacks via Next.js image optimisation
- **No token in localStorage/sessionStorage** — eliminates XSS token theft vectors
- **OAuth2-compatible login** — FastAPI expects `application/x-www-form-urlencoded` with a `username` field (standard OAuth2 password flow)
- **Cache-Control: no-store** on all user-specific data fetches to prevent CDN/ISR caching of private content
- **Email verification** required before login is permitted

---

## 7. Admin Panel

The admin panel (`/admin`) is a full-featured CMS embedded directly in the Next.js application — no separate admin SPA needed.

### Dashboard

- At-a-glance stats: total articles, users, comments, newsletter subscribers
- Reported comment count for moderation triage
- Quick-action links to the most common workflows

### Article Editor

Built on **TipTap v3** — a ProseMirror-based headless editor:

| Feature | Description |
|---|---|
| Block types | Headings (H1–H6), paragraphs, bullet lists, ordered lists, blockquotes, dividers |
| Rich text | Bold, italic, underline, strikethrough, code inline, text colour, highlighting |
| Media | Image insertion (Cloudflare R2 upload), YouTube embeds |
| Code | Code blocks with per-block language selection and syntax highlighting |
| Tables | Full table editor with row/column insertion and deletion |
| Links | Link insertion with configurable targets |
| Bubble menu | Context-sensitive formatting toolbar on text selection |
| Floating menu | Block-type picker on new paragraph |
| Character count | Live word/character counter |
| Typography | Smart quotes and other typographic improvements |

Content is stored as **TipTap JSON** in the backend and rendered via a custom `ArticleBodyRenderer` component on the frontend.

### Content Management

| Section | Capabilities |
|---|---|
| Articles | Create, edit, publish/draft, delete; set featured image, category, tags, author, review scores |
| Categories | Hierarchical (parent/child), slugs, descriptions, set as site-featured category |
| Tags | Create, edit, delete; tag cloud |
| Pages | Static pages with full TipTap editor; URL rewrite configuration |
| Partners | Logo upload, name, URL, display order |
| Media | Upload to Cloudflare R2, browse library, copy URL |
| Newsletter | View subscriber list, export CSV |
| Comments | View, approve, delete, flag reported comments |
| Users | View all users, change roles, activate/deactivate (super admin only) |
| Settings | Site name, logo, tagline, social links, featured category |

---

## 8. SEO & Performance

### SEO Implementation

| Feature | Implementation |
|---|---|
| **Metadata API** | Per-page `generateMetadata()` with dynamic title, description, canonical URL |
| **Open Graph** | `og:title`, `og:description`, `og:image` on every article |
| **Twitter Cards** | `summary_large_image` card type |
| **Dynamic Sitemap** | `/sitemap.xml` — auto-generated from live articles, categories, and tags (revalidated hourly) |
| **robots.txt** | `/robots.ts` — programmatically generated |
| **RSS Feed** | `/feed.xml` — standards-compliant Atom/RSS feed for feed aggregators |
| **Structured URLs** | Clean URL rewrites: `/terms-of-service`, `/privacy-policy`, `/about` |
| **301 Redirects** | Old `/pages/*` paths permanently redirect to clean URLs |
| **Google Site Verification** | Meta tag injected from environment variable |

### Performance Architecture

| Technique | Detail |
|---|---|
| **ISR (Incremental Static Regeneration)** | Article and category pages cached at the CDN edge, revalidated on a schedule or on-demand |
| **Server Components** | Homepage, article pages, and category pages rendered on the server — zero client JS for layout |
| **Parallel Data Fetching** | `Promise.all()` used throughout to fetch independent data in parallel, not sequentially |
| **Next.js Image Optimisation** | Automatic AVIF/WebP conversion, lazy loading, blur placeholder, 30-day CDN cache |
| **Preconnect / DNS Prefetch** | Critical third-party origins (Cloudflare R2, GTM) preconnected in `<head>` |
| **Font Optimisation** | Lexend loaded via `next/font` (self-hosted, no layout shift) |
| **Code Splitting** | Automatic per-route code splitting by Next.js |
| **Vercel Speed Insights** | Real-user Core Web Vitals monitoring |

---

## 9. Progressive Web App

Synapse Feed is a fully installable PWA powered by **next-pwa** and Workbox.

### Service Worker Caching Strategy

| Asset Type | Strategy | Cache Duration |
|---|---|---|
| Google Fonts | `CacheFirst` | 1 year |
| Static font files | `StaleWhileRevalidate` | 1 week |
| Images (jpg, png, webp, etc.) | `StaleWhileRevalidate` | 24 hours |
| Next.js optimised images | `StaleWhileRevalidate` | 24 hours |
| JavaScript bundles | `StaleWhileRevalidate` | 24 hours |
| CSS stylesheets | `StaleWhileRevalidate` | 24 hours |
| API responses | `NetworkFirst` (10s timeout) | 1 hour |
| All other requests | `NetworkFirst` (10s timeout) | 24 hours |

### PWA Manifest Configuration

- App name: **Synapse Feed**
- Display: `standalone` (no browser chrome on install)
- Theme colour: White (light) / `#0a0a0a` (dark) — adapts to system preference
- Apple mobile web app support with `apple-touch-icon`
- Disabled in development mode to prevent service-worker interference during debugging

---

## 10. Infrastructure & Deployment

```
┌──────────────────────────────────────────────────────┐
│                  Production Infrastructure            │
│                                                       │
│  ┌──────────────────────────────────────────────┐   │
│  │              Vercel Platform                  │   │
│  │  • Next.js frontend (Node.js serverless)      │   │
│  │  • Global CDN for static assets               │   │
│  │  • Edge Middleware for route protection        │   │
│  │  • Automatic HTTPS + TLS certificates         │   │
│  │  • Zero-downtime deployments                  │   │
│  │  • Preview deployments per PR                 │   │
│  └──────────────────────────────────────────────┘   │
│                         │                             │
│                         │ Internal API               │
│                         ▼                             │
│  ┌──────────────────────────────────────────────┐   │
│  │           FastAPI Backend (Python)            │   │
│  │  • REST API /api/v1/*                         │   │
│  │  • PostgreSQL database                        │   │
│  │  • JWT authentication (OAuth2 flow)           │   │
│  │  • Email service (verification + reset)       │   │
│  └──────────────────────────────────────────────┘   │
│                         │                             │
│                         │ S3-compatible API           │
│                         ▼                             │
│  ┌──────────────────────────────────────────────┐   │
│  │         Cloudflare R2 (Object Storage)        │   │
│  │  • media.synapsefeed.com  (custom domain CDN) │   │
│  │  • Article featured images                    │   │
│  │  • Author avatar photos                       │   │
│  │  • Partner logos                              │   │
│  │  • Zero egress fees                           │   │
│  └──────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────┘
```

### Vercel Configuration

- **Build command**: `next build --webpack`
- **Output**: Serverless functions + static CDN assets
- **Node version**: ≥ 20 (enforced in `package.json` `engines` field)
- **Analytics**: Vercel Web Analytics + Speed Insights enabled

### Cloudflare R2

Media files are served through a custom subdomain (`media.synapsefeed.com`) backed by Cloudflare's global CDN. This provides:
- Zero egress bandwidth costs
- Globally distributed image delivery
- S3-compatible upload API from the FastAPI backend

### Monitoring & Observability

| Tool | Monitors |
|---|---|
| Vercel Analytics | Page views, unique visitors, top pages |
| Vercel Speed Insights | LCP, FID, CLS, TTFB per real user |
| Google Analytics 4 | Deep audience analytics, events, conversions |
| Google Tag Manager | Centralised tag deployment without code changes |
| Console error logging | Server-side errors logged to Vercel runtime logs |

---

## 11. Environment Variables

Create a `.env.local` file in the project root:

```env
# ── Backend API ────────────────────────────────────────────────────────────────
# URL of the FastAPI backend (no trailing slash)
NEXT_PUBLIC_API_URL=http://localhost:8000

# ── Site ───────────────────────────────────────────────────────────────────────
# Public URL of the Next.js frontend (used for metadata canonical URLs & sitemap)
NEXT_PUBLIC_SITE_URL=https://synapsefeed.com

# ── Analytics ──────────────────────────────────────────────────────────────────
# Google Analytics 4 Measurement ID (optional)
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX

# Google Search Console site verification meta tag value (optional)
NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=XXXXXXXXXXXX
```

> **Note:** The GTM container ID and AdSense publisher ID are hardcoded in `app/layout.tsx`. Update these values directly if forking the project.

---

## 12. Local Development

### Prerequisites

- **Node.js** ≥ 20
- **npm** ≥ 10
- A running **FastAPI backend**

### Setup

```bash
# 1. Clone the repository
git clone https://github.com/your-username/synapse-feed-frontend.git
cd synapse-feed-frontend

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env.local
# Edit .env.local — set NEXT_PUBLIC_API_URL to your local FastAPI URL

# 4. Start the development server
npm run dev

# Open http://localhost:3000
```

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server (webpack) |
| `npm run dev:turbo` | Start development server with Turbopack (faster HMR) |
| `npm run build` | Production build |
| `npm start` | Start production server (after build) |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Auto-fix ESLint issues |
| `npm run type-check` | TypeScript type-check (no emit) |

### Project Conventions

- **Server Components by default** — only add `'use client'` when you need browser APIs, event listeners, or React hooks
- **Types in `lib/types/`** — all shared TypeScript interfaces live here, exported via `lib/types/index.ts`
- **API calls via `lib/api-client.ts`** — all public data fetching goes through the typed `publicApi` object
- **Admin API calls via `lib/admin-api.ts`** — admin endpoints use the `adminApi` object (requires Bearer token)
- **Route protection in two layers**: middleware (`proxy.ts`) + server-side layout check (for admin)

---

<div align="center">

Built with ❤️ using Next.js · Deployed on Vercel · Media served by Cloudflare R2

</div>
