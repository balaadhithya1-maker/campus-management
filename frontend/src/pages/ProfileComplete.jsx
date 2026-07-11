import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { AlertCircle, User, Shield, Phone, Clipboard, Bookmark, Upload } from 'lucide-react';

const ProfileComplete = () => {
  const { user, submitProfileCompletion } = useAuth();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedInterests, setSelectedInterests] = useState([]);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const navigate = useNavigate();

  if (!user) {
    navigate('/login');
    return null;
  }

  const interestCategories = ['Technical', 'Cultural', 'Sports', 'Academic', 'Social Work', 'Other'];

  const handleInterestToggle = (category) => {
    if (selectedInterests.includes(category)) {
      setSelectedInterests(prev => prev.filter(c => c !== category));
    } else {
      setSelectedInterests(prev => [...prev, category]);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    setErrorMsg('');

    try {
      const formData = new FormData();
      
      if (user.role === 'student') {
        formData.append('firstName', data.firstName);
        formData.append('lastName', data.lastName);
        formData.append('department', data.department);
        formData.append('rollNumber', data.rollNumber);
        formData.append('phone', data.phone);
        // Append interests array fields
        selectedInterests.forEach(interest => {
          formData.append('interests[]', interest);
        });
      } else {
        formData.append('organisationName', data.organisationName);
        formData.append('contactPerson', data.contactPerson);
        formData.append('contactPhone', data.contactPhone);
        formData.append('contactEmail', data.contactEmail);
        formData.append('designation', data.designation);
      }

      if (imageFile) {
        formData.append('image', imageFile);
      }

      await submitProfileCompletion(formData);

      if (user.role === 'student') {
        navigate('/dashboard');
      } else {
        navigate('/organiser-dashboard');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Failed to complete profile. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const isStudent = user.role === 'student';

  return (
    <div className="max-w-2xl mx-auto my-12">
      <div className="glass-card p-8 md:p-10 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 shadow-2xl">
        <div className="text-center space-y-2 mb-8">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">
            Complete Your Profile
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-xs">
            {isStudent 
              ? 'Tell us more about yourself and your academic department interests' 
              : 'Configure your club/organisation details to host events'
            }
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 mb-6 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 text-xs rounded-xl flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Avatar / Logo Upload Picker */}
          <div className="flex flex-col items-center justify-center space-y-3 mb-6">
            <div className="w-24 h-24 rounded-full border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 relative overflow-hidden group flex items-center justify-center">
              {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <Upload className="w-8 h-8 text-slate-400 group-hover:scale-105 transition-transform" />
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase">
              Upload {isStudent ? 'Avatar' : 'Organisation Logo'} (Optional)
            </span>
          </div>

          {isStudent ? (
            /* Student Form Fields */
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">First Name</label>
                  <input
                    type="text"
                    placeholder="Jane"
                    {...register('firstName', { required: 'First name is required' })}
                  />
                  {errors.firstName && <span className="text-rose-500 text-[10px] font-bold mt-1 block">{errors.firstName.message}</span>}
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Last Name</label>
                  <input
                    type="text"
                    placeholder="Doe"
                    {...register('lastName', { required: 'Last name is required' })}
                  />
                  {errors.lastName && <span className="text-rose-500 text-[10px] font-bold mt-1 block">{errors.lastName.message}</span>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Department</label>
                  <select {...register('department', { required: 'Department selection is required' })}>
                    <option value="">Select Department</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Electrical Engineering">Electrical Engineering</option>
                    <option value="Mechanical Engineering">Mechanical Engineering</option>
                    <option value="Management">Management</option>
                    <option value="Bio-Technology">Bio-Technology</option>
                    <option value="Humanities">Humanities</option>
                  </select>
                  {errors.department && <span className="text-rose-500 text-[10px] font-bold mt-1 block">{errors.department.message}</span>}
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Roll Number / ID</label>
                  <input
                    type="text"
                    placeholder="CS-2024-045"
                    {...register('rollNumber', { required: 'Roll number is required' })}
                  />
                  {errors.rollNumber && <span className="text-rose-500 text-[10px] font-bold mt-1 block">{errors.rollNumber.message}</span>}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="+1 (555) 000-0000"
                    className="pl-11"
                    {...register('phone', { required: 'Phone number is required' })}
                  />
                </div>
                {errors.phone && <span className="text-rose-500 text-[10px] font-bold mt-1 block">{errors.phone.message}</span>}
              </div>

              {/* Interest selection cards */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-2">Interests / Categories</label>
                <div className="flex flex-wrap gap-2">
                  {interestCategories.map((cat) => {
                    const active = selectedInterests.includes(cat);
                    return (
                      <button
                        type="button"
                        key={cat}
                        onClick={() => handleInterestToggle(cat)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-150 ${active ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25' : 'bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80'}`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            /* Organiser Form Fields */
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Organisation / Club Name</label>
                <input
                  type="text"
                  placeholder="Coding Club / Science Society"
                  {...register('organisationName', { required: 'Organisation name is required' })}
                />
                {errors.organisationName && <span className="text-rose-500 text-[10px] font-bold mt-1 block">{errors.organisationName.message}</span>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Contact Person Name</label>
                  <input
                    type="text"
                    placeholder="Prof. Alan Turing"
                    {...register('contactPerson', { required: 'Contact name is required' })}
                  />
                  {errors.contactPerson && <span className="text-rose-500 text-[10px] font-bold mt-1 block">{errors.contactPerson.message}</span>}
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Designation</label>
                  <input
                    type="text"
                    placeholder="Faculty Coordinator / Club President"
                    {...register('designation', { required: 'Designation is required' })}
                  />
                  {errors.designation && <span className="text-rose-500 text-[10px] font-bold mt-1 block">{errors.designation.message}</span>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Contact Phone</label>
                  <input
                    type="text"
                    placeholder="+1 (555) 123-4567"
                    {...register('contactPhone', { required: 'Contact phone is required' })}
                  />
                  {errors.contactPhone && <span className="text-rose-500 text-[10px] font-bold mt-1 block">{errors.contactPhone.message}</span>}
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Contact Email</label>
                  <input
                    type="email"
                    placeholder="club@university.edu"
                    {...register('contactEmail', { 
                      required: 'Contact email is required',
                      pattern: {
                        value: /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
                        message: 'Invalid email address'
                      }
                    })}
                  />
                  {errors.contactEmail && <span className="text-rose-500 text-[10px] font-bold mt-1 block">{errors.contactEmail.message}</span>}
                </div>
              </div>
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full btn-primary py-3.5 mt-8"
          >
            {loading ? 'Saving Profile...' : 'Save and Open Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfileComplete;
