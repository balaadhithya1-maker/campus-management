import mongoose from 'mongoose';

const organiserSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  organisationName: {
    type: String,
    required: [true, 'Organisation/Club name is required'],
    trim: true
  },
  contactPerson: {
    type: String,
    required: [true, 'Contact person name is required'],
    trim: true
  },
  contactPhone: {
    type: String,
    required: [true, 'Contact phone number is required'],
    trim: true
  },
  contactEmail: {
    type: String,
    required: [true, 'Contact email is required'],
    trim: true,
    lowercase: true
  },
  designation: {
    type: String,
    required: [true, 'Designation of contact person is required'],
    trim: true
  },
  logo: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

const Organiser = mongoose.model('Organiser', organiserSchema);
export default Organiser;
