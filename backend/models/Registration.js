import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema({
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // References User (student role)
    required: true
  },
  registrationDate: {
    type: Date,
    default: Date.now
  },
  ticketCode: {
    type: String,
    required: true,
    unique: true
  },
  qrCodeUrl: {
    type: String,
    default: ''
  },
  checkedIn: {
    type: Boolean,
    default: false
  },
  checkedInAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Ensure a student can only register once per event
registrationSchema.index({ event: 1, student: 1 }, { unique: true });

const Registration = mongoose.model('Registration', registrationSchema);
export default Registration;
