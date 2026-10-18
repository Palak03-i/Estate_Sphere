# Estate_Sphere Backend API

Estate_Sphere Backend is a robust RESTful API built with Node.js, Express, and MongoDB (Mongoose), providing property listing management, authentication, role-based access control, appointment booking, property inquiries, wishlist management, Cloudinary media uploads, automated email notifications, and administrative analytics.

## Contributor
- **Lead Backend Developer:** Dhara Pansuriya (`dharapansuriya31@gmail.com`)
- **GitHub:** [Dhara-Pansuriya](https://github.com/Dhara-Pansuriya)

## Technology Stack
- **Runtime:** Node.js (ES Modules)
- **Framework:** Express.js 5
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (JSON Web Tokens) & BcryptJS
- **File Uploads:** Multer & Cloudinary SDK
- **Email Service:** Nodemailer (SMTP)
- **Testing:** Native Node.js Test Runner (`node --test`)

## Features
- **Authentication & Security:** User registration, email verification token generation, login, password hashing, and forgot/reset password flows.
- **Role-Based Access Control (RBAC):** Distinct permission levels for Buyer, Renter, Owner, and Admin.
- **Property Management:** Complete CRUD endpoints, multi-image upload to Cloudinary, status workflows (`pending`, `approved`, `rejected`, `sold`, `rented`), and filtered search (by city, property type, BHK, price range, furnishing status).
- **Appointment Booking:** Scheduling property viewings, confirming appointments, tracking status (`pending`, `confirmed`, `completed`, `cancelled`), and cancellation reasons.
- **Inquiry Handling:** Buyer-to-owner property questions and responses.
- **Wishlist:** Saved properties per user.
- **Notifications:** In-app and transactional email notifications for appointments and inquiries.
- **Admin Dashboard & Analytics:** Platform-wide statistics, user management, property approvals, and monthly aggregated reporting.

## Setup Instructions

### 1. Prerequisites
- Node.js >= 18 (Tested on v24.19.0)
- MongoDB instance running locally (port 27017) or MongoDB Atlas URI

### 2. Environment Setup
Copy the sample environment file:
```bash
cp .env.example .env
```
Update the `.env` variables with your specific database and service credentials.

### 3. Installation
```bash
npm install
```

### 4. Running the Server
Development mode:
```bash
npm run dev
```
Production mode:
```bash
npm start
```
Default API port: `5000`

### 5. Running Backend Tests
```bash
npm test
```

## Seed Admin Account
To create an initial administrator account:
```bash
node scripts/createAdmin.js
```
