import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/client';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';

const VerifyEmail = () => {
  const { verificationToken } = useParams();
  const navigate = useNavigate();

  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('');

  // Prevent duplicate API request in React Strict Mode
  const verificationStarted = useRef(false);

  useEffect(() => {
    if (verificationStarted.current) {
      return;
    }

    verificationStarted.current = true;

    const verifyEmail = async () => {
      try {
        const response = await api.get(
          `/users/verify-email/${verificationToken}`
        );

        setStatus('success');

        setMessage(
          response.data?.message ||
            'Email verified successfully. You can now log in.'
        );
      } catch (err) {
        setStatus('error');

        setMessage(
          err.response?.data?.message ||
            'Email verification failed. The link may be invalid or expired.'
        );
      }
    };

    if (verificationToken) {
      verifyEmail();
    } else {
      setStatus('error');
      setMessage('Invalid verification link.');
    }
  }, [verificationToken]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4">
      <div className="w-full max-w-md bg-gray-800 rounded-2xl shadow-xl p-8 text-center">

        {/* Loading */}
        {status === 'loading' && (
          <>
            <Loader2 className="w-16 h-16 mx-auto text-blue-500 animate-spin" />

            <h2 className="text-2xl font-bold text-white mt-6">
              Verifying Your Email
            </h2>

            <p className="text-gray-400 mt-3">
              Please wait while we verify your email address...
            </p>
          </>
        )}

        {/* Success */}
        {status === 'success' && (
          <>
            <CheckCircle className="w-16 h-16 mx-auto text-green-500" />

            <h2 className="text-2xl font-bold text-white mt-6">
              Email Verified Successfully!
            </h2>

            <p className="text-gray-300 mt-3">
              {message}
            </p>

            <button
              onClick={() => navigate('/login')}
              className="mt-6 w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold transition"
            >
              Go to Login
            </button>
          </>
        )}

        {/* Error */}
        {status === 'error' && (
          <>
            <XCircle className="w-16 h-16 mx-auto text-red-500" />

            <h2 className="text-2xl font-bold text-white mt-6">
              Verification Failed
            </h2>

            <p className="text-gray-300 mt-3">
              {message}
            </p>

            <button
              onClick={() => navigate('/login')}
              className="mt-6 w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold transition"
            >
              Go to Login
            </button>
          </>
        )}

      </div>
    </div>
  );
};

export default VerifyEmail;