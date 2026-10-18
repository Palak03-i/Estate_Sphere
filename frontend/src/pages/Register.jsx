import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Mail,
  Lock,
  User,
  Phone,
  AlertCircle,
  CheckCircle,
  Eye,
  EyeOff,
} from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'Buyer',
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { register, loading } = useAuth();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess(false);

    const res = await register(formData);

    if (res.success) {
      setSuccess(true);
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-slate-950 px-4 py-8">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl">

        {!success ? (
          <>
            {/* Heading */}
            <h2 className="text-2xl font-bold text-center text-white mb-2">
              Create an Account
            </h2>

            <p className="text-sm text-center text-gray-400 mb-6">
              Join EstateSphere as a Buyer, Renter or Property Owner
            </p>

            {/* Error Message */}
            {error && (
              <div className="flex items-center gap-2 p-3 mb-4 text-sm text-rose-400 bg-rose-950/40 border border-rose-800/60 rounded-lg">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Full Name */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Full Name
                </label>

                <div className="relative">
                  <User className="w-5 h-5 absolute left-3 top-2.5 text-gray-500" />

                  <input
                    type="text"
                    name="name"
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Email
                </label>

                <div className="relative">
                  <Mail className="w-5 h-5 absolute left-3 top-2.5 text-gray-500" />

                  <input
                    type="email"
                    name="email"
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Password
                </label>

                <div className="relative">
                  <Lock className="w-5 h-5 absolute left-3 top-2.5 text-gray-500" />

                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    required
                    minLength={6}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 pl-10 pr-11 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                    placeholder="Minimum 6 characters"
                    value={formData.password}
                    onChange={handleChange}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition cursor-pointer p-1 rounded focus:outline-none focus:text-blue-400"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Phone (Optional)
                </label>

                <div className="relative">
                  <Phone className="w-5 h-5 absolute left-3 top-2.5 text-gray-500" />

                  <input
                    type="text"
                    name="phone"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Role */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  I want to:
                </label>

                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="Buyer">
                    Browse & Buy Properties (Buyer)
                  </option>

                  <option value="Renter">
                    Search & Rent Properties (Renter)
                  </option>

                  <option value="Owner">
                    List & Sell Properties (Owner)
                  </option>
                </select>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-lg transition disabled:opacity-50 mt-2"
              >
                {loading ? 'Creating Account...' : 'Sign Up'}
              </button>
            </form>

            {/* Login Link */}
            <p className="mt-6 text-center text-sm text-gray-400">
              Already registered?{' '}
              <Link
                to="/login"
                className="text-blue-400 hover:underline font-medium"
              >
                Sign in
              </Link>
            </p>
          </>
        ) : (
          /* ==================================================
             REGISTRATION SUCCESS / EMAIL VERIFICATION MESSAGE
             ================================================== */

          <div className="text-center">

            <div className="flex justify-center mb-4">
              <CheckCircle className="w-16 h-16 text-green-400" />
            </div>

            <h2 className="text-2xl font-bold text-white mb-3">
              Registration Successful!
            </h2>

            <p className="text-gray-300 mb-4">
              Your EstateSphere account has been created successfully.
            </p>

            <div className="bg-blue-950/40 border border-blue-800/60 rounded-lg p-4 mb-6">
              <p className="text-blue-300 text-sm leading-relaxed">
                We have sent a verification link to:
              </p>

              <p className="text-white font-medium mt-1 break-all">
                {formData.email}
              </p>

              <p className="text-gray-400 text-sm mt-3">
                Please check your email and click the verification
                link before logging in.
              </p>
            </div>

            <p className="text-gray-400 text-sm mb-4">
              Didn't receive the email? Check your spam or junk folder.
            </p>

            <Link
              to="/login"
              className="inline-block w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-lg transition"
            >
              Go to Login
            </Link>

          </div>
        )}
      </div>
    </div>
  );
};

export default Register;