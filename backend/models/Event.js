import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Event title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Event description is required']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Technical', 'Cultural', 'Sports', 'Academic', 'Social Work', 'Other']
  },
  department: {
    type: String,
    required: [true, 'Target department is required'],
    trim: true
  },
  date: {
    type: Date,
    required: [true, 'Event date is required']
  },
  time: {
    type: String,
    required: [true, 'Event time is required']
  },
  venue: {
    type: String,
    required: [true, 'Venue is required'],
    trim: true
  },
  eventType: {
    type: String,
    required: true,
    enum: ['online', 'offline'],
    default: 'offline'
  },
  locationUrl: {
    type: String,
    default: '' // Google Maps link
  },
  registrationDeadline: {
    type: Date,
    required: [true, 'Registration deadline is required']
  },
  prizeDetails: {
    type: String,
    default: ''
  },
  contactPerson: {
    type: String,
    required: [true, 'Contact person name is required']
  },
  contactEmail: {
    type: String,
    required: [true, 'Contact email is required']
  },
  contactNumber: {
    type: String,
    required: [true, 'Contact phone number is required']
  },
  maxParticipants: {
    type: Number,
    required: [true, 'Maximum participant count is required'],
    min: [1, 'Must allow at least 1 participant']
  },
  posterUrl: {
    type: String,
    default: ''
  },
  bannerUrl: {
    type: String,
    default: ''
  },
  registrationMethod: {
    type: String,
    required: true,
    enum: ['internal', 'external'],
    default: 'internal'
  },
  externalLink: {
    type: String,
    default: '' // link to Google Form or other site if external
  },
  organiser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'closed'],
    default: 'draft'
  }
}, {
  timestamps: true
});

// Virtual field to check if registrations are open
eventSchema.virtual('isRegistrationOpen').get(function () {
  const now = new Date();
  return this.status === 'published' && now <= new Date(this.registrationDeadline);
});

const Event = mongoose.model('Event', eventSchema);
export default Event;
