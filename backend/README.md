# Synapse Feed Backend

> [!IMPORTANT]
> **Privacy Note:** This repository serves as technical documentation and architectural overview. The source code is private for proprietary reasons. This component mirrors the structure and configuration of the production system.

---

<div align="center">


<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=700&size=32&duration=3000&pause=1000&color=009688&center=true&vCenter=true&width=600&lines=Synapse+Feed+Backend;Production-Ready+REST+API;Built+with+FastAPI+%2B+PostgreSQL" alt="Typing SVG" />

<br/>

![FastAPI](https://img.shields.io/badge/FastAPI-0.115.5-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.12-3776AB?style=for-the-badge&logo=python&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-7-DC382D?style=for-the-badge&logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Containerised-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Cloudflare](https://img.shields.io/badge/Cloudflare_R2-Storage-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)
![Alembic](https://img.shields.io/badge/Alembic-Migrations-6DB33F?style=for-the-badge&logoColor=white)

<br/>

> **A high-performance, production-grade headless CMS backend** powering a full-stack content platform.  
> Architected for scalability, security, and developer experience — from JWT auth flows to Redis-backed rate limiting.

<br/>

[![Architecture](#-architecture) •
[Database Schema](#-database-schema) •
[API Reference](#-api-endpoints) •
[Security](#-security--authentication) •
[Quick Start](#-quick-start)]

</div>

---

## 🧭 What Is This?

**Synapse Feed Backend** is the server-side engine for a modern content platform. It exposes a versioned REST API (`/api/v1`) consumed by a Next.js frontend, and handles everything from multi-role authentication and article management to newsletter delivery and cloud media storage.

This project was built to be **production-ready from day one** — with real infrastructure concerns addressed: connection pooling, container health probes, rate limiting with graceful fallback, and a structured email provider abstraction layer.

### Key Decisions & Engineering Highlights

| Decision | Rationale |
|---|---|
| **FastAPI + SQLModel** | Type-safe from schema to DB — one model powers both Pydantic validation and SQLAlchemy ORM |
| **UUID primary keys** | Prevents enumeration attacks and works across distributed systems |
| **Alembic migrations** | Schema changes are version-controlled and reversible |
| **Redis-backed rate limiting with memory fallback** | Never crashes if Redis is unavailable; production rate limiting degrades gracefully |
| **Provider adapter pattern for email** | Swapping from Brevo to SendGrid is a one-line config change |
| **Non-root Docker user** | Container security best practice — app runs as `appuser` (UID 1000) |
| **DB connection pool pre-ping + recycle** | Eliminates stale-connection errors in long-running production deployments |
| **Scoped JWT tokens** | Login tokens, verification tokens, and reset tokens each carry a `scope` claim, preventing token reuse across flows |

---

## ✨ Feature Set

<table>
<tr>
<td width="50%">

### 🔐 Auth & Identity
- JWT ****** Password Flow)
- bcrypt password hashing with per-user salt
- Email verification (required before first login)
- Secure password reset with short-lived tokens
- Three-tier RBAC: `registered_user` · `admin` · `super_admin`
- Token enumeration prevention (always 202 on sensitive endpoints)

</td>
<td width="50%">

### 📝 Content Management
- Full article CRUD with draft/publish lifecycle
- Hierarchical categories (self-referencing tree)
- Many-to-many tag system
- Author profiles linked to user accounts
- Rich JSON body (Tiptap-compatible)
- SEO metadata + structured review data per article

</td>
</tr>
<tr>
<td width="50%">

### 👥 User Interactions
- Like / unlike articles (toggle)
- Save / unsave bookmarks (toggle)
- Comments with moderation flags
- Per-article stats (likes, saves, comment count)
- Saved articles feed per user

</td>
<td width="50%">

### 📰 Newsletter System
- Subscribe / reactivate / unsubscribe flows
- One-click unsubscribe via secure token (no login needed)
- Synced to Brevo contact lists
- Brevo webhook handler (unsubscribe, bounce, spam)
- Admin panel with bulk sync utility

</td>
</tr>
<tr>
<td width="50%">

### 🖼️ Media Management
- Upload to Cloudflare R2 (S3-compatible)
- MIME-type validation via `python-magic` (not just extension)
- 10 MB upload limit
- Admin UUID embedded in filename (audit trail)
- Directory traversal attack prevention on delete

</td>
<td width="50%">

### ⚡ Infrastructure
- Redis-backed rate limiting (fixed-window, per-IP)
- In-memory fallback if Redis is unavailable
- Kubernetes liveness + readiness probes
- `/metrics` endpoint (connection pool + process stats)
- Structured logging; SQL query logging only in DEBUG mode
- Uvicorn worker auto-restart after 1 000 requests (memory leak guard)

</td>
</tr>
</table>

---

## 🏗️ Architecture

```
┌───────────────────────────────────────────────────────────────────────┐
│                        Client / CDN / Frontend                        │
│                          (Next.js  ·  Port 3000)                      │
└────────────────────────────────┬──────────────────────────────────────┘
                                 │  HTTPS  ·  REST
                                 ▼
┌───────────────────────────────────────────────────────────────────────┐
│                    FastAPI  ·  Uvicorn  ·  Port 8000                  │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐  │
│  │                       Middleware Stack                          │  │
│  │   CORS Middleware  →  SlowAPI Rate Limiter  →  API Router       │  │
│  └─────────────────────────────────────────────────────────────────┘  │
│                                                                       │
│  ┌──────────────────┐   ┌─────────────────┐   ┌──────────────────┐   │
│  │   /api/v1/auth   │   │  /api/v1/admin  │   │  Public Routes   │   │
│  │   /api/v1/users  │   │  (RBAC guarded) │   │  (no auth)       │   │
│  │   /api/v1/article│   └─────────────────┘   └──────────────────┘   │
│  │   /api/v1/comment│                                                 │
│  │   /api/v1/media  │   ┌─────────────────┐   ┌──────────────────┐   │
│  │   /api/v1/newslttr   │  Core Services  │   │  Email Adapter   │   │
│  └──────────────────┘   │  security.py    │   │  (Brevo / SMTP)  │   │
│                          │  limiter.py     │   └──────────────────┘   │
│                          │  storage.py     │                          │
│                          └─────────────────┘                          │
└───────┬─────────────────────┬──────────────────────┬─────────────────┘
        │                     │                      │
        ▼                     ▼                      ▼
┌──────────────┐    ┌──────────────────┐    ┌────────────────────┐
│  PostgreSQL  │    │     Redis        │    │   Cloudflare R2    │
│  Port 5432   │    │  Port 6379       │    │   (S3-compatible)  │
│              │    │                  │    │                    │
│  Primary     │    │  Rate limiting   │    │  uploads/          │
│  datastore   │    │  (fixed-window,  │    │  avatars/          │
│              │    │   per-IP)        │    │                    │
│  pool_size=20│    │  128 MB max      │    │  MIME-validated    │
│  max_ovfl=30 │    │  LRU eviction    │    │  10 MB limit       │
└──────────────┘    └──────────────────┘    └────────────────────┘
                                                      │
                                                      ▼
                                            ┌────────────────────┐
                                            │  Brevo (Email SaaS)│
                                            │                    │
                                            │  Transactional     │
                                            │  Newsletter lists  │
                                            │  Webhooks          │
                                            └────────────────────┘
```

### Request Lifecycle

```
Incoming HTTP Request
        │
        ├──► CORS check  ─────────────────────────────► 403 if origin not allowed
        │
        ├──► Rate limiter (Redis / memory)  ──────────► 429 Too Many Requests
        │
        ├──► Public route?  ──────────────────────────► Handler directly
        │
        └──► Protected route
                  │
                  ├──► Extract Bearer token  ──────────► 401 if missing
                  ├──► Verify JWT + scope  ────────────► 401 if invalid/expired
                  ├──► Load user from DB  ─────────────► 401 if not found
                  ├──► Check role (admin/super_admin)  ► 403 if insufficient
                  │
                  └──► Business logic → DB session → JSON response
```

---

## 🗄️ Database Schema

All tables inherit a `BaseModel` providing `id` (UUID v4), `created_at`, and `updated_at` timestamps.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│  user                            │  author_profile                            │
│  ────────────────────────────    │  ──────────────────────────────────────    │
│  id              UUID PK         │  id              UUID PK                   │
│  username        str  UNIQUE     │  user_id         FK → user  (1:1)          │
│  email           str  UNIQUE     │  name            str                       │
│  hashed_password str             │  slug            str  UNIQUE               │
│  avatar_url      str?            │  bio             str?                      │
│  bio             str?            │  avatar_url      str?                      │
│  role            enum ─────────────────────────────────────┐                 │
│  is_active       bool            │                         │ 1:N to articles  │
│  is_verified     bool            │                         │                  │
│  email_verification_token  str?  │                         ▼                  │
│  email_verif_token_expires dt?   │  article                                   │
│  verif_emails_sent_count   int   │  ──────────────────────────────────────    │
│  password_reset_token      str?  │  id               UUID PK                  │
│  password_reset_expires    dt?   │  title            str                      │
└──────────────────────────────────┘  slug             str  UNIQUE              │
                                      excerpt          str?                     │
         role enum values:            body             JSON  (Tiptap)           │
         ┌─────────────────────┐      cover_image_url str?                      │
         │ registered_user     │      status          enum (draft|published)    │
         │ admin               │      is_featured     bool                      │
         │ super_admin         │      is_sponsored    bool                      │
         └─────────────────────┘      is_affiliate    bool                      │
                                      seo_data        JSON?                     │
                                      review_data     JSON?                     │
                                      author_profile_id  FK → author_profile    │
                                      category_id        FK → category          │
                                   ──────────────────────────────────────       │

┌─────────────────────────────┐   ┌─────────────────────────────────────────┐
│  category                   │   │  tag                                    │
│  ───────────────────────    │   │  ───────────────────────────────────    │
│  id        UUID PK          │   │  id     UUID PK                         │
│  name      str              │   │  name   str                             │
│  slug      str  UNIQUE      │   │  slug   str  UNIQUE                     │
│  description str?           │   └─────────────────────────────────────────┘
│  parent_id FK → self (tree) │
└─────────────────────────────┘         M2M link tables
                                   ┌──────────────────────────────┐
┌─────────────────────────────┐    │  article_tag_link            │
│  comment                    │    │  article_id  PK, FK          │
│  ───────────────────────    │    │  tag_id      PK, FK          │
│  id         UUID PK         │    └──────────────────────────────┘
│  content    TEXT            │    ┌──────────────────────────────┐
│  is_reported bool           │    │  user_saved_article_link     │
│  article_id FK              │    │  user_id    PK, FK           │
│  user_id    FK (ON DELETE   │    │  article_id PK, FK           │
│             CASCADE)        │    └──────────────────────────────┘
└─────────────────────────────┘    ┌──────────────────────────────┐
                                   │  user_liked_article_link     │
┌─────────────────────────────┐    │  user_id    PK, FK           │
│  newsletter_subscription    │    │  article_id PK, FK           │
│  ───────────────────────    │    └──────────────────────────────┘
│  id                UUID PK  │
│  email             UNIQUE   │   ┌──────────────────────────────────────────┐
│  is_active         bool     │   │  partner                                 │
│  unsubscribe_token UNIQUE   │   │  ──────────────────────────────────────  │
│  source            str?     │   │  id            UUID PK                   │
│  synced_to_provider bool    │   │  name          str                       │
└─────────────────────────────┘   │  logo_url      str                       │
                                  │  website_url   str?                      │
┌──────────────────────────────┐  │  is_general    bool  (homepage ribbon)   │
│  page                        │  │  category_id   FK → category             │
│  ────────────────────────    │  │  display_order int                       │
│  id              UUID PK     │  └──────────────────────────────────────────┘
│  title           str         │
│  slug            UNIQUE      │  ┌──────────────────────────────────────────┐
│  content         JSON        │  │  site_settings  (single-row config)      │
│  is_published    bool        │  │  ──────────────────────────────────────  │
│  seo_title       str?        │  │  site_name, site_description, logo_url   │
│  seo_description str?        │  │  footer_links     JSON []                │
└──────────────────────────────┘  │  social_links     JSON {}                │
                                  │  monetization_settings  JSON {}          │
                                  │  seo_settings           JSON {}          │
                                  │  integration_settings   JSON {}          │
                                  │  featured_category_id   FK → category    │
                                  └──────────────────────────────────────────┘
```

---

## 🔌 API Endpoints

> Interactive docs available at `/docs` (Swagger UI) and `/redoc`

### 🔐 Authentication  `/api/v1/auth`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/register` | Public | Create account → sends verification email |
| `POST` | `/login` | Public | OAuth2 password flow → returns JWT |
| `GET` | `/me` | 🔑 User | Current user profile + newsletter status |
| `GET` | `/verify-email/{token}` | Public | Confirm email address from link |
| `POST` | `/resend-verification` | Public | Re-send verification email (rate-limited) |
| `POST` | `/forgot-password` | Public | Request reset email (always 202 — no enumeration) |
| `POST` | `/reset-password` | Public | Set new password with one-time token |

### 👤 User Profile  `/api/v1/users`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/me/saved-articles` | 🔑 User | Paginated list of bookmarked articles |
| `PUT` | `/me` | 🔑 User | Update username, bio, avatar URL |
| `PUT` | `/me/avatar` | 🔑 User | Upload new avatar image |

### 📄 Article Interactions  `/api/v1/articles`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/{id}/user-status` | 🔑 User | `{is_liked, is_saved}` for current user |
| `POST` | `/{id}/like` | 🔑 User | Toggle like (idempotent) |
| `POST` | `/{id}/save` | 🔑 User | Toggle bookmark (idempotent) |
| `GET` | `/{id}/stats` | Public | `{like_count, save_count, comment_count}` |

### 💬 Comments  `/api/v1/comments`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/` | 🔑 User | Post a comment on an article |
| `DELETE` | `/{id}` | 🔑 User / 🛡️ Admin | Delete own comment or any as admin |

### 📰 Newsletter  `/api/v1/newsletter`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/subscribe` | Public | Subscribe / reactivate |
| `GET` | `/unsubscribe/{token}` | Public | One-click unsubscribe via token |
| `POST` | `/webhooks/brevo` | Signed | Handle Brevo events (unsubscribe, bounce, spam) |
| `GET` | `/subscribers` | 🛡️ Admin | List subscribers (paginated) |
| `GET` | `/subscribers/stats` | 🛡️ Admin | Total / active / synced counts |
| `PUT` | `/subscribers/{id}` | 🛡️ Admin | Toggle active status |
| `DELETE` | `/subscribers/{id}` | 🛡️ Admin | Hard delete + remove from Brevo |
| `POST` | `/subscribers/sync-all` | 🛡️ Admin | Bulk sync unsynced subscribers to Brevo |

### 🖼️ Media  `/api/v1/media`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/upload/image` | 🛡️ Admin | Upload JPEG/PNG/GIF/WebP to R2 (max 10 MB) |
| `GET` | `/files` | 🛡️ Admin | List objects by prefix (`uploads/`, `avatars/`) |
| `GET` | `/info/{path}` | 🛡️ Admin | Object metadata (size, type, modified) |
| `DELETE` | `/{path}` | 🛡️ Admin | Delete object (traversal-safe) |

### 🌐 Public Content  (no prefix)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/homepage-data` | Optimised single-call for full homepage payload |
| `GET` | `/articles` | Paginated published articles |
| `GET` | `/articles/{slug}` | Single article by slug |
| `GET` | `/articles/search` | Full-text search |
| `GET` | `/categories` | All categories |
| `GET` | `/categories/{slug}` | Category + articles |
| `GET` | `/tags` | All tags |
| `GET` | `/tags/{slug}` | Tag + articles |
| `GET` | `/authors` | All author profiles |
| `GET` | `/authors/{slug}` | Author + articles |
| `GET` | `/partners` | Partners (general + category-filtered) |
| `GET` | `/pages/{slug}` | Dynamic pages (Privacy, Terms, etc.) |
| `GET` | `/site-settings` | Global site config |

### 🛡️ Admin Panel  `/api/v1/admin`

Full CRUD for all content entities plus user management:

| Resource | Role Required |
|---|---|
| Articles (draft/publish) | Admin |
| Categories (nested tree) | Admin |
| Tags | Admin |
| Author Profiles | Admin |
| Partners (general + category) | Admin |
| Dynamic Pages | Admin |
| Comments (moderation) | Admin |
| Newsletter subscribers | Admin |
| Users (roles, status) | Super Admin |
| Site Settings | Super Admin |
| Dashboard stats | Admin |

### 🩺 Health & Observability

| Endpoint | Purpose |
|----------|---------|
| `GET /health` | DB + rate limiter status |
| `GET /health/ready` | Readiness probe (503 if unhealthy) |
| `GET /health/live` | Liveness probe (always 200 if running) |
| `GET /metrics` | DB pool stats + process memory/CPU |

---

## 🔒 Security & Authentication

### JWT Flow

```
POST /api/v1/auth/login
  Body: username=<email>&******   (OAuth2 form)

  ┌─────────────────────────────────────────────────────────┐
  │  Lookup user by email  →  verify bcrypt hash            │
  │  Check is_active AND is_verified                        │
  │  Sign JWT:  { sub: username, scope: "access_token" }    │
  │  HS256, SECRET_KEY, configurable expiry (default 24 h)  │
  └─────────────────────────────────────────────────────────┘

  → 200 { "access_token": "<jwt>", "token_type": "bearer" }

Protected endpoints:
  Authorization: ******
```

### Token Scopes

Each token type carries a `scope` claim that is validated independently:

| Scope | Issued by | Used for |
|---|---|---|
| `access_token` | `/auth/login` | All authenticated API calls |
| `email_verification` | Registration / resend | Email verification only |
| `password_reset` | Forgot-password flow | Password reset only |

### RBAC Dependency Injection

```python
# FastAPI dependencies — each endpoint declares its own guard:

CurrentUser           # any authenticated user
CurrentAdminUser      # role ∈ {admin, super_admin}
CurrentSuperAdminUser # role == super_admin
```

### Security Checklist

- ✅ bcrypt password hashing with unique salt per user
- ✅ Scoped JWT tokens (no cross-flow reuse)
- ✅ Email verification required before login
- ✅ Always-202 on sensitive endpoints (prevents enumeration)
- ✅ One-time-use password reset tokens with 1-hour expiry
- ✅ MIME-type validation via `python-magic` on uploads
- ✅ Filename includes uploader ID (audit trail)
- ✅ Directory traversal prevention on file delete
- ✅ Non-root Docker user (`appuser`, UID 1000)
- ✅ Parameterised SQL queries (SQLModel/SQLAlchemy ORM)
- ✅ CORS strict origin allowlist

---

## ⚡ Rate Limiting

Implemented with **SlowAPI** (fixed-window, keyed by remote IP).

**Storage backends:**
- **Redis** (production) — distributed, survives restarts
- **In-memory** (fallback) — automatic if Redis is unreachable, no crash

| Endpoint Group | Default | Env Override |
|---|---|---|
| Login | 10 / min | `RATE_LIMIT_LOGIN` |
| Register | 5 / min | `RATE_LIMIT_REGISTER` |
| Password reset | 5 / min | `RATE_LIMIT_PASSWORD_RESET` |
| Email verification | 5 / min | `RATE_LIMIT_VERIFY_EMAIL` |
| Comments | 20 / min | `RATE_LIMIT_COMMENT` |
| Newsletter | 10 / min | `RATE_LIMIT_NEWSLETTER` |
| Search | 60 / min | `RATE_LIMIT_SEARCH` |
| Default (all others) | 200 / min | `RATE_LIMIT_DEFAULT` |

---

## 📧 Email System

Built on a **provider adapter pattern** — swap email vendors without changing business logic.

```python
# app/services/email/  ← abstraction layer
#   base.py            ← abstract EmailProvider interface
#   brevo.py           ← Brevo (Sendinblue) implementation

provider = get_email_provider()          # resolves from EMAIL_PROVIDER env var
await provider.send_verification_email(...)
await provider.add_subscriber(email)
await provider.verify_webhook_signature(payload, signature)
```

**Transactional emails sent:**

| Trigger | Email |
|---|---|
| User registers | Email verification link |
| Email verified | Welcome email |
| Password reset requested | Reset link (1-hour expiry) |

**Newsletter pipeline:**
1. Subscriber created in local DB with a unique `unsubscribe_token`
2. Synced to Brevo contact list via API
3. Unsubscribe events handled by both: direct link (`/newsletter/unsubscribe/{token}`) and Brevo webhook (bounce, spam, manual unsubscribe) — keeping both systems in sync

---

## ��️ Project Structure

```
aperture-ai-backend/
│
├── app/
│   ├── main.py                     # App factory, middleware, health routes
│   ├── db.py                       # Engine config, connection pool, session dep
│   │
│   ├── api/
│   │   ├── deps.py                 # Auth dependencies (CurrentUser, CurrentAdminUser…)
│   │   └── v1/
│   │       ├── api.py              # Master router
│   │       └── endpoints/
│   │           ├── auth.py         # Registration, login, verify, reset
│   │           ├── users.py        # Profile management
│   │           ├── articles.py     # Like / save / stats
│   │           ├── comments.py     # Comment CRUD
│   │           ├── newsletter.py   # Subscribe, unsubscribe, webhook, admin
│   │           ├── media.py        # R2 upload / list / delete
│   │           ├── admin.py        # Full admin CRUD panel
│   │           └── public_content.py  # Public read-only routes
│   │
│   ├── core/
│   │   ├── config.py               # Pydantic settings (reads .env)
│   │   ├── security.py             # JWT creation/verify, bcrypt
│   │   ├── limiter.py              # SlowAPI setup, limit constants
│   │   ├── email.py                # Email helper wrappers
│   │   ├── email_utils.py          # Token generators, expiry helpers
│   │   ├── storage.py              # boto3 S3 client (Cloudflare R2)
│   │   └── utils.py                # Slugify, image validation
│   │
│   ├── models/
│   │   ├── base.py                 # BaseModel: id (UUID), created_at, updated_at
│   │   ├── user_models.py          # User, AuthorProfile
│   │   ├── content_models.py       # Article, Category, Tag, Comment, Partner, Page
│   │   ├── newsletter_models.py    # NewsletterSubscription
│   │   ├── settings_models.py      # SiteSettings (single-row config table)
│   │   └── link_models.py          # M2M join tables
│   │
│   ├── schemas/                    # Pydantic v2 request/response models
│   │   ├── user_schemas.py
│   │   ├── token_schemas.py
│   │   ├── article_schemas.py
│   │   ├── comment_schemas.py
│   │   ├── newsletter_schemas.py
│   │   ├── partner_schemas.py
│   │   ├── public_schemas.py
│   │   └── admin_schemas.py
│   │
│   └── services/
│       └── email/                  # Provider adapter (Brevo implementation)
│
├── alembic/
│   └── versions/                   # 14 migration files covering full schema history
│
├── scripts/
│   ├── seed.py                     # Super admin seeder
│   ├── fix_existing_data.py        # Data repair utilities
│   └── test_email_*.py             # Email config test scripts
│
├── Dockerfile                      # Multi-stage, non-root, migration-on-start
├── docker-compose.yml              # PostgreSQL 16 + Redis 7 + Backend
├── requirements.txt
├── alembic.ini
└── .env.example
```

---

## 🐳 Infrastructure & Deployment

### Docker Compose Stack

```yaml
# Three services, health-check gated startup:
#
#   db    → postgres:16-alpine   (port 5433, volume: postgres_data)
#   redis → redis:7-alpine       (port 6379, 128 MB LRU, appendonly)
#   backend → ./Dockerfile       (port 8000, waits for db + redis healthy)
```

```bash
docker compose up --build
# → runs `alembic upgrade head` then starts Uvicorn
```

### Database Connection Pool

```python
create_engine(
    DATABASE_URL,
    pool_size=20,       # permanent connections
    max_overflow=30,    # burst capacity  (total max: 50)
    pool_pre_ping=True, # test before use
    pool_recycle=3600,  # recycle hourly
    pool_timeout=30,    # max wait seconds
)
```

### Kubernetes Probes

```yaml
livenessProbe:
  httpGet: { path: /health/live, port: 8000 }
  initialDelaySeconds: 10
  periodSeconds: 30

readinessProbe:
  httpGet: { path: /health/ready, port: 8000 }
  initialDelaySeconds: 15
  periodSeconds: 10
```

---

## 🚀 Quick Start

### Docker Compose (recommended)

```bash
git clone https://github.com/your-username/synapse-feed-backend.git
cd synapse-feed-backend

cp .env.example .env
# Minimum required: set SECRET_KEY and email credentials

# Generate a secure key:
openssl rand -hex 32   # → paste as SECRET_KEY in .env

docker compose up --build
```

The API is live at **http://localhost:8000**  
Swagger UI: **http://localhost:8000/docs**

### Local Python

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt

cp .env.example .env   # configure DATABASE_URL, SECRET_KEY, email

alembic upgrade head            # run migrations
python scripts/seed.py          # create super admin
uvicorn app.main:app --reload   # start dev server
```

**Default dev credentials** (seed script):
- Email: `admin@synapsefeed.com`
- Password: `password123`

---

## ⚙️ Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `DATABASE_URL` | ✅ | — | `postgresql://user:pass@host:port/db` |
| `SECRET_KEY` | ✅ | — | JWT signing key (`openssl rand -hex 32`) |
| `R2_BUCKET_NAME` | ✅ | — | Cloudflare R2 bucket |
| `R2_ACCOUNT_ID` | ✅ | — | Cloudflare account ID |
| `R2_ACCESS_KEY_ID` | ✅ | — | R2 access key |
| `R2_SECRET_ACCESS_KEY` | ✅ | — | R2 secret key |
| `R2_PUBLIC_URL` | ✅ | — | Public base URL for media |
| `MAIL_SERVER` | ✅ | — | SMTP host |
| `MAIL_USERNAME` | ✅ | — | SMTP username |
| `MAIL_PASSWORD` | ✅ | — | SMTP password |
| `MAIL_FROM` | ✅ | — | Sender email |
| `MAIL_PORT` | ✅ | — | SMTP port (587) |
| `REDIS_URL` | No | `None` | Falls back to in-memory rate limiting |
| `FRONTEND_URL` | No | `http://localhost:3000` | Used in email links |
| `BACKEND_CORS_ORIGINS` | No | `http://localhost:3000` | Comma-separated CORS origins |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | No | `1440` | JWT expiry (24 h) |
| `EMAIL_PROVIDER` | No | `brevo` | Email provider (`brevo`) |
| `BREVO_API_KEY` | No | — | Brevo API key |
| `BREVO_NEWSLETTER_LIST_ID` | No | — | Brevo list ID for subscribers |
| `DEBUG` | No | `False` | Enables SQL query logging |

See `.env.example` for the full list including rate limit overrides.

---

## 📦 Tech Stack

| Layer | Technology | Version |
|---|---|---|
| Framework | FastAPI | 0.115.5 |
| ASGI Server | Uvicorn | 0.32.0 |
| Data validation | Pydantic v2 | 2.9.2 |
| ORM + schema | SQLModel | 0.0.22 |
| Database | PostgreSQL | 16 |
| Migrations | Alembic | 1.13.3 |
| Caching / Rate limiting | Redis | 7 |
| Rate limiter | SlowAPI | 0.1.9 |
| Authentication | python-jose (JWT) + bcrypt | 3.3.0 / 4.2.0 |
| Email provider | Brevo SDK (sib-api-v3-sdk) | ≥ 7.6.0 |
| Object storage | boto3 (S3 / Cloudflare R2) | 1.35.60 |
| Image processing | Pillow + python-magic | 11.0.0 / 0.4.27 |
| Process monitoring | psutil | 6.1.0 |
| Containerisation | Docker + Docker Compose | — |

---

<div align="center">

**Built end-to-end as a production system — auth, content, media, email, and infrastructure all production-hardened.**

</div>
