# Estate_Sphere

Estate_Sphere is a comprehensive, full-stack real estate platform connecting property buyers, renters, property owners, and platform administrators. Built on the modern MERN stack (MongoDB, Express, React, Node.js), it offers property discovery, interactive listings, media management, appointment scheduling, buyer inquiries, real-time notification alerts, and administrative management.

---

## 👥 Contributors & Responsibilities

| Contributor | Primary Role | Responsibilities | Contact / GitHub |
| :--- | :--- | :--- | :--- |
| **Dhara Pansuriya** | **Backend Developer** | Server architecture, RESTful API design, database schemas & Mongoose models, JWT authentication, role authorization, Nodemailer integration, Cloudinary media upload, backend tests, and server documentation. | `dharapansuriya31@gmail.com`<br>[@Dhara-Pansuriya](https://github.com/Dhara-Pansuriya) |
| **Palak Modi** | **Frontend Developer** | React UI architecture, component design, responsive styling with Tailwind CSS, client-side routing, React Context state management, API services integration, frontend validation, client tests, and UI documentation. | `palak.m376@gmail.com`<br>[@Palak03-i](https://github.com/Palak03-i) |

---

## 🏗️ Project Architecture & Structure

```
Estate_Sphere/
├── backend/                        # Backend REST API (Node.js & Express)
│   ├── config/                     # Database & Cloudinary configurations
│   ├── controllers/                # Request handlers & business logic
│   ├── middleware/                 # Auth verification & file upload handlers
│   ├── models/                     # Mongoose schemas (User, Property, Appointment, etc.)
│   ├── routes/                     # Express API endpoint route definitions
│   ├── scripts/                    # Database seeding (e.g., createAdmin)
│   ├── tests/                      # Unit & integration tests (Node native test runner)
│   ├── utils/                      # Helper services (Email, Notifications)
│   ├── .env.example                # Sanitized backend environment template
│   ├── package.json                # Backend dependencies and scripts
│   ├── server.js                   # Main server application entrypoint
│   └── README.md                   # Backend documentation
├── frontend/                       # Frontend Web Application (React & Vite)
│   ├── public/                     # Static assets (favicons, SVG icons)
│   ├── src/
│   │   ├── api/                    # Axios HTTP client & centralized API service methods
│   │   ├── assets/                 # Images and illustrations
│   │   ├── components/             # Reusable UI components & modals
│   │   ├── context/                # React Contexts (Auth, Notifications, Wishlist)
│   │   ├── pages/                  # Application views (Home, PropertyDetails, Admin, Owner)
│   │   ├── tests/                  # Frontend contract verification tests
│   │   ├── App.jsx                 # Routing configuration
│   │   └── main.jsx                # Application root mount
│   ├── .env.example                # Sanitized frontend environment template
│   ├── package.json                # Frontend dependencies and scripts
│   ├── vite.config.js              # Vite bundler configuration
│   └── README.md                   # Frontend documentation
├── .gitignore                      # Workspace-wide git ignore rules
└── README.md                       # Complete project overview and setup guide
```

---

## 🛠️ Technology Stack

### Backend
- **Runtime:** Node.js (v18+) with native ES Modules
- **Framework:** Express.js 5
- **Database:** MongoDB via Mongoose 9
- **Authentication:** JSON Web Tokens (JWT) & BcryptJS
- **Media Uploads:** Multer & Cloudinary
- **Notifications:** Nodemailer (SMTP email) & In-App Alerts
- **Testing:** Native Node.js Test Runner (`node --test`)

### Frontend
- **Framework:** React 19
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS 4
- **Routing:** React Router DOM 7
- **Icons:** Lucide React
- **HTTP Client:** Axios with request interceptors

---

## 🚀 Getting Started

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher; tested on v24)
- [MongoDB](https://www.mongodb.com/) running locally on port 27017 or a MongoDB Atlas URI

---

### 2. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create your local environment configuration:
   ```bash
   cp .env.example .env
   ```
   *Edit `.env` to supply your MongoDB URI, JWT Secret, Cloudinary credentials, and SMTP email settings.*
4. (Optional) Seed an administrator account:
   ```bash
   node scripts/createAdmin.js
   ```
5. Run backend tests:
   ```bash
   npm test
   ```
6. Start the development server:
   ```bash
   npm run dev
   ```
   *The backend will be running at `http://localhost:5000`.*

---

### 3. Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create your local environment configuration:
   ```bash
   cp .env.example .env
   ```
   *Ensure `VITE_API_BASE_URL=http://localhost:5000/api` is configured.*
4. Run frontend tests:
   ```bash
   npm test
   ```
5. Start the frontend development server:
   ```bash
   npm run dev
   ```
   *The application will be accessible at `http://localhost:5173`.*

---

## 🧪 Testing

Both backend and frontend include standalone automated test suites:

- **Run Backend Tests:**
  ```bash
  cd backend && npm test
  ```
- **Run Frontend Tests:**
  ```bash
  cd frontend && npm test
  ```
- **Run Frontend Lint & Build Checks:**
  ```bash
  cd frontend && npm run lint && npm run build
  ```

---

## 🔑 Key Features & User Flows

1. **User Authentication & Profiles:**
   - Buyer, Renter, Owner, and Admin registration and authentication.
   - Profile updating and password recovery via secure email tokens.
2. **Property Browsing & Searching:**
   - Real-time filtering by location/city, property type, BHK layout, price range, and furnishing status.
   - Comprehensive property details with image galleries and amenity highlights.
3. **Owner Dashboard & Listing Management:**
   - Property listing creation with multi-image Cloudinary upload.
   - Edit, delete, and manage listing statuses (`pending`, `approved`, `sold`, `rented`).
4. **Appointment Scheduling:**
   - Request in-person property viewings with chosen date, time, and notes.
   - Owner appointment confirmation, completion, and cancellation management with real-time notification alerts.
5. **Buyer Inquiries:**
   - Direct question submission from prospective buyers to property owners.
   - Owner responses and inquiry tracking.
6. **Administrator Control Center:**
   - Review and approve/reject property submissions.
   - User account directory and role management.
   - Platform aggregate stats and monthly analytics generation.

---

## 📄 License
This project is developed for educational and real estate portfolio purposes under the ISC License.
