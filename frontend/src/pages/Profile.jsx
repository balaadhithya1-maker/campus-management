import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../utils/api.js';
import { User, Phone, Clipboard, Briefcase, Award, CheckCircle, Mail, HelpCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

const Profile = () => {
  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!user) return null;

  const isStudent = user.role === 'student';
  const profile = user.profile || {};

  const handleUpdateTags = async (interests) => {
    setLoading(true);
    setSuccess(false);
    try {
      const { data } = await api.post('/auth/complete-profile', {
        firstName: profile.firstName,
        lastName: profile.lastName,
        department: profile.department,
        rollNumber: profile.rollNumber,
        phone: profile.phone,
        interests // override interests
      });
      setUser(data.user);
      setSuccess(true);
      
      confetti({
        particleCount: 50,
        spread: 60,
        colors: ['#2563EB']
      });

    } catch (err) {
      console.error(err);
      alert('Could not update interest categories');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h2 className="text-3xl font-black text-slate-800 dark:text-slate-100">Your Profile</h2>

      <div className="glass-card p-6 md:p-8 bg-white dark:bg-slate-900 border space-y-6">
        <div className="flex items-center gap-4 border-b pb-6 dark:border-slate-800">
          <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-primary-500 to-secondary-500 flex items-center justify-center text-white text-xl font-extrabold shadow-lg shadow-primary-500/20">
            {profile.firstName ? profile.firstName[0] : user.email[0].toUpperCase()}
          </div>
          <div>
            <h3 className="font-extrabold text-xl text-slate-800 dark:text-slate-100">
              {isStudent ? `${profile.firstName} ${profile.lastName}` : profile.organisationName}
            </h3>
            <span className="badge badge-primary font-bold text-[10px] mt-1 capitalize">{user.role} role</span>
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h4 className="font-bold text-sm text-slate-400 uppercase tracking-wider">Account Credentials</h4>
            
            <div className="flex items-center gap-2 text-xs">
              <Mail className="w-4 h-4 text-slate-400" />
              <span className="font-semibold text-slate-500">Email:</span>
              <span className="text-slate-800 dark:text-slate-200">{user.email}</span>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="font-semibold text-slate-500">Status:</span>
              <span className="text-green-600 font-bold">Verified Account</span>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="font-bold text-sm text-slate-400 uppercase tracking-wider">Profile Details</h4>
            
            {isStudent ? (
              <>
                <div className="flex items-center gap-2 text-xs">
                  <Clipboard className="w-4 h-4 text-slate-400" />
                  <span className="font-semibold text-slate-500">Roll Number:</span>
                  <span className="text-slate-800 dark:text-slate-200">{profile.rollNumber}</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <Briefcase className="w-4 h-4 text-slate-400" />
                  <span className="font-semibold text-slate-500">Department:</span>
                  <span className="text-slate-800 dark:text-slate-200">{profile.department}</span>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 text-xs">
                  <User className="w-4 h-4 text-slate-400" />
                  <span className="font-semibold text-slate-500">Contact:</span>
                  <span className="text-slate-800 dark:text-slate-200">{profile.contactPerson}</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <Award className="w-4 h-4 text-slate-400" />
                  <span className="font-semibold text-slate-500">Designation:</span>
                  <span className="text-slate-800 dark:text-slate-200">{profile.designation}</span>
                </div>
              </>
            )}

            <div className="flex items-center gap-2 text-xs">
              <Phone className="w-4 h-4 text-slate-400" />
              <span className="font-semibold text-slate-500">Phone:</span>
              <span className="text-slate-800 dark:text-slate-200">
                {isStudent ? profile.phone : profile.contactPhone}
              </span>
            </div>
          </div>
        </div>

        {isStudent && (
          <div className="border-t pt-6 dark:border-slate-800 space-y-3">
            <h4 className="font-bold text-sm text-slate-400 uppercase tracking-wider">Interest Preferences</h4>
            <div className="flex flex-wrap gap-2">
              {['Technical', 'Cultural', 'Sports', 'Academic', 'Social Work', 'Other'].map((cat) => {
                const isSelected = (profile.interests || []).includes(cat);
                return (
                  <button
                    key={cat}
                    disabled={loading}
                    onClick={() => {
                      const newInts = isSelected 
                        ? profile.interests.filter(i => i !== cat)
                        : [...(profile.interests || []), cat];
                      handleUpdateTags(newInts);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${isSelected ? 'bg-primary-500 text-white border-primary-500 shadow-md shadow-primary-500/10' : 'bg-transparent text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900'}`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
            {success && <span className="text-green-500 text-[10px] font-bold block pt-1">Interests updated successfully!</span>}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
