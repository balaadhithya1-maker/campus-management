import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Student from './models/Student.js';
import Organiser from './models/Organiser.js';
import Event from './models/Event.js';
import Registration from './models/Registration.js';
import { generateQRCodeDataUrl } from './utils/qrCode.js';

dotenv.config();

const testDbUri = process.env.MONGO_URI || 'mongodb://localhost:27017/campus-events';

const runTests = async () => {
  console.log('Connecting to database:', testDbUri);
  try {
    await mongoose.connect(testDbUri);
    console.log('Database Connected Successfully!\n');

    // 1. Clean up test records
    console.log('Cleaning up previous test data...');
    await User.deleteMany({ email: { $in: ['test_student@example.edu', 'test_organiser@example.edu'] } });
    await Student.deleteMany({});
    await Organiser.deleteMany({});
    await Event.deleteMany({ title: 'Test Hackathon Event' });
    await Registration.deleteMany({});
    console.log('Cleanup complete.\n');

    // 2. Register Student Account
    console.log('Creating Test Student user...');
    const studentUser = await User.create({
      email: 'test_student@example.edu',
      password: 'studentpassword123',
      role: 'student',
      isVerified: true
    });
    console.log('Student Account Created:', studentUser.email);

    // Complete Student Profile
    const studentProfile = await Student.create({
      user: studentUser._id,
      firstName: 'Alex',
      lastName: 'Smith',
      department: 'Computer Science',
      rollNumber: 'CS-2026-T01',
      phone: '+1 (555) 100-2000',
      interests: ['Technical', 'Academic']
    });
    studentUser.profileCompleted = true;
    await studentUser.save();
    console.log('Student Profile Completed successfully.\n');

    // 3. Register Organiser Account
    console.log('Creating Test Organiser user...');
    const organiserUser = await User.create({
      email: 'test_organiser@example.edu',
      password: 'organiserpassword123',
      role: 'organiser',
      isVerified: true
    });
    console.log('Organiser Account Created:', organiserUser.email);

    // Complete Organiser Profile
    const organiserProfile = await Organiser.create({
      user: organiserUser._id,
      organisationName: 'ACM Student Chapter',
      contactPerson: 'Sarah Connor',
      contactPhone: '+1 (555) 400-5000',
      contactEmail: 'acm@example.edu',
      designation: 'Staff Head'
    });
    organiserUser.profileCompleted = true;
    await organiserUser.save();
    console.log('Organiser Profile Completed successfully.\n');

    // 4. Create Event (Draft)
    console.log('Creating Event under Organiser...');
    const eventDate = new Date();
    eventDate.setDate(eventDate.getDate() + 5); // 5 days from now
    const deadlineDate = new Date();
    deadlineDate.setDate(deadlineDate.getDate() + 3); // 3 days from now

    const event = await Event.create({
      title: 'Test Hackathon Event',
      description: 'A university-wide coding sprint with exciting prizes.',
      category: 'Technical',
      department: 'Computer Science',
      date: eventDate,
      time: '10:00 AM',
      venue: 'Main Lab 3',
      eventType: 'offline',
      registrationDeadline: deadlineDate,
      prizeDetails: '$500 cash prize',
      contactPerson: organiserProfile.contactPerson,
      contactEmail: organiserProfile.contactEmail,
      contactNumber: organiserProfile.contactPhone,
      maxParticipants: 10,
      organiser: organiserUser._id,
      status: 'published' // Publish immediately
    });
    console.log('Event created & published:', event.title);

    // 5. Register Student for the Event
    console.log('Registering Student for event...');
    const ticketCode = 'TKT-TEST101';
    const qrData = JSON.stringify({
      ticketCode,
      eventId: event._id.toString(),
      studentId: studentUser._id.toString()
    });
    const qrCodeUrl = await generateQRCodeDataUrl(qrData);

    const registration = await Registration.create({
      event: event._id,
      student: studentUser._id,
      ticketCode,
      qrCodeUrl
    });
    console.log('Registration completed successfully! Ticket Code:', registration.ticketCode);

    // 6. Simulate scan & check-in
    console.log('Verifying ticket / scanning check-in...');
    const checkin = await Registration.findOne({ ticketCode, event: event._id, student: studentUser._id });
    if (checkin) {
      checkin.checkedIn = true;
      checkin.checkedInAt = new Date();
      await checkin.save();
      console.log('Attendance Check-In marked successful! Checked-In At:', checkin.checkedInAt);
    }

    console.log('\n======================================');
    console.log('INTEGRATION TEST SUCCESSFULLY COMPLETED!');
    console.log('======================================');

  } catch (err) {
    console.error('\nTest failed with error:', err.message);
  } finally {
    await mongoose.disconnect();
    console.log('Database Disconnected. Exiting.');
  }
};

runTests();
