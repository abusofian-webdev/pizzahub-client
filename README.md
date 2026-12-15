# 🍕 PizzaHub — Full-Stack Pizza Ordering & Restaurant Management Client

**PizzaHub** is a role-based, responsive web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **ShadCN UI**. It connects customers, local pizzerias (vendors), and platform administrators in a streamlined food ordering and menu moderation ecosystem.

---

## 🌐 Live Demo & Repositories

- **Client Live URL:** `https://pizzahub-client.vercel.app` *(Update after deployment)*
- **Server API URL:** `http://localhost:8000` *(Update with production API URL)*
- **Client Repository:** [github.com/abusofian-webdev/pizzahub-client](https://github.com/abusofian-webdev/pizzahub-client)

---

## ✨ Key Features

### 🔐 Authentication & Role-Based Access Control
- **Better Auth Integration:** Supports Email/Password registration & login as well as **Google OAuth**.
- **Three Distinct Roles:** `Customer`, `Vendor`, and `Admin` with strict route protection and automatic role-based dashboard redirection.
- **Session Persistence & Security:** Reloading protected routes maintains user sessions seamlessly, and blocked users are automatically restricted from accessing the platform.

### 🧑‍💼 Customer Experience
- **Landing Page:** Hero banner, dynamically fetched Featured Menu Items (prioritizing Premium vendors), 6 Pizza Categories, *Why Choose PizzaHub*, and *How PizzaHub Works* sections powered by **Framer Motion**.
- **Browse Menu (`/menu`):** Publicly accessible catalog with real-time search by pizza name, category & location filtering, and ascending/descending price sorting.
- **Item Details & Ordering (`/menu/[id]`):** Multi-image gallery, vendor details, scheduled delivery date & address order form, and customer reviews & ratings.
- **Customer Dashboard (`/dashboard/customer`):** Order status overview chart (**Recharts**), live order timeline, pending order cancellation, saved favorites/wishlist, and profile management.

### 👨‍🍳 Vendor Operations
- **Vendor Dashboard (`/dashboard/vendor`):** Store performance metrics, active/total menu items, and order breakdown chart.
- **Menu Management:** Create new menu items with **ImgBB** image uploads (starting in `pending` status for admin approval), edit item details, toggle availability (`approved`/`inactive`), or delete items.
- **Subscription Tiers & Stripe Checkout:** Free tier (up to 3 active items) and **Premium** tier via **Stripe Checkout** for unlimited active menu items, a Premium badge, and homepage featured placement.
- **Order Processing:** Review incoming customer orders and accept or reject pending requests.

### 🛡️ Admin Moderation
- **Admin Dashboard (`/dashboard/admin`):** Platform-wide analytics across users, vendors, customers, menu items, and subscription transactions.
- **User Management:** Search users, filter by role, and block/unblock accounts.
- **Menu Moderation:** Approve, reject, deactivate, or delete vendor-submitted menu items.
- **Transactions Log:** Read-only audit view of vendor Stripe subscription payments.

### 🎨 UI & Theme
- **Custom Pizza Palette:** Warm Red, Burnt Orange, and Cream aesthetic with full **Light & Dark Mode** support.
- **Responsive Design:** Mobile-first layouts across smartphones, tablets, and desktops with loading skeletons, empty states, and toast notifications (**Sonner**).

---

## 🛠️ Tech Stack

- **Framework:** Next.js 16 (App Router) & React 19
- **Language:** TypeScript
- **Styling & UI:** Tailwind CSS v4, ShadCN UI, Lucide Icons, Framer Motion
- **Authentication:** Better Auth (`better-auth/react`)
- **HTTP Client:** Axios (with credential cookies)
- **Data Visualization:** Recharts
- **Notifications:** Sonner
- **Payments & Media:** Stripe Checkout & ImgBB Image Hosting
