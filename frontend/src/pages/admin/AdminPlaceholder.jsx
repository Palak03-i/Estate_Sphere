import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft, Clock } from 'lucide-react';

const AdminPlaceholder = ({ title, description, icon: Icon, featureNumber }) => {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-950 px-4 py-16 sm:px-6 lg:px-8 text-gray-100 flex items-center justify-center">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-purple-950/80 border border-purple-800 flex items-center justify-center text-purple-400 mx-auto shadow-lg shadow-purple-950/50">
          {Icon ? <Icon className="w-8 h-8" /> : <ShieldCheck className="w-8 h-8" />}
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-950/60 border border-purple-800 text-purple-300 text-xs font-semibold uppercase tracking-wider">
            <Clock className="w-3.5 h-3.5" />
            <span>Coming in {featureNumber}</span>
          </div>

          <h2 className="text-2xl font-extrabold text-white tracking-tight">
            {title}
          </h2>

          <p className="text-sm text-gray-400 leading-relaxed">
            {description}
          </p>
        </div>

        <div className="pt-2">
          <Link
            to="/admin/dashboard"
            className="inline-flex items-center gap-2 py-3 px-6 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-sm font-semibold transition shadow-lg shadow-purple-900/30"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Admin Dashboard</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminPlaceholder;
