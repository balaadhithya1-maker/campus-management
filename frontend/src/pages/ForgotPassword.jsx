import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import api from '../utils/api.js';
import { Mail, CheckCircle, AlertCircle } from 'lucide-react';

const ForgotPassword = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const onSubmit = async (data) => {
    setLoading(true);
    setErrorMsg('');
    setSuccess('');
    try {
      const res = await api.post('/auth/forgot-password', { email: data.email });
      setSuccess(res.data.message || 'If that email exists, we sent a password reset link.');
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Something went wrong. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-12">
      <div className="glass-card p-8 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 shadow-2xl">
        <div className="text-center space-y-2 mb-6">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">
            Forgot Password
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-xs">
            Enter your email to receive a password reset link
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 mb-4 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 text-xs rounded-xl flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {success && (
          <div className="p-3 mb-4 bg-green-50 dark:bg-green-950/20 text-green-600 dark:text-green-400 text-xs rounded-xl flex items-center gap-2 font-medium">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-400" />
              <input
                type="email"
                placeholder="john@university.edu"
                className="pl-11"
                {...register('email', { 
                  required: 'Email is required',
                  pattern: {
                    value: /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
                    message: 'Invalid email address'
                  }
                })}
              />
            </div>
            {errors.email && <span className="text-rose-500 text-[10px] font-bold mt-1 block">{errors.email.message}</span>}
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full btn-primary py-3"
          >
            {loading ? 'Sending link...' : 'Send Reset Link'}
          </button>
        </form>

        <div className="text-center mt-6 pt-4 border-t dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Remembered your password?{' '}
            <Link to="/login" className="text-primary-500 hover:text-primary-600 font-bold">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
