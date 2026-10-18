import React, { useState, useRef, useEffect } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useNotifications } from '../context/NotificationContext';
import {
  Home,
  LogOut,
  User,
  PlusCircle,
  ShieldCheck,
  Heart,
  MessageSquare,
  CalendarClock,
  Bell,
  Users,
  Building2,
  BarChart3,
  Menu,
  X,
  ChevronDown,
  Sparkles,
  ExternalLink,
  Shield,
} from 'lucide-react';

const ROLE_BADGE_STYLES = {
  Admin: 'bg-purple-950/80 border-purple-800 text-purple-300',
  Owner: 'bg-emerald-950/80 border-emerald-800 text-emerald-300',
  Buyer: 'bg-blue-950/80 border-blue-800 text-blue-300',
  Renter: 'bg-cyan-950/80 border-cyan-800 text-cyan-300',
};

const Navbar = () => {
  const { user, logout } = useAuth();
  const { wishlistCount } = useWishlist();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();

  // Mobile menu and desktop profile dropdown state
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close menus automatically on route change
  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
  }, [location.pathname]);

  // Click outside listener for profile dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    setDropdownOpen(false);
    setMobileOpen(false);
    logout();
    navigate('/login');
  };

  // User initials helper
  const getInitials = (name) => {
    if (!name) return 'U';
    const parts = name.trim().split(' ').filter(Boolean);
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  };

  // NavLink active styling generator
  const getNavLinkClass = (roleTheme = 'blue') => {
    return ({ isActive }) => {
      const base =
        'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer';

      if (isActive) {
        if (roleTheme === 'purple') {
          return `${base} bg-purple-600/25 text-purple-300 border border-purple-500/40 shadow-sm`;
        }
        if (roleTheme === 'emerald') {
          return `${base} bg-emerald-600/25 text-emerald-300 border border-emerald-500/40 shadow-sm`;
        }
        return `${base} bg-blue-600/20 text-blue-400 border border-blue-500/30 shadow-sm`;
      }

      return `${base} text-gray-300 hover:text-white hover:bg-slate-800 border border-transparent`;
    };
  };

  const getMobileNavLinkClass = (roleTheme = 'blue') => {
    return ({ isActive }) => {
      const base =
        'flex items-center justify-between w-full px-4 py-2.5 rounded-xl text-sm font-semibold transition';

      if (isActive) {
        if (roleTheme === 'purple') {
          return `${base} bg-purple-950/80 text-purple-300 border border-purple-800`;
        }
        if (roleTheme === 'emerald') {
          return `${base} bg-emerald-950/80 text-emerald-300 border border-emerald-800`;
        }
        return `${base} bg-blue-950/80 text-blue-300 border border-blue-800`;
      }

      return `${base} text-gray-300 hover:text-white hover:bg-slate-800/80 border border-transparent`;
    };
  };

  return (
    <nav className="bg-slate-900/95 backdrop-blur-md text-white border-b border-slate-800 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* ====================================================
              BRAND LOGO
              ==================================================== */}
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="flex items-center gap-2 text-xl font-extrabold text-white tracking-tight hover:opacity-90 transition group"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-blue-900/40 group-hover:scale-105 transition-transform">
                <Home className="w-5 h-5" />
              </div>
              <span className="bg-gradient-to-r from-white via-gray-100 to-gray-300 bg-clip-text text-transparent">
                EstateSphere
              </span>
            </Link>

            {/* Desktop Browse Properties link for guests or buyers */}
            {!user && (
              <div className="hidden md:flex items-center ml-4 pl-4 border-l border-slate-800">
                <NavLink to="/properties" className={getNavLinkClass('blue')}>
                  <Building2 className="w-4 h-4 text-blue-400" />
                  <span>Properties</span>
                </NavLink>
              </div>
            )}
          </div>

          {/* ====================================================
              DESKTOP ROLE-BASED NAVIGATION
              ==================================================== */}
          <div className="hidden lg:flex items-center gap-1.5 xl:gap-2">
            {/* 1. GUEST DESKTOP */}
            {!user && (
              <div className="flex items-center gap-2">
                <NavLink to="/properties" className={getNavLinkClass('blue')}>
                  <span>Explore Listings</span>
                </NavLink>
              </div>
            )}

            {/* 2. BUYER & RENTER DESKTOP */}
            {user && (user.role === 'Buyer' || user.role === 'Renter') && (
              <>
                <NavLink to="/properties" className={getNavLinkClass('blue')}>
                  <Building2 className="w-4 h-4 text-blue-400" />
                  <span>Properties</span>
                </NavLink>

                <NavLink to="/wishlist" className={getNavLinkClass('blue')}>
                  <Heart className="w-4 h-4 text-rose-400 fill-rose-500/20" />
                  <span>Wishlist</span>
                  {wishlistCount > 0 && (
                    <span className="text-[10px] bg-rose-600 text-white font-bold px-1.5 py-0.2 rounded-full">
                      {wishlistCount}
                    </span>
                  )}
                </NavLink>

                <NavLink to="/inquiries" className={getNavLinkClass('blue')}>
                  <MessageSquare className="w-4 h-4 text-cyan-400" />
                  <span>My Inquiries</span>
                </NavLink>

                <NavLink to="/appointments" className={getNavLinkClass('blue')}>
                  <CalendarClock className="w-4 h-4 text-amber-400" />
                  <span>Appointments</span>
                </NavLink>
              </>
            )}

            {/* 3. OWNER DESKTOP */}
            {user && user.role === 'Owner' && (
              <>
                <NavLink to="/properties" className={getNavLinkClass('emerald')}>
                  <Building2 className="w-4 h-4 text-emerald-400" />
                  <span>Browse</span>
                </NavLink>

                <NavLink to="/owner/dashboard" className={getNavLinkClass('emerald')}>
                  <span>Dashboard</span>
                </NavLink>

                <NavLink to="/owner/properties" className={getNavLinkClass('emerald')}>
                  <span>My Properties</span>
                </NavLink>

                <NavLink to="/owner/inquiries" className={getNavLinkClass('emerald')}>
                  <MessageSquare className="w-4 h-4 text-cyan-400" />
                  <span>Inquiries</span>
                </NavLink>

                <NavLink to="/owner/appointments" className={getNavLinkClass('emerald')}>
                  <CalendarClock className="w-4 h-4 text-amber-400" />
                  <span>Appointments</span>
                </NavLink>

                <NavLink
                  to="/owner/properties/new"
                  className="flex items-center gap-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-xl shadow-md transition ml-1"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Add Property</span>
                </NavLink>
              </>
            )}

            {/* 4. ADMIN DESKTOP */}
            {user && user.role === 'Admin' && (
              <>
                <NavLink to="/admin/dashboard" className={getNavLinkClass('purple')}>
                  <ShieldCheck className="w-4 h-4 text-purple-400" />
                  <span>Dashboard</span>
                </NavLink>

                <NavLink to="/admin/users" className={getNavLinkClass('purple')}>
                  <Users className="w-3.5 h-3.5 text-blue-400" />
                  <span>Users</span>
                </NavLink>

                <NavLink to="/admin/properties" className={getNavLinkClass('purple')}>
                  <Building2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Properties</span>
                </NavLink>

                <NavLink to="/admin/inquiries" className={getNavLinkClass('purple')}>
                  <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Inquiries</span>
                </NavLink>

                <NavLink to="/admin/appointments" className={getNavLinkClass('purple')}>
                  <CalendarClock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Appointments</span>
                </NavLink>

                <NavLink to="/admin/analytics" className={getNavLinkClass('purple')}>
                  <BarChart3 className="w-3.5 h-3.5 text-purple-400" />
                  <span>Analytics</span>
                </NavLink>

                <NavLink to="/properties" className={getNavLinkClass('purple')}>
                  <ExternalLink className="w-3.5 h-3.5 text-gray-400" />
                  <span>Browse Site</span>
                </NavLink>
              </>
            )}
          </div>

          {/* ====================================================
              RIGHT ACTIONS: NOTIFICATIONS, PROFILE, AUTH
              ==================================================== */}
          <div className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <>
                {/* NOTIFICATION BELL */}
                <NavLink
                  to="/notifications"
                  className={({ isActive }) =>
                    `relative p-2 rounded-xl transition cursor-pointer border ${
                      isActive
                        ? 'bg-blue-600/20 border-blue-500/40 text-blue-400'
                        : 'border-slate-800 bg-slate-950/60 text-gray-300 hover:text-white hover:bg-slate-800'
                    }`
                  }
                  title="Notifications"
                >
                  <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[10px] font-extrabold px-1.5 py-0.2 rounded-full min-w-[18px] text-center border-2 border-slate-900 shadow-md animate-pulse">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </NavLink>

                {/* DESKTOP USER PROFILE DROPDOWN */}
                <div className="relative hidden sm:block" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setDropdownOpen((prev) => !prev)}
                    className="flex items-center gap-2.5 p-1.5 pr-2.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition cursor-pointer text-left group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-slate-800 to-slate-700 border border-slate-600 flex items-center justify-center font-bold text-xs text-white shadow-sm">
                      {getInitials(user.name)}
                    </div>
                    <div className="flex flex-col text-left">
                      <span className="text-xs font-bold text-white max-w-[110px] truncate leading-tight">
                        {user.name}
                      </span>
                      <span className="text-[10px] text-gray-400 font-medium">
                        {user.role}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-gray-400 group-hover:text-white transition-transform ${
                        dropdownOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {/* Dropdown Menu */}
                  {dropdownOpen && (
                    <div className="absolute right-0 mt-2 w-64 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-2 z-50 animate-in fade-in duration-150 space-y-1">
                      {/* User Information Header */}
                      <div className="px-3 py-2.5 bg-slate-950/80 rounded-xl border border-slate-800/80 mb-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white truncate">
                            {user.name}
                          </span>
                          <span
                            className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${
                              ROLE_BADGE_STYLES[user.role] ||
                              'bg-slate-800 border-slate-700 text-gray-300'
                            }`}
                          >
                            {user.role}
                          </span>
                        </div>
                        <div className="text-[11px] text-gray-400 truncate mt-0.5">
                          {user.email}
                        </div>
                      </div>

                      {/* Dropdown Links */}
                      <Link
                        to="/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-gray-200 hover:text-white hover:bg-slate-800 rounded-xl transition"
                      >
                        <User className="w-4 h-4 text-blue-400" />
                        <span>My Profile & Settings</span>
                      </Link>

                      {/* Role Quick Links */}
                      {user.role === 'Admin' && (
                        <Link
                          to="/admin/dashboard"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-gray-200 hover:text-white hover:bg-slate-800 rounded-xl transition"
                        >
                          <ShieldCheck className="w-4 h-4 text-purple-400" />
                          <span>Admin Control Panel</span>
                        </Link>
                      )}

                      {user.role === 'Owner' && (
                        <Link
                          to="/owner/dashboard"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-gray-200 hover:text-white hover:bg-slate-800 rounded-xl transition"
                        >
                          <Building2 className="w-4 h-4 text-emerald-400" />
                          <span>Owner Management Dashboard</span>
                        </Link>
                      )}

                      {(user.role === 'Buyer' || user.role === 'Renter') && (
                        <Link
                          to="/wishlist"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center justify-between px-3 py-2 text-xs font-medium text-gray-200 hover:text-white hover:bg-slate-800 rounded-xl transition"
                        >
                          <div className="flex items-center gap-2.5">
                            <Heart className="w-4 h-4 text-rose-400" />
                            <span>Saved Properties</span>
                          </div>
                          {wishlistCount > 0 && (
                            <span className="text-[10px] bg-rose-600 text-white font-bold px-1.5 py-0.2 rounded-full font-mono">
                              {wishlistCount}
                            </span>
                          )}
                        </Link>
                      )}

                      <div className="pt-1 border-t border-slate-800 mt-1">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 rounded-xl transition cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Mobile profile link quick trigger if dropdown hidden */}
                <Link
                  to="/profile"
                  className="sm:hidden p-2 text-gray-300 hover:text-white bg-slate-950 border border-slate-800 rounded-xl"
                  title="Profile"
                >
                  <User className="w-4 h-4 text-blue-400" />
                </Link>
              </>
            ) : (
              /* GUEST AUTH ACTIONS */
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/login"
                  className="text-xs font-bold text-gray-300 hover:text-white px-3.5 py-2 rounded-xl hover:bg-slate-800 transition"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl transition shadow-md shadow-blue-900/30"
                >
                  Sign up
                </Link>
              </div>
            )}

            {/* MOBILE HAMBURGER BUTTON */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-xl bg-slate-950 border border-slate-800 text-gray-300 hover:text-white hover:bg-slate-800 transition cursor-pointer"
              title="Toggle mobile menu"
            >
              {mobileOpen ? (
                <X className="w-5 h-5 text-gray-200" />
              ) : (
                <Menu className="w-5 h-5 text-gray-200" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ====================================================
          RESPONSIVE MOBILE NAVIGATION DRAWER
          ==================================================== */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-800 bg-slate-950/98 backdrop-blur-xl animate-in slide-in-from-top-2 duration-200">
          <div className="max-w-7xl mx-auto px-4 py-4 space-y-4 max-h-[85vh] overflow-y-auto">
            {/* 1. AUTHENTICATED USER PROFILE CARD */}
            {user && (
              <div className="p-3.5 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-sm text-white flex-shrink-0">
                    {getInitials(user.name)}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-white text-sm truncate">
                      {user.name}
                    </div>
                    <div className="text-xs text-gray-400 truncate">
                      {user.email}
                    </div>
                  </div>
                </div>

                <span
                  className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border flex-shrink-0 ${
                    ROLE_BADGE_STYLES[user.role] ||
                    'bg-slate-800 border-slate-700 text-gray-300'
                  }`}
                >
                  {user.role}
                </span>
              </div>
            )}

            {/* 2. ROLE SPECIFIC MOBILE LINKS */}
            <div className="space-y-1">
              {/* GUEST MOBILE LINKS */}
              {!user && (
                <>
                  <NavLink
                    to="/properties"
                    onClick={() => setMobileOpen(false)}
                    className={getMobileNavLinkClass('blue')}
                  >
                    <div className="flex items-center gap-2.5">
                      <Building2 className="w-4 h-4 text-blue-400" />
                      <span>Browse Properties</span>
                    </div>
                  </NavLink>
                </>
              )}

              {/* BUYER / RENTER MOBILE LINKS */}
              {user && (user.role === 'Buyer' || user.role === 'Renter') && (
                <>
                  <NavLink
                    to="/properties"
                    onClick={() => setMobileOpen(false)}
                    className={getMobileNavLinkClass('blue')}
                  >
                    <div className="flex items-center gap-2.5">
                      <Building2 className="w-4 h-4 text-blue-400" />
                      <span>Explore Properties</span>
                    </div>
                  </NavLink>

                  <NavLink
                    to="/wishlist"
                    onClick={() => setMobileOpen(false)}
                    className={getMobileNavLinkClass('blue')}
                  >
                    <div className="flex items-center gap-2.5">
                      <Heart className="w-4 h-4 text-rose-400" />
                      <span>My Wishlist</span>
                    </div>
                    {wishlistCount > 0 && (
                      <span className="text-xs bg-rose-600 text-white font-bold px-2 py-0.5 rounded-full">
                        {wishlistCount}
                      </span>
                    )}
                  </NavLink>

                  <NavLink
                    to="/inquiries"
                    onClick={() => setMobileOpen(false)}
                    className={getMobileNavLinkClass('blue')}
                  >
                    <div className="flex items-center gap-2.5">
                      <MessageSquare className="w-4 h-4 text-cyan-400" />
                      <span>My Inquiries</span>
                    </div>
                  </NavLink>

                  <NavLink
                    to="/appointments"
                    onClick={() => setMobileOpen(false)}
                    className={getMobileNavLinkClass('blue')}
                  >
                    <div className="flex items-center gap-2.5">
                      <CalendarClock className="w-4 h-4 text-amber-400" />
                      <span>My Appointments</span>
                    </div>
                  </NavLink>
                </>
              )}

              {/* OWNER MOBILE LINKS */}
              {user && user.role === 'Owner' && (
                <>
                  <NavLink
                    to="/owner/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className={getMobileNavLinkClass('emerald')}
                  >
                    <div className="flex items-center gap-2.5">
                      <Home className="w-4 h-4 text-emerald-400" />
                      <span>Owner Dashboard</span>
                    </div>
                  </NavLink>

                  <NavLink
                    to="/owner/properties"
                    onClick={() => setMobileOpen(false)}
                    className={getMobileNavLinkClass('emerald')}
                  >
                    <div className="flex items-center gap-2.5">
                      <Building2 className="w-4 h-4 text-emerald-400" />
                      <span>My Listed Properties</span>
                    </div>
                  </NavLink>

                  <NavLink
                    to="/owner/properties/new"
                    onClick={() => setMobileOpen(false)}
                    className={getMobileNavLinkClass('emerald')}
                  >
                    <div className="flex items-center gap-2.5">
                      <PlusCircle className="w-4 h-4 text-emerald-400" />
                      <span>Publish New Listing</span>
                    </div>
                  </NavLink>

                  <NavLink
                    to="/owner/inquiries"
                    onClick={() => setMobileOpen(false)}
                    className={getMobileNavLinkClass('emerald')}
                  >
                    <div className="flex items-center gap-2.5">
                      <MessageSquare className="w-4 h-4 text-cyan-400" />
                      <span>Received Inquiries</span>
                    </div>
                  </NavLink>

                  <NavLink
                    to="/owner/appointments"
                    onClick={() => setMobileOpen(false)}
                    className={getMobileNavLinkClass('emerald')}
                  >
                    <div className="flex items-center gap-2.5">
                      <CalendarClock className="w-4 h-4 text-amber-400" />
                      <span>Appointments & Tours</span>
                    </div>
                  </NavLink>

                  <NavLink
                    to="/properties"
                    onClick={() => setMobileOpen(false)}
                    className={getMobileNavLinkClass('emerald')}
                  >
                    <div className="flex items-center gap-2.5">
                      <Building2 className="w-4 h-4 text-gray-400" />
                      <span>Public Catalog</span>
                    </div>
                  </NavLink>
                </>
              )}

              {/* ADMIN MOBILE LINKS */}
              {user && user.role === 'Admin' && (
                <>
                  <NavLink
                    to="/admin/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className={getMobileNavLinkClass('purple')}
                  >
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-purple-400" />
                      <span>Admin Dashboard</span>
                    </div>
                  </NavLink>

                  <NavLink
                    to="/admin/users"
                    onClick={() => setMobileOpen(false)}
                    className={getMobileNavLinkClass('purple')}
                  >
                    <div className="flex items-center gap-2.5">
                      <Users className="w-4 h-4 text-blue-400" />
                      <span>User Management</span>
                    </div>
                  </NavLink>

                  <NavLink
                    to="/admin/properties"
                    onClick={() => setMobileOpen(false)}
                    className={getMobileNavLinkClass('purple')}
                  >
                    <div className="flex items-center gap-2.5">
                      <Building2 className="w-4 h-4 text-emerald-400" />
                      <span>Property Approvals</span>
                    </div>
                  </NavLink>

                  <NavLink
                    to="/admin/inquiries"
                    onClick={() => setMobileOpen(false)}
                    className={getMobileNavLinkClass('purple')}
                  >
                    <div className="flex items-center gap-2.5">
                      <MessageSquare className="w-4 h-4 text-cyan-400" />
                      <span>Inquiry Management</span>
                    </div>
                  </NavLink>

                  <NavLink
                    to="/admin/appointments"
                    onClick={() => setMobileOpen(false)}
                    className={getMobileNavLinkClass('purple')}
                  >
                    <div className="flex items-center gap-2.5">
                      <CalendarClock className="w-4 h-4 text-amber-400" />
                      <span>Appointment Management</span>
                    </div>
                  </NavLink>

                  <NavLink
                    to="/admin/analytics"
                    onClick={() => setMobileOpen(false)}
                    className={getMobileNavLinkClass('purple')}
                  >
                    <div className="flex items-center gap-2.5">
                      <BarChart3 className="w-4 h-4 text-purple-400" />
                      <span>Platform Analytics</span>
                    </div>
                  </NavLink>

                  <NavLink
                    to="/properties"
                    onClick={() => setMobileOpen(false)}
                    className={getMobileNavLinkClass('purple')}
                  >
                    <div className="flex items-center gap-2.5">
                      <ExternalLink className="w-4 h-4 text-gray-400" />
                      <span>Public Marketplace</span>
                    </div>
                  </NavLink>
                </>
              )}

              {/* COMMON AUTHENTICATED MOBILE LINKS */}
              {user && (
                <>
                  <div className="pt-2 pb-1 border-t border-slate-800 my-2" />

                  <NavLink
                    to="/notifications"
                    onClick={() => setMobileOpen(false)}
                    className={getMobileNavLinkClass('blue')}
                  >
                    <div className="flex items-center gap-2.5">
                      <Bell className="w-4 h-4 text-blue-400" />
                      <span>Notifications</span>
                    </div>
                    {unreadCount > 0 && (
                      <span className="text-xs bg-blue-600 text-white font-bold px-2 py-0.5 rounded-full">
                        {unreadCount}
                      </span>
                    )}
                  </NavLink>

                  <NavLink
                    to="/profile"
                    onClick={() => setMobileOpen(false)}
                    className={getMobileNavLinkClass('blue')}
                  >
                    <div className="flex items-center gap-2.5">
                      <User className="w-4 h-4 text-blue-400" />
                      <span>Profile & Account</span>
                    </div>
                  </NavLink>
                </>
              )}
            </div>

            {/* 3. MOBILE AUTH ACTIONS (LOGOUT OR LOGIN/SIGNUP) */}
            <div className="pt-3 border-t border-slate-800">
              {user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/60 text-rose-300 font-semibold rounded-xl text-sm transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out ({user.name})</span>
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center py-2.5 px-4 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl transition text-center"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl transition text-center shadow-md shadow-blue-900/40"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;