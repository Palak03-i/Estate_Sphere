# Estate_Sphere Frontend

Estate_Sphere Frontend is a modern, responsive single-page web application built with React 19, Vite, Tailwind CSS 4, and React Router 7. It provides an intuitive real estate portal interface for property buyers, renters, property owners, and platform administrators.

## Contributor
- **Lead Frontend Developer:** Palak Modi (`palak.m376@gmail.com`)
- **GitHub:** [Palak03-i](https://github.com/Palak03-i)

## Technology Stack
- **Framework:** React 19
- **Build Tool:** Vite 8
- **Routing:** React Router DOM 7
- **Styling:** Tailwind CSS 4
- **Icons:** Lucide React
- **HTTP Client:** Axios (configured with interceptors & JWT token handling)
- **Code Quality:** ESLint

## Features
- **User Interface & Experience:** Clean, responsive design for mobile, tablet, and desktop viewports.
- **Role-Based Portals:**
  - **Public / Buyer / Renter:** Property search, advanced filters (city, type, BHK, price), property details, wishlist management, inquiry modal, appointment scheduling.
  - **Property Owner:** Owner dashboard, property listings management (`MyProperties`), property creation & editing forms (`PropertyForm`) with image upload.
  - **Administrator:** Admin dashboard, property approval queue, user directory, inquiries overview, appointment management, and monthly performance analytics.
- **Authentication Pages:** Login, Register, Forgot Password, Reset Password, and Email Verification.
- **State Management:** React Context API for Authentication (`AuthContext`), Notifications (`NotificationContext`), and Wishlist (`WishlistContext`).
- **Resilient API Layer:** Axios client with automated Bearer token attachment and centralized API service functions.

## Setup Instructions

### 1. Prerequisites
- Node.js >= 18 (Tested on v24.19.0)
- Estate_Sphere Backend running on `http://localhost:5000`

### 2. Environment Setup
Copy the sample environment configuration:
```bash
cp .env.example .env
```
Default configuration:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### 3. Installation
```bash
npm install
```

### 4. Running Development Server
```bash
npm run dev
```
Default client port: `http://localhost:5173`

### 5. Production Build & Linting
```bash
npm run build
npm run lint
npm test
```
