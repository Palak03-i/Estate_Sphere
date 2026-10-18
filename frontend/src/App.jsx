import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
} from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import { WishlistProvider } from './context/WishlistContext';
import { NotificationProvider } from './context/NotificationContext';

import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import Home from './pages/Home';
import PropertyDetails from './pages/PropertyDetails';
import Wishlist from './pages/Wishlist';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import VerifyEmail from './pages/VerifyEmail';

// Owner Pages
import OwnerDashboard from './pages/owner/OwnerDashboard';
import MyProperties from './pages/owner/MyProperties';
import PropertyForm from './pages/owner/PropertyForm';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminProperties from './pages/admin/AdminProperties';
import AdminInquiries from './pages/admin/AdminInquiries';
import AdminAppointments from './pages/admin/AdminAppointments';
import AdminAnalytics from './pages/admin/AdminAnalytics';

// Shared Protected Pages
import Inquiries from './pages/Inquiries';
import Appointments from './pages/Appointments';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';


function App() {
  return (
    <AuthProvider>
      <WishlistProvider>
        <NotificationProvider>
          <Router>
            <div className="min-h-screen bg-slate-950 text-gray-100 flex flex-col font-sans overflow-x-hidden">

              {/* Navbar */}
              <Navbar />

          <main className="flex-1">
            <Routes>

              {/* ==================================================
                  PUBLIC ROUTES
                  ================================================== */}

              {/* Home / Property Listings */}
              <Route
                path="/"
                element={<Home />}
              />
              <Route
                path="/properties"
                element={<Home />}
              />

              {/* Property Details */}
              <Route
                path="/properties/:id"
                element={<PropertyDetails />}
              />
              <Route
                path="/property/:id"
                element={<PropertyDetails />}
              />

              {/* Login */}
              <Route
                path="/login"
                element={<Login />}
              />

              {/* Register */}
              <Route
                path="/register"
                element={<Register />}
              />

              {/* Forgot Password */}
              <Route
                path="/forgot-password"
                element={<ForgotPassword />}
              />

              {/* Reset Password */}
              <Route
                path="/reset-password/:resetToken"
                element={<ResetPassword />}
              />

              {/* Email Verification */}
              <Route
                path="/verify-email/:verificationToken"
                element={<VerifyEmail />}
              />

              {/* ==================================================
                  BUYER / RENTER PROTECTED ROUTES
                  ================================================== */}
              <Route
                element={
                  <ProtectedRoute allowedRoles={['Buyer', 'Renter']} />
                }
              >
                <Route
                  path="/wishlist"
                  element={<Wishlist />}
                />
                <Route
                  path="/appointments"
                  element={<Appointments />}
                />
                <Route
                  path="/buyer/appointments"
                  element={<Appointments />}
                />
              </Route>

              {/* ==================================================
                  OWNER PROTECTED ROUTES
                  ================================================== */}
              <Route
                element={
                  <ProtectedRoute allowedRoles={['Owner']} />
                }
              >
                <Route
                  path="/owner/dashboard"
                  element={<OwnerDashboard />}
                />
                <Route
                  path="/owner/properties"
                  element={<MyProperties />}
                />
                <Route
                  path="/owner/properties/new"
                  element={<PropertyForm mode="create" />}
                />
                <Route
                  path="/owner/add-property"
                  element={<PropertyForm mode="create" />}
                />
                <Route
                  path="/owner/properties/:id/edit"
                  element={<PropertyForm mode="edit" />}
                />
                <Route
                  path="/owner/edit-property/:id"
                  element={<PropertyForm mode="edit" />}
                />
                <Route
                  path="/owner/appointments"
                  element={<Appointments />}
                />
              </Route>

              {/* ==================================================
                  INQUIRIES PROTECTED ROUTES (Buyer, Renter, Owner)
                  ================================================== */}
              <Route
                element={
                  <ProtectedRoute allowedRoles={['Buyer', 'Renter', 'Owner']} />
                }
              >
                <Route
                  path="/inquiries"
                  element={<Inquiries />}
                />
                <Route
                  path="/buyer/inquiries"
                  element={<Inquiries />}
                />
                <Route
                  path="/owner/inquiries"
                  element={<Inquiries />}
                />
              </Route>

              {/* ==================================================
                  ADMIN PROTECTED ROUTES
                  ================================================== */}

              <Route
                element={
                  <ProtectedRoute allowedRoles={['Admin']} />
                }
              >
                <Route
                  path="/admin/dashboard"
                  element={<AdminDashboard />}
                />
                <Route
                  path="/admin/users"
                  element={<AdminUsers />}
                />
                <Route
                  path="/admin/properties"
                  element={<AdminProperties />}
                />
                <Route
                  path="/admin/inquiries"
                  element={<AdminInquiries />}
                />
                <Route
                  path="/admin/appointments"
                  element={<AdminAppointments />}
                />
                <Route
                  path="/admin/analytics"
                  element={<AdminAnalytics />}
                />
              </Route>

              {/* ==================================================
                  ALL-ROLES PROTECTED ROUTES (Notifications, Profile)
                  ================================================== */}
              <Route
                element={
                  <ProtectedRoute
                    allowedRoles={['Buyer', 'Renter', 'Owner', 'Admin']}
                  />
                }
              >
                <Route
                  path="/notifications"
                  element={<Notifications />}
                />
                <Route
                  path="/profile"
                  element={<Profile />}
                />
              </Route>

            </Routes>
          </main>

        </div>
      </Router>
        </NotificationProvider>
      </WishlistProvider>
    </AuthProvider>
  );
}

export default App;