# URBAN THREAD

### Premium Minimalist Fashion E-Commerce Platform

**URBAN THREAD** is a full-stack fashion e-commerce web application built around contemporary fashion, minimalist aesthetics, and a seamless online shopping experience.

The platform combines a responsive React storefront, Firebase authentication, Cloud Firestore order management, and an integrated AI shopping assistant called **THREAD AI**.

---

## Project Overview

URBAN THREAD is designed to provide customers with a modern online shopping experience for fashion and lifestyle products.

The application includes product collections, individual product pages, product variants, shopping cart management, customer authentication, Cash on Delivery checkout, and persistent order history.

The project also features THREAD AI, an integrated assistant that supports product discovery, fashion guidance, store-related questions, and general knowledge conversations when the Gemini API is available.

**Project Category:** Full-Stack E-Commerce Website

**Brand:** URBAN THREAD

**Industry:** Fashion and Lifestyle

**Payment Method:** Cash on Delivery

**Current Status:** Development paused

---

## Features

### 1. Modern E-Commerce Storefront

- Responsive homepage and storefront layout.
- Premium minimalist interface.
- Dedicated men's and women's collections.
- Accessories and lifestyle product categories.
- Product listing and detail pages.
- Product images and colour variants.
- Available sizes and product pricing.
- Product navigation and discovery.
- Shopping cart and quantity management.

### 2. Product Categories

The catalogue includes products across the following categories:

- Men's Collection
- Women's Collection
- Shoes
- Watches
- Eyewear
- Bags and Backpacks
- Perfumes and Fragrances
- Everyday Accessories

The catalogue contains 37 regular customer-facing products and 2 testing-only products excluded from normal storefront listings.

### 3. Customer Authentication

Integrated with Firebase Authentication.

- Email and password registration.
- Email and password login.
- Google sign-in.
- Email verification support.
- Customer logout.
- Authenticated customer sessions.

### 4. Shopping Cart and Checkout

- Add products to the shopping cart.
- Update product quantities.
- Review selected products.
- Automatic subtotal calculation.
- Shipping cost calculation.
- Automatic tax calculation.
- Shipping and delivery information.
- Cash on Delivery checkout.
- Order confirmation.

**Checkout configuration:**

| Setting | Value |
|---|---:|
| Payment method | Cash on Delivery |
| Tax | 8% |
| Free shipping threshold | ₹15,000 |
| Return period | 30 days |

### 5. Order Management

- Firestore-backed order persistence.
- Customer-specific order history.
- Order details and product information.
- Order status information.
- Persistent orders across page refreshes.
- Customer ownership restrictions through Firestore security rules.

### 6. THREAD AI

THREAD AI is the integrated AI shopping assistant.

Its capabilities include:

- Product discovery and recommendations.
- Catalogue-based product filtering.
- Fashion education and styling guidance.
- Clothing and style comparisons.
- Store policy assistance.
- General knowledge questions when Gemini is available.
- Multi-turn conversational context.
- Deterministic fallback responses for supported questions.
- Rate-limit handling and circuit-breaker protection.

The assistant connects to Google's Gemini API through the Express backend.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| React 19 | Frontend development |
| TypeScript | Type-safe application code |
| Vite 8 | Development server and build tooling |
| Tailwind CSS v4 | Styling and responsive layouts |
| Node.js | Backend runtime |
| Express | Backend API |
| Firebase Authentication | Customer authentication |
| Cloud Firestore | Persistent application data |
| Google Gemini API | THREAD AI integration |
| Lucide React | Interface icons |

---

## Project Structure

The repository is organised into design references, frontend source code, product assets, backend functionality, Firebase configuration, and project documentation.

```text
URBAN-THREAD/
│
├── design/
│   ├── URBAN_THREAD___Accessories_Hub.html
│   ├── URBAN_THREAD___Bags___Backpacks.html
│   ├── URBAN_THREAD___Create_Account.html
│   ├── URBAN_THREAD___Everyday_Accessories.html
│   ├── URBAN_THREAD___Eyewear.html
│   ├── URBAN_THREAD___Homepage.html
│   ├── URBAN_THREAD___Men_s_Collection.html
│   ├── URBAN_THREAD___My_Account.html
│   ├── URBAN_THREAD___Perfumes___Fragrances.html
│   ├── URBAN_THREAD___Product_Details.html
│   ├── URBAN_THREAD___Product_Listing.html
│   ├── URBAN_THREAD___Shoes_Collection.html
│   ├── URBAN_THREAD___Shopping_Cart.html
│   ├── URBAN_THREAD___Sign_In.html
│   ├── URBAN_THREAD___Watches.html
│   ├── URBAN_THREAD___Women_s_Collection.html
│   └── prompt.txt
│
├── src/
│   │
│   ├── assets/
│   │   └── images/
│   │       ├── URBAN_THREAD_recovered_images/
│   │       └── Product image assets
│   │
│   ├── components/
│   │   ├── CartDrawer.tsx
│   │   ├── ErrorBoundary.tsx
│   │   ├── ImageWithFallback.tsx
│   │   ├── Layout.tsx
│   │   ├── ProductCard.tsx
│   │   ├── Reveal.tsx
│   │   └── ThreadAI.tsx
│   │
│   ├── context/
│   │   └── StoreContext.tsx
│   │
│   ├── data/
│   │   ├── catalog.ts
│   │   └── catalogMetadata.ts
│   │
│   ├── lib/
│   │   ├── assistantFilters.ts
│   │   ├── firebase.ts
│   │   └── firestoreStore.ts
│   │
│   ├── pages/
│   │   ├── AccessoriesHubPage.tsx
│   │   ├── AccountPage.tsx
│   │   ├── AuthPages.tsx
│   │   ├── DepartmentCollectionPage.tsx
│   │   ├── HomePage.tsx
│   │   ├── ProductDetailsPage.tsx
│   │   ├── ProductListingPage.tsx
│   │   └── ShoppingCartPage.tsx
│   │
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
│
├── .env.example
├── .gitignore
├── bun.lock
├── eslint.config.js
├── firebase-applet-config.json
├── firebase-blueprint.json
├── firestore.rules
├── index.html
├── metadata.json
├── package.json
├── security_spec.md
├── server.ts
├── tsconfig.json
├── vite.config.ts
│
└── README.md
```

### Design References

The `design/` directory contains HTML design exports for the main storefront pages and product categories.

These files serve as design references for the URBAN THREAD interface.

### Product Assets

The `src/assets/images/` directory contains product images, including recovered local assets and product-specific image variants.

### Frontend Source

The `src/` directory contains the React application, reusable UI components, application state, catalogue metadata, Firebase utilities, and individual storefront pages.

### Backend

`server.ts` contains the Express backend, including the THREAD AI API integration and server-side application functionality.

### Firebase and Security

- `firebase-applet-config.json` and `firebase-blueprint.json` contain project-related Firebase configuration or blueprint information.
- `firestore.rules` contains Firestore security rules.
- `security_spec.md` documents security-related project requirements.

---

## Getting Started

### Prerequisites

- Node.js and npm.
- Access to the GitHub repository.
- A configured Firebase project.
- A Gemini API key for Gemini-powered THREAD AI functionality.

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Project

```bash
cd YOUR_PROJECT_DIRECTORY
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Use `.env.example` as the starting reference for local environment configuration.

Configure the variables required by the application.

The backend uses:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Firebase configuration must use the exact variable names expected by the existing Firebase implementation.

Never commit private API keys, service-account credentials, or environment files containing secrets.

### 5. Start the Development Server

```bash
npm run dev
```

Open the local URL displayed in the terminal.

---

## Build and Verification

### TypeScript Verification

```bash
npx tsc --noEmit
```

### Production Build

```bash
npm run build
```

### Code Linting

```bash
npm run lint
```

Run the commands supported by the scripts defined in `package.json`.

---

## Firebase Integration

Firebase provides authentication and persistent application data.

### Firebase Authentication

Supported authentication methods:

- Email and password.
- Google sign-in.
- Email verification.

### Cloud Firestore

Firestore provides persistent storage for customer orders and order history.

Security rules restrict access to customer-owned records and enforce order validation.

---

## THREAD AI Architecture

THREAD AI is integrated into the storefront through a frontend chat component and a backend API.

| File | Responsibility |
|---|---|
| `src/components/ThreadAI.tsx` | Chat interface |
| `server.ts` | Backend AI endpoint and Gemini integration |
| `src/lib/assistantFilters.ts` | Shared assistant filtering and classification logic |

The Gemini integration uses:

- Gemini Helium model.
- Stateless interactions.
- Controlled request timeouts.
- Automatic continuation disabled.
- Rate-limit handling.
- Circuit-breaker protection.
- Structured product-discovery responses.
- Plain-text general knowledge and fashion education responses.

Deterministic functionality supports selected store and fashion queries without requiring every interaction to use Gemini.

---

## Current Limitations

### Online Payments

Online payment gateway integration has not been implemented. Checkout currently supports Cash on Delivery.

### Gemini API Usage

THREAD AI depends on Gemini API availability for general-purpose AI responses.

The Gemini Free Tier has daily usage limits. General-purpose responses may become temporarily unavailable when the available quota is exhausted.

### Phone-Based Multi-Factor Authentication

Mandatory SMS-based multi-factor authentication has been postponed.

### Testing Products

Two testing-only products remain available for QA purposes but are excluded from normal customer-facing listings.

### External Service Configuration

Firebase and Gemini functionality require their respective project configurations and credentials.

---

## Security Considerations

- Keep API keys outside version control.
- Do not commit `.env` or `.env.local`.
- Never expose private Firebase service-account credentials.
- Maintain restrictive Firestore security rules.
- Validate protected operations on the backend.
- Use environment-based configuration for external services.

---

## Future Development

Potential future improvements include:

- Online payment gateway integration.
- Additional products and catalogue categories.
- Further THREAD AI improvements.
- Additional automated testing.
- Accessibility enhancements.
- Further performance optimisation.

---

## Project Status

The core URBAN THREAD e-commerce application has been developed with:

- Responsive storefront.
- Product catalogue and product details.
- Customer authentication.
- Shopping cart.
- COD checkout.
- Firestore-backed order management.
- THREAD AI integration.

The latest project updates have been pushed to GitHub.

**Current Status: Development Paused**

---

## Project Information

| Detail | Information |
|---|---|
| Project | URBAN THREAD |
| Category | Fashion E-Commerce |
| Frontend | React + TypeScript + Vite |
| Styling | Tailwind CSS v4 |
| Backend | Node.js + Express |
| Authentication | Firebase Authentication |
| Database | Cloud Firestore |
| AI Integration | Google Gemini API |
| Payment | Cash on Delivery |

---

## Author

**Saurav Suvarna**

Project: URBAN THREAD — Premium Minimalist Fashion E-Commerce Platform

**Technologies:** React, TypeScript, Vite, Tailwind CSS, Express, Firebase and Google Gemini API.

---

### URBAN THREAD

**Minimal Style. Modern Identity.**
