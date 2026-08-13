# 🛒 Ecommerce — SaudiSouq

**A Modern E-commerce Marketplace Platform for the Saudi Market**

[![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-saudisouq.vercel.app-6366F1?style=flat-square)](https://saudisouq.vercel.app)

---

## 📋 Overview

**SaudiSouq** is an e-commerce marketplace platform built for the Saudi market, developed with Next.js, TypeScript, and Supabase. Built and maintained by **[Codesudio](https://www.codesudio.com)**.

---

## 🧱 Tech Stack

| Layer | Technology |
|:---|:---|
| Framework | Next.js |
| Language | TypeScript |
| Backend / Database | Supabase (Postgres, Auth, Storage) |
| Fonts | [Geist](https://vercel.com/font) via `next/font` |
| Hosting | Vercel |

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/pkmbilal/ecommerce.git
cd ecommerce
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

### 4. Run database migrations

Migrations are located in `supabase/migrations`. Apply them via the Supabase CLI:

```bash
supabase db push
```

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the result. 🎉

You can start editing the page by modifying `app/page.tsx` — the page auto-updates as you edit.

---

## 🧪 Testing

```bash
npm run test
```

Test suites are located in the `tests/` directory.

---

## 🖼️ Screenshots

> Add real screenshots by placing image files in `public/screenshots/` and referencing them below.

```markdown
![Storefront](public/screenshots/storefront.png)
![Product Page](public/screenshots/product-page.png)
```

---

## 📁 Project Structure

```
ecommerce/
├── app/                    # Next.js App Router pages
├── components/             # Reusable UI components
├── docs/                   # Project documentation
├── lib/                    # Utility functions
├── public/                 # Static assets
├── scripts/                # Utility/maintenance scripts
├── supabase/migrations/    # Database migrations
└── tests/                  # Test suites
```

---

## ☁️ Deployment

This project is deployed on **[Vercel](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme)**.

Live at → **[saudisouq.vercel.app](https://saudisouq.vercel.app)**

For more on deploying Next.js apps, see the [official deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying).

---

## 📚 Learn More

- [Next.js Documentation](https://nextjs.org/docs) — learn about Next.js features and API
- [Learn Next.js](https://nextjs.org/learn) — an interactive Next.js tutorial

---

## 🏗️ Built & Maintained by

### [Codesudio](https://www.codesudio.com)
**Custom Software Development • Jubail, Saudi Arabia**

[![Website](https://img.shields.io/badge/🌐_Website-codesudio.com-2ea44f?style=for-the-badge)](https://www.codesudio.com)

© 2026 Codesudio. All rights reserved.
