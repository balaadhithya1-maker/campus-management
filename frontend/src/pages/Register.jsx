import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Lock, Mail, AlertCircle, ArrowRight, UserCheck, Shield } from 'lucide-react';

const Register = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const { register: registerAction } = useAuth();
  const [role, setRole] = useState('student'); // 'student' or 'organiser'
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    setLoading(true);
    setErrorMsg('');
    try {
      await registerAction(data.email, data.password, role);
      navigate('/complete-profile');
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Registration failed. Try a different email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-12">
      <div className="glass-card p-8 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 shadow-2xl">
        <div className="text-center space-y-2 mb-6">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">
            Create Account
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-xs">
            Join the campus events hub today
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 mb-4 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 text-xs rounded-xl flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Custom Role Selector Cards */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <button
            type="button"
            onClick={() => setRole('student')}
            className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all duration-200 ${role === 'student' ? 'border-primary-500 bg-primary-50/50 text-primary-600 dark:bg-primary-950/20 dark:text-primary-400 dark:border-primary-900' : 'border-slate-200 bg-transparent text-slate-500 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'}`}
          >
            <UserCheck className="w-6 h-6 mb-2" />
            <div>
              <p className="text-xs font-bold uppercase">Student</p>
              <span className="text-[10px] text-slate-400 font-medium">Discover & attend events</span>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setRole('organiser')}
            className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all duration-200 ${role === 'organiser' ? 'border-secondary-500 bg-secondary-50/50 text-secondary-600 dark:bg-secondary-950/20 dark:text-secondary-400 dark:border-secondary-900' : 'border-slate-200 bg-transparent text-slate-500 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'}`}
          >
            <Shield className="w-6 h-6 mb-2" />
            <div>
              <p className="text-xs font-bold uppercase">Organiser</p>
              <span className="text-[10px] text-slate-400 font-medium">Host & scan attendance</span>
            </div>
          </button>
        </div>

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

          <div>
            <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-400" />
              <input
                type="password"
                placeholder="••••••••"
                className="pl-11"
                {...register('password', { 
                  required: 'Password is required',
                  minLength: { value: 6, message: 'Password must be at least 6 characters' }
                })}
              />
            </div>
            {errors.password && <span className="text-rose-500 text-[10px] font-bold mt-1 block">{errors.password.message}</span>}
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className={`w-full btn-primary py-3 ${role === 'organiser' ? 'from-secondary-600 to-secondary-500 hover:from-secondary-700 hover:to-secondary-600 shadow-secondary-500/10 hover:shadow-secondary-500/20' : ''}`}
          >
            {loading ? 'Registering...' : 'Create Account'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center mt-6 pt-4 border-t dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-500 hover:text-primary-600 font-bold">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
