# MerchStore - E-Commerce Store

A responsive e-commerce storefront with a clean merchandising product grid (t-shirts, hoodies) and a dynamic admin panel. Built with **Next.js 16**, **TypeScript**, **Tailwind CSS**, **shadcn/ui**, and **Prisma ORM**.

## ✨ Features

### Storefront
- 🛍️ Product catalog grid with category filters
- 🎴 Product cards with hover fade transition (front/back view)
- 🔍 Product detail modal with image gallery
- 🎨 Variant selection (colors & sizes)
- 🛒 Shopping cart sidebar with quantity controls
- 💳 PayPal & Stripe checkout integration
- 📱 Fully responsive design (mobile-first)

### Admin Panel
- 📦 Product management (CRUD)
- 🏷️ Category management
- 🖼️ Product image management (front/back)
- 🎨 Variant management (colors, sizes, stock)
- ⚙️ Payment gateway configuration (Stripe & PayPal API keys/links)

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4 + shadcn/ui
- **Database**: Prisma ORM with SQLite
- **State Management**: Zustand
- **Animations**: Framer Motion
- **Icons**: Lucide React

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Bun (recommended) or npm

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/merch-store.git
cd merch-store

# Install dependencies
bun install

# Set up the database
bun run db:push

# Seed the database with sample data
bun run db:seed

# Start the development server
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
├── prisma/
│   └── schema.prisma        # Database schema
├── public/
│   └── products/            # Product images
├── src/
│   ├── app/
│   │   ├── api/             # API routes
│   │   │   ├── products/    # Products CRUD
│   │   │   ├── categories/  # Categories CRUD
│   │   │   ├── cart/        # Cart operations
│   │   │   └── payment-settings/ # Payment config
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx         # Main storefront page
│   ├── components/
│   │   ├── ui/              # shadcn/ui components
│   │   ├── admin-panel.tsx  # Admin dashboard
│   │   ├── cart-sidebar.tsx # Shopping cart
│   │   ├── product-card.tsx # Product card with hover effect
│   │   ├── product-detail.tsx # Product detail modal
│   │   ├── product-grid.tsx # Product grid layout
│   │   └── store-header.tsx # Navigation header
│   ├── lib/
│   │   ├── db.ts            # Prisma client
│   │   ├── store.ts         # Zustand cart store
│   │   └── utils.ts         # Utility functions
│   └── store/
│       └── cart-store.ts    # Cart state management
└── package.json
```

## 📝 License

MIT
