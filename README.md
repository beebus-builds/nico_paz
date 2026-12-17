<div align="center">

# Nico Paz — Tienda Oficial · Official Store

**The official store of Nicolás "Nico" Paz — Argentina's No. 10 playmaker.**
_Jerseys, training gear, signed collectibles and Argentine culture, in English & Español._ 🇦🇷

[![Live Site](https://img.shields.io/badge/🌐_Live_Site-nico--paz.vercel.app-75AADB?style=for-the-badge)](https://nico-paz-bibash-poudel-s-projects.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16.5-black?style=for-the-badge&logo=nextdotjs)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)](https://react.dev)
[![PostgreSQL](https://img.shields.io/badge/Neon_PostgreSQL-00E5FF?style=for-the-badge&logo=postgresql)](https://neon.tech)
[![Tailwind](https://img.shields.io/badge/Tailwind_CSS-3-38BDF8?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com)

**[Visit the store →](https://nico-paz-bibash-poudel-s-projects.vercel.app)** · [Story](https://nico-paz-bibash-poudel-s-projects.vercel.app/en/story) · [Culture](https://nico-paz-bibash-poudel-s-projects.vercel.app/en/culture) · [Blog](https://nico-paz-bibash-poudel-s-projects.vercel.app/en/blog) · [Gallery](https://nico-paz-bibash-poudel-s-projects.vercel.app/en/gallery)

</div>

---

> _"Ponerse la celeste y blanca no se explica, se siente."_
> _Wearing the sky blue and white can't be explained — it has to be felt._

## ✨ Features

### Storefront
- **Multi-page, bilingual site** — every page in **English (`/en`) and Español (`/es`)** with a navbar language switcher and browser-language redirect
- **Full ecommerce** — catalog with category filters, product pages, cart, checkout (mock payment), order confirmation with a trackable order number
- **Real-time delivery location** — customers drop their GPS pin at checkout (Geolocation API + live Google Maps embed, **no API key**), address auto-fills via reverse geocoding
- **Lead generation** — newsletter capture in the footer, homepage band, blog posts and product pages, plus shareable redirect links (`/jersey`, `/camiseta`, `/ofertas`…)
- **Floating WhatsApp button** — topic-based chat panel (orders, sizing, signed items, sponsorship, press…) that deep-links to the team's WhatsApp with a pre-written message
- **⚽ Match Day Mode** — fixture countdown on the home page; on match day the site flips to a matchday banner with an **auto-active discount code** that checkout validates and applies
- **🔮 Score predictions** — fans lock a score before kickoff (in the countdown band), admin resolves it after the final whistle, exact calls win a discount code; public leaderboard with masked emails
- **✍️ Jersey personalization** — print your own name & number on jerseys (+$15) with live preview; personalization flows through cart, checkout and the admin order view
- **📜 QR certificates of authenticity** — signed items get a numbered certificate with a **public QR verification page** (`/cert/NP-…`) buyers can scan
- **🌎 La Hinchada Global** — anonymous, city-level fan stats aggregated from real orders (pins are never exposed)
- **📸 Fan Wall** (`/hinchada`) — fans upload photos wearing their kit (Vercel Blob), admin moderates, approved photos go public with name/city credit
- **🔔 Restock alerts** — fans subscribe to out-of-stock products and get emailed automatically the moment stock is restored
- **📦 Order tracking** (`/track`) — public status timeline by order number + email (items only — never address or GPS data)
- **🏆 La Cancha 10 loyalty** — 1 pt/$1 auto-awarded on every order; tiers Barrio → Cancha → Club → Ídolo with perks; fans check their status by email (no login)
- **🤝 Referrals ("Traé a un Amigo")** — deterministic referral codes, `?ref=` attribution on leads & orders, +50/+25 loyalty-point rewards, public top-hincha leaderboard
- **🎁 Gift cards** (`/gift-cards`) — purchase, share via WhatsApp, redeem (partially) at checkout with atomic server-side balance deduction
- **🧉 Culture bundles** — grouped products with bundle pricing (El Ritual del Mate, Modo Entrenamiento), bundle lines in the cart with −X% badges, cross-sell strips on product pages
- **⏱️ Limited drops** — products locked behind a countdown + early-access waitlist; one-click "notify waitlist" emails everyone when the drop releases
- **💬 Bilingual chat assistant** — floating "Preguntale a Nico" widget (rule-based, EN/ES, no API costs) that answers order status, shipping, sizes, signed items, prices and the next match, escalating to WhatsApp when stuck
- **📱 Installable PWA + push** — web manifest, generated icons, offline-capable service worker and **web-push notifications** (opt-in banner; admin broadcasts drops/restocks/match day)

### Pages
| Page | What it is |
|---|---|
| 🏠 Home | Hero, explore hub, featured products, quick-answer facts, shop |
| 📖 Story | Career timeline — Tenerife → Real Madrid → La Albiceleste → Serie A |
| 🎭 Culture | Mate, asado, tango & fútbol — the Argentine way |
| 🖼️ Gallery | Real Nico Paz photos (2026 World Cup) |
| 📰 Blog & News | Team stories with scheduled/draft publishing |
| ❓ FAQ | Bilingual Q&A with FAQ schema |
| ✉️ Contact | Form that lands in the admin inbox (+ optional email alerts) |

### Admin backend (`/admin`) 🔐
Password-protected management dashboard for Nico Paz's team:
- **Products** — create / edit / delete with **image upload to Vercel Blob**, per-product *personalizable* toggle and restock-waitlist badge
- **Matches** — fixture manager (opponent, competition, kickoff, venue, home/away, discount code & %) driving the home-page countdown and matchday discounts, plus one-click **prediction resolve** after the final whistle
- **Certificates** — issue / revoke / restore QR authenticity certificates per product, with copy-link and QR preview
- **Gift Cards** — full ledger (issued / redeemed / expired / void) with void & restore
- **Bundles** — bilingual bundle builder (items picker, story EN/ES, discount %, hide/show)
- **Drops** — schedule limited drops per product, watch waitlist growth, **notify** everyone in one click
- **Fan Photos** — UGC moderation queue (approve / reject) + full photo library
- **Analytics** — revenue & 14-day chart, top products, lead sources, top cities, referrer leaderboard, loyalty/gift-card/drop/prediction/certificate pulse, **matchday-code redemptions** and a **push-notification sender**
- **Blog Posts** — bilingual editor, drafts & scheduled publishing, featured posts
- **Messages** — contact-form inbox
- **Orders** — full order list with status workflow (Pending → Confirmed → Shipped → Delivered)
- **Leads** — captured emails with one-click **CSV export**

### SEO · AEO · GEO
- Per-locale metadata, canonicals & **hreflang** (en/es/x-default)
- Schema.org JSON-LD: `Person`, `OnlineStore`, `Product`, `BlogPosting`, `FAQPage`, `BreadcrumbList`
- Auto-generated `sitemap.xml` + `robots.txt`, AI-ready `llms.txt`
- SSG product/blog pages with `generateStaticParams` + `generateMetadata`

## 🧱 Stack

| Layer | Tech |
|---|---|
| Framework | **Next.js 16.5** (App Router, React 19, Turbopack) |
| Backend | Next.js Route Handlers (`app/api/*`) — no separate server |
| Database | **Neon PostgreSQL** (`pg`) — products, posts, orders, messages, leads, carts |
| Styling | Tailwind CSS 3 — celeste/blanco identity, Sol de Mayo, fileteado porteño |
| Images | Vercel Blob uploads + Wikimedia Commons photography |
| Email | Gmail SMTP via nodemailer (App Password) |
| Hosting | Vercel (GitHub-connected, auto-deploys on push) |

## 🚀 Run locally

```bash
npm install
npm run dev        # http://localhost:3000 (redirects to /en or /es)
```

Create a `.env` file:

```env
DATABASE_URL=postgresql://user:pass@host/db?sslmode=require   # Neon connection string
ADMIN_PASSWORD=change-me                                    # admin dashboard password
NEXT_PUBLIC_WHATSAPP_NUMBER=5491123456789                   # manager WhatsApp (digits only)

# Optional — activates contact email notifications:
GMAIL_USER=your.store@gmail.com
GMAIL_APP_PASSWORD=xxxx-xxxx-xxxx-xxxx                      # Google App Password
CONTACT_NOTIFY_EMAIL=you@example.com
```

Database migrations (idempotent):

```bash
npm run db:migrate         # relational schema + legacy data import
npm run db:personalize     # mark jersey products as personalizable
npm run db:bundles         # seed the two culture bundles (idempotent)
npm run icons:generate     # regenerate PWA icons from the SVG emblem
npm run vapid:generate     # generate web-push VAPID keys into .env
```

## 🗂️ Project structure

```
app/
├── [lang]/                 # localized routes (en/es)
│   ├── page.jsx            # home
│   ├── story/ culture/ faq/ gallery/ blog/ contact/
│   ├── shop/ product/[id]/
│   ├── cart/ checkout/ admin/ (+ login)
│   └── layout.jsx          # root layout per locale (metadata, fonts, schema)
├── api/                    # backend route handlers
│   ├── products/ posts/ orders/ cart/ leads/ contact/ messages/ blob/ admin/
├── sitemap.js · robots.js
lib/
├── db.js                   # Neon pool + relational schema
├── products.js · blog.js · messages.js · leads.js
├── auth.js                 # admin cookie auth
├── email.js                # Gmail SMTP notifications
└── i18n/dictionaries.js    # every string, EN + ES
components/                 # Navbar, Footer, WhatsAppButton, forms…
data/                       # seed catalog & posts (imported into Neon on first run)
public/images/              # player & product photography (credited in footer)
```

## 🗄️ Data model (Neon)

`products` (incl. `personalizable`) · `posts` (EN/ES title/excerpt/body, status, publish date) · `orders` (items + customer incl. GPS location as JSONB) · `messages` · `leads` · `carts` + `cart_items` (line-keyed, with per-line `personalization` + bundle discount JSONB) · `matches` (fixtures + matchday discount) · `certificates` (QR authenticity, active/revoked) · `restock_alerts` · `loyalty` (points/tiers) · `referrals` (codes, attribution, rewards) · `gift_cards` (balances, void) · `bundles` (items JSONB, EN/ES story, discount) · `drops` + `drop_waitlist` · `predictions` (scores, results, reward codes) · `fan_photos` (moderation status) · `push_subscriptions` (web-push endpoints)

## 📸 Photo credits

Real photography, freely licensed via **Wikimedia Commons** (full attribution in the site footer):

- **Nico Paz match photos** — Bryan Berlin / WikiPortraits, CC BY-SA 4.0
- **Home jersey** — Ministerio de Cultura de la Nación, CC BY-SA 2.0
- **Away jersey (2026 alternate kit)** — Fernando Martello, CC BY-SA 4.0
- **Training action** — mlsz.hu, Attribution
- **Match ball** — Daniel Lobo, CC BY 2.0

## 🌐 Deploy

Push to `main` → Vercel auto-builds. Required env vars on Vercel: `DATABASE_URL`, `ADMIN_PASSWORD`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, `BLOB_READ_WRITE_TOKEN` (auto-provisioned when the Blob store is linked). Optional: `GMAIL_USER` + `GMAIL_APP_PASSWORD` (restock/drop emails), `VAPID_PUBLIC_KEY` + `VAPID_PRIVATE_KEY` (web push — run `npm run vapid:generate` locally, then copy both into Vercel).

---

<div align="center">

**¡Vamos Argentina! · ¡Vamos Paz!** 🇦🇷

Built with Next.js 16 + Neon PostgreSQL — _codeado con pasión, de Argentina para el mundo._

</div>
