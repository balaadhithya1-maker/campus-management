import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { CheckCircle, AlertTriangle, Loader2 } from 'lucide-react';

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const { verifyEmail } = useAuth();
  
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState(''); // 'success' or 'error'
  const [message, setMessage] = useState('');

  useEffect(() => {
    const executeVerification = async () => {
      if (!token) {
        setStatus('error');
        setMessage('Verification token is missing in the URL.');
        setLoading(false);
        return;
      }

      try {
        const res = await verifyEmail(token);
        setStatus('success');
        setMessage(res.message || 'Email verified successfully!');
      } catch (err) {
        console.error(err);
        setStatus('error');
        setMessage(err.response?.data?.message || 'Verification token is invalid or has expired.');
      } finally {
        setLoading(false);
      }
    };

    executeVerification();
  }, [token]);

  return (
    <div className="max-w-md mx-auto my-16">
      <div className="glass-card p-8 text-center bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 shadow-2xl">
        {loading ? (
          <div className="flex flex-col items-center justify-center space-y-4 py-8">
            <Loader2 className="w-12 h-12 text-primary-500 animate-spin" />
            <h3 className="font-extrabold text-lg">Verifying your account...</h3>
            <p className="text-slate-400 text-xs">This will take just a few seconds.</p>
          </div>
        ) : status === 'success' ? (
          <div className="space-y-6 py-4">
            <div className="w-16 h-16 rounded-full bg-green-50 dark:bg-green-950/20 text-green-600 flex items-center justify-center mx-auto shadow-lg shadow-green-500/10">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h3 className="font-black text-2xl text-slate-800 dark:text-slate-100">Verification Successful!</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{message}</p>
            <div className="pt-4">
              <Link to="/login" className="btn-primary w-full py-3">
                Go to Sign In
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6 py-4">
            <div className="w-16 h-16 rounded-full bg-rose-50 dark:bg-rose-950/20 text-rose-600 flex items-center justify-center mx-auto shadow-lg shadow-rose-500/10">
              <AlertTriangle className="w-10 h-10" />
            </div>
            <h3 className="font-black text-2xl text-slate-800 dark:text-slate-100">Verification Failed</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{message}</p>
            <div className="pt-4 flex flex-col gap-2">
              <Link to="/register" className="btn-primary w-full py-3">
                Try Registering Again
              </Link>
              <Link to="/" className="text-xs text-slate-500 hover:text-slate-600 font-semibold underline mt-2">
                Go back to Home
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
