import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../utils/api.js';
import { Calendar, Clock, MapPin, Award, Users, Mail, Phone, Upload, ArrowLeft } from 'lucide-react';

const CreateEvent = ({ isEditMode = false }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { register, handleSubmit, setValue, formState: { errors } } = useForm();
  
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [posterFile, setPosterFile] = useState(null);
  const [bannerFile, setBannerFile] = useState(null);
  
  const [posterPreview, setPosterPreview] = useState('');
  const [bannerPreview, setBannerPreview] = useState('');
  
  const [registrationMethod, setRegistrationMethod] = useState('internal');

  // Load existing details if editing
  useEffect(() => {
    if (isEditMode && id) {
      const fetchEvent = async () => {
        setFetching(true);
        try {
          const { data } = await api.get(`/events/${id}`);
          
          setValue('title', data.title);
          setValue('description', data.description);
          setValue('category', data.category);
          setValue('department', data.department);
          setValue('time', data.time);
          setValue('venue', data.venue);
          setValue('eventType', data.eventType);
          setValue('locationUrl', data.locationUrl);
          setValue('prizeDetails', data.prizeDetails);
          setValue('contactPerson', data.contactPerson);
          setValue('contactEmail', data.contactEmail);
          setValue('contactNumber', data.contactNumber);
          setValue('maxParticipants', data.maxParticipants);
          setValue('registrationMethod', data.registrationMethod);
          setValue('externalLink', data.externalLink);
          
          setRegistrationMethod(data.registrationMethod);

          // Formatting dates for inputs
          if (data.date) {
            setValue('date', new Date(data.date).toISOString().split('T')[0]);
          }
          if (data.registrationDeadline) {
            setValue('registrationDeadline', new Date(data.registrationDeadline).toISOString().split('T')[0]);
          }

          if (data.posterUrl) setPosterPreview(`http://localhost:5000${data.posterUrl}`);
          if (data.bannerUrl) setBannerPreview(`http://localhost:5000${data.bannerUrl}`);

        } catch (err) {
          console.error(err);
          alert('Failed to load event details for editing');
        } finally {
          setFetching(false);
        }
      };
      fetchEvent();
    }
  }, [id, isEditMode, setValue]);

  const handlePosterChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPosterFile(file);
      setPosterPreview(URL.createObjectURL(file));
    }
  };

  const handleBannerChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setBannerFile(file);
      setBannerPreview(URL.createObjectURL(file));
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const formData = new FormData();
      
      // Append all text fields
      Object.keys(data).forEach((key) => {
        formData.append(key, data[key]);
      });

      if (posterFile) formData.append('poster', posterFile);
      if (bannerFile) formData.append('banner', bannerFile);

      if (isEditMode) {
        await api.put(`/events/${id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        alert('Event updated successfully!');
      } else {
        await api.post('/events', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        alert('Event created successfully in Draft mode!');
      }

      navigate('/organiser-dashboard');
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error occurred while saving event');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <div className="text-center py-12">Loading event data...</div>;
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3">
        <button 
          onClick={() => navigate('/organiser-dashboard')}
          className="p-2 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-xl"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-3xl font-black text-slate-800 dark:text-slate-100">
          {isEditMode ? 'Edit Event' : 'Create Event'}
        </h2>
      </div>

      <div className="glass-card p-6 md:p-8 bg-white dark:bg-slate-900 border">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Double banner/poster picker row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Poster Upload */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase text-slate-400">Event Poster (Vertical, 4:5)</label>
              <div className="h-48 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col items-center justify-center relative overflow-hidden bg-slate-50 dark:bg-slate-950">
                {posterPreview ? (
                  <img src={posterPreview} alt="Poster" className="w-full h-full object-cover" />
                ) : (
                  <>
                    <Upload className="w-8 h-8 text-slate-400 mb-2" />
                    <span className="text-xs text-slate-400">Select poster image</span>
                  </>
                )}
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handlePosterChange} 
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </div>
            </div>

            {/* Banner Upload */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase text-slate-400">Event Banner (Horizontal, 16:9)</label>
              <div className="h-48 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col items-center justify-center relative overflow-hidden bg-slate-50 dark:bg-slate-950">
                {bannerPreview ? (
                  <img src={bannerPreview} alt="Banner" className="w-full h-full object-cover" />
                ) : (
                  <>
                    <Upload className="w-8 h-8 text-slate-400 mb-2" />
                    <span className="text-xs text-slate-400">Select banner image</span>
                  </>
                )}
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleBannerChange} 
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Event Title</label>
              <input 
                type="text" 
                placeholder="State Level Coding Hackathon"
                {...register('title', { required: 'Title is required' })} 
              />
              {errors.title && <span className="text-rose-500 text-[10px] font-bold mt-1 block">{errors.title.message}</span>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Category</label>
                <select {...register('category', { required: true })}>
                  <option value="Technical">Technical</option>
                  <option value="Cultural">Cultural</option>
                  <option value="Sports">Sports</option>
                  <option value="Academic">Academic</option>
                  <option value="Social Work">Social Work</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Target Department</label>
                <select {...register('department', { required: true })}>
                  <option value="All">All Departments</option>
                  <option value="Computer Science">Computer Science</option>
                  <option value="Electrical Engineering">Electrical Engineering</option>
                  <option value="Mechanical Engineering">Mechanical Engineering</option>
                  <option value="Management">Management</option>
                  <option value="Bio-Technology">Bio-Technology</option>
                  <option value="Humanities">Humanities</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Description</label>
            <textarea 
              placeholder="Provide event details, schedules, rules, guidelines..."
              rows="5"
              {...register('description', { required: 'Description is required' })} 
            />
            {errors.description && <span className="text-rose-500 text-[10px] font-bold mt-1 block">{errors.description.message}</span>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Event Date</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <input 
                  type="date" 
                  className="pl-9 text-xs"
                  {...register('date', { required: 'Date is required' })} 
                />
              </div>
              {errors.date && <span className="text-rose-500 text-[10px] font-bold mt-1 block">{errors.date.message}</span>}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Event Time</label>
              <div className="relative">
                <Clock className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="10:00 AM - 04:00 PM"
                  className="pl-9"
                  {...register('time', { required: 'Time is required' })} 
                />
              </div>
              {errors.time && <span className="text-rose-500 text-[10px] font-bold mt-1 block">{errors.time.message}</span>}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Registration Deadline</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <input 
                  type="date" 
                  className="pl-9 text-xs"
                  {...register('registrationDeadline', { required: 'Deadline is required' })} 
                />
              </div>
              {errors.registrationDeadline && <span className="text-rose-500 text-[10px] font-bold mt-1 block">{errors.registrationDeadline.message}</span>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Venue Location</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Auditorium, Block C"
                  className="pl-9"
                  {...register('venue', { required: 'Venue is required' })} 
                />
              </div>
              {errors.venue && <span className="text-rose-500 text-[10px] font-bold mt-1 block">{errors.venue.message}</span>}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Google Maps Link (Optional)</label>
              <input 
                type="text" 
                placeholder="https://maps.google.com/..."
                {...register('locationUrl')} 
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Event Type</label>
              <select {...register('eventType')}>
                <option value="offline">Offline (In-Person)</option>
                <option value="online">Online (Virtual)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Prize Pool / Awards</label>
              <div className="relative">
                <Award className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Cash prize up to $1000"
                  className="pl-9"
                  {...register('prizeDetails')} 
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Max Participants Limit</label>
              <div className="relative">
                <Users className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <input 
                  type="number" 
                  placeholder="100"
                  className="pl-9"
                  {...register('maxParticipants', { required: 'Capacity is required', min: 1 })} 
                />
              </div>
              {errors.maxParticipants && <span className="text-rose-500 text-[10px] font-bold mt-1 block">{errors.maxParticipants.message}</span>}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Registration Method</label>
              <select 
                value={registrationMethod}
                onChange={(e) => {
                  setRegistrationMethod(e.target.value);
                  setValue('registrationMethod', e.target.value);
                }}
              >
                <option value="internal">Internal Registration</option>
                <option value="external">External Registration Link</option>
              </select>
            </div>
          </div>

          {registrationMethod === 'external' && (
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">External Registration URL</label>
              <input 
                type="text" 
                placeholder="https://docs.google.com/forms/..."
                {...register('externalLink', { required: 'External link is required' })} 
              />
              {errors.externalLink && <span className="text-rose-500 text-[10px] font-bold mt-1 block">{errors.externalLink.message}</span>}
            </div>
          )}

          {/* Contact Details Fields */}
          <div className="border-t pt-4 dark:border-slate-800">
            <h4 className="font-extrabold text-slate-800 dark:text-slate-200 text-sm mb-4">Contact Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Contact Person Name</label>
                <input 
                  type="text" 
                  placeholder="Dr. Alan Turing"
                  {...register('contactPerson', { required: 'Contact name is required' })} 
                />
                {errors.contactPerson && <span className="text-rose-500 text-[10px] font-bold mt-1 block">{errors.contactPerson.message}</span>}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Contact Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input 
                    type="email" 
                    placeholder="turing@university.edu"
                    className="pl-9"
                    {...register('contactEmail', { required: 'Contact email is required' })} 
                  />
                </div>
                {errors.contactEmail && <span className="text-rose-500 text-[10px] font-bold mt-1 block">{errors.contactEmail.message}</span>}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Contact Number</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="+1 (555) 000-0000"
                    className="pl-9"
                    {...register('contactNumber', { required: 'Contact phone is required' })} 
                  />
                </div>
                {errors.contactNumber && <span className="text-rose-500 text-[10px] font-bold mt-1 block">{errors.contactNumber.message}</span>}
              </div>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full btn-primary py-3.5 mt-4"
          >
            {loading ? 'Saving Event...' : isEditMode ? 'Save Event Changes' : 'Create Event (Draft)'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateEvent;
