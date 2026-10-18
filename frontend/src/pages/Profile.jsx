import React, { useEffect, useState } from 'react';
import {
  User,
  Mail,
  Phone,
  Shield,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Lock,
  Eye,
  EyeOff,
  Save,
  RotateCcw,
  Loader2,
  Check,
  X,
  KeyRound,
  BadgeCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getUserProfile, updateUserProfile } from '../api/services';

const ROLE_BADGES = {
  Buyer: {
    bg: 'bg-blue-950/80',
    border: 'border-blue-800',
    text: 'text-blue-400',
  },
  Renter: {
    bg: 'bg-cyan-950/80',
    border: 'border-cyan-800',
    text: 'text-cyan-400',
  },
  Owner: {
    bg: 'bg-emerald-950/80',
    border: 'border-emerald-800',
    text: 'text-emerald-400',
  },
  Admin: {
    bg: 'bg-purple-950/80',
    border: 'border-purple-800',
    text: 'text-purple-400',
  },
};

const Profile = () => {
  const { user, updateUser } = useAuth();

  // Profile data from backend
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  // Editable Form fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  // Optional Password change fields
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Status & Feedback
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [formError, setFormError] = useState('');

  // Fetch full profile data
  const loadProfile = async () => {
    try {
      setLoading(true);
      setFetchError('');
      const res = await getUserProfile();
      if (res.data) {
        setProfileData(res.data);
        setName(res.data.name || '');
        setPhone(res.data.phone || '');
      }
    } catch (err) {
      setFetchError(
        err.response?.data?.message ||
          'Failed to load user profile. Please check your connection and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  // Reset form to latest fetched data
  const handleCancel = () => {
    if (profileData) {
      setName(profileData.name || '');
      setPhone(profileData.phone || '');
    }
    setNewPassword('');
    setConfirmPassword('');
    setFormError('');
  };

  // Submit profile update
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSuccessMessage('');

    if (!name.trim()) {
      setFormError('Name cannot be empty.');
      return;
    }

    // Password validation if entered
    if (newPassword || confirmPassword) {
      if (newPassword.length < 6) {
        setFormError('New password must be at least 6 characters long.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setFormError('New password and confirmation password do not match.');
        return;
      }
    }

    try {
      setSaving(true);

      const payload = {
        name: name.trim(),
        phone: phone.trim(),
      };

      // Only include password if a new password was provided
      if (newPassword) {
        payload.password = newPassword;
      }

      const res = await updateUserProfile(payload);

      // Update local profile state
      setProfileData((prev) => ({
        ...prev,
        name: res.data.name,
        phone: res.data.phone,
      }));

      // Update AuthContext and localStorage without touching token
      updateUser({
        name: res.data.name,
        phone: res.data.phone,
      });

      // Clear password inputs
      setNewPassword('');
      setConfirmPassword('');

      setSuccessMessage('Your profile has been updated successfully.');
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
          'Failed to update profile. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const roleStyle =
    ROLE_BADGES[profileData?.role || user?.role] || ROLE_BADGES.Buyer;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-950 px-4 py-8 sm:px-6 lg:px-8 text-gray-100">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* ======================================================
            HEADER
            ====================================================== */}
        <div className="border-b border-slate-800 pb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950/60 border border-blue-800/80 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <User className="w-3.5 h-3.5" />
            <span>Account Center</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            User Profile
          </h1>
          <p className="mt-1 text-sm text-gray-400">
            Manage your personal information, security credentials, and view account status.
          </p>
        </div>

        {/* ======================================================
            LOADING STATE
            ====================================================== */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-slate-900 border border-slate-800 rounded-2xl">
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-4" />
            <p className="text-gray-400 text-sm">Loading your account profile...</p>
          </div>
        ) : fetchError ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-4">
            <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
            <h3 className="text-lg font-bold text-white">
              Unable to Load Profile
            </h3>
            <p className="text-sm text-gray-400 max-w-md mx-auto">
              {fetchError}
            </p>
            <button
              onClick={loadProfile}
              className="py-2.5 px-5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-semibold transition cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* ======================================================
                LEFT COLUMN: PROFILE SUMMARY CARD
                ====================================================== */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
                {/* Avatar & Name */}
                <div className="text-center space-y-3">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 border-2 border-slate-700 mx-auto flex items-center justify-center text-white text-3xl font-extrabold shadow-lg">
                    {profileData?.name ? profileData.name.charAt(0).toUpperCase() : 'U'}
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-white">
                      {profileData?.name}
                    </h2>
                    <p className="text-xs text-gray-400">{profileData?.email}</p>
                  </div>

                  {/* Role Badge */}
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border shadow-sm">
                    <span
                      className={`px-3 py-1 rounded-full font-bold border ${roleStyle.bg} ${roleStyle.border} ${roleStyle.text}`}
                    >
                      {profileData?.role}
                    </span>
                  </div>
                </div>

                {/* Account Details Breakdown */}
                <div className="space-y-3.5 pt-4 border-t border-slate-800 text-xs">
                  {/* Verification Status */}
                  <div className="flex items-center justify-between py-1">
                    <span className="text-gray-400 flex items-center gap-1.5">
                      <BadgeCheck className="w-4 h-4 text-blue-400" />
                      Email Verification:
                    </span>
                    {profileData?.is_verified ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold bg-emerald-950/60 border border-emerald-800/80 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-amber-400 font-semibold bg-amber-950/60 border border-amber-800/80 px-2 py-0.5 rounded-full">
                        <AlertCircle className="w-3.5 h-3.5" />
                        Not Verified
                      </span>
                    )}
                  </div>

                  {/* Phone */}
                  <div className="flex items-center justify-between py-1">
                    <span className="text-gray-400 flex items-center gap-1.5">
                      <Phone className="w-4 h-4 text-gray-500" />
                      Phone:
                    </span>
                    <span className="text-white font-medium">
                      {profileData?.phone || 'Not provided'}
                    </span>
                  </div>

                  {/* Member Since */}
                  <div className="flex items-center justify-between py-1">
                    <span className="text-gray-400 flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-gray-500" />
                      Member Since:
                    </span>
                    <span className="text-gray-300">
                      {formatDate(profileData?.createdAt)}
                    </span>
                  </div>
                </div>

                {/* Privacy & Security Note */}
                <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 text-xs text-gray-400 space-y-1">
                  <div className="flex items-center gap-1.5 text-blue-400 font-semibold">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Protected Account</span>
                  </div>
                  <p className="text-[11px] leading-relaxed">
                    Account email and assigned platform role are verified and locked to preserve identity integrity.
                  </p>
                </div>
              </div>
            </div>

            {/* ======================================================
                RIGHT COLUMN: EDIT PROFILE & PASSWORD FORM
                ====================================================== */}
            <div className="lg:col-span-2 space-y-6">

              {/* SUCCESS BANNER */}
              {successMessage && (
                <div className="flex items-center justify-between p-4 bg-emerald-950/50 border border-emerald-800 text-emerald-300 rounded-2xl text-sm animate-in fade-in">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                    <span>{successMessage}</span>
                  </div>
                  <button
                    onClick={() => setSuccessMessage('')}
                    className="text-emerald-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* FORM ERROR BANNER */}
              {formError && (
                <div className="flex items-start gap-3 p-4 bg-rose-950/50 border border-rose-800 text-rose-300 rounded-2xl text-sm animate-in fade-in">
                  <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">

                {/* ==================================================
                    SECTION 1: PERSONAL INFORMATION
                    ================================================== */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
                  <div className="border-b border-slate-800 pb-3">
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <User className="w-4 h-4 text-blue-400" />
                      <span>Edit Personal Details</span>
                    </h3>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Update your display name and contact phone number.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Name */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                        Full Name <span className="text-rose-400">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3.5 text-white text-sm focus:outline-none focus:border-blue-500 transition"
                      />
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g. +91 9876543210"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3.5 text-white text-sm focus:outline-none focus:border-blue-500 transition"
                      />
                    </div>

                    {/* Email (Read-only) */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5 flex items-center justify-between">
                        <span>Email Address</span>
                        <span className="text-[10px] text-gray-500 font-normal lowercase">
                          (read-only)
                        </span>
                      </label>
                      <div className="relative">
                        <input
                          type="email"
                          disabled
                          value={profileData?.email || ''}
                          className="w-full bg-slate-950/60 border border-slate-800/80 rounded-xl py-2.5 pl-3.5 pr-10 text-gray-400 text-sm cursor-not-allowed select-none"
                        />
                        <Lock className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-600" />
                      </div>
                    </div>

                    {/* Role (Read-only) */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5 flex items-center justify-between">
                        <span>Platform Role</span>
                        <span className="text-[10px] text-gray-500 font-normal lowercase">
                          (assigned)
                        </span>
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          disabled
                          value={profileData?.role || ''}
                          className="w-full bg-slate-950/60 border border-slate-800/80 rounded-xl py-2.5 pl-3.5 pr-10 text-gray-400 text-sm cursor-not-allowed select-none font-semibold"
                        />
                        <Shield className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-600" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* ==================================================
                    SECTION 2: SECURITY & PASSWORD UPDATE
                    ================================================== */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
                  <div className="border-b border-slate-800 pb-3">
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <KeyRound className="w-4 h-4 text-blue-400" />
                      <span>Change Password</span>
                    </h3>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Leave both fields empty if you do not wish to update your password.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* New Password */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                        New Password
                      </label>
                      <div className="relative">
                        <input
                          type={showNewPassword ? 'text' : 'password'}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Min. 6 characters"
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-3.5 pr-11 text-white text-sm focus:outline-none focus:border-blue-500 transition"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition cursor-pointer p-1 rounded focus:outline-none focus:text-blue-400"
                          aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                          title={showNewPassword ? 'Hide new password' : 'Show new password'}
                        >
                          {showNewPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Confirm Password */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                        Confirm New Password
                      </label>
                      <div className="relative">
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Re-type new password"
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-3.5 pr-11 text-white text-sm focus:outline-none focus:border-blue-500 transition"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition cursor-pointer p-1 rounded focus:outline-none focus:text-blue-400"
                          aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                          title={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ==================================================
                    FORM ACTIONS
                    ================================================== */}
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleCancel}
                    className="inline-flex items-center gap-1.5 py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-gray-300 rounded-xl text-xs font-semibold transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Changes</span>
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 py-2.5 px-6 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-xs transition shadow-lg shadow-blue-900/30 disabled:opacity-50 cursor-pointer"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Saving Changes...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        <span>Save Profile Changes</span>
                      </>
                    )}
                  </button>
                </div>

              </form>

            </div>

          </div>
        )}

      </div>
    </div>
  );
};

export default Profile;
