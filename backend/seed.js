import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Student from './models/Student.js';
import Organiser from './models/Organiser.js';
import Event from './models/Event.js';
import Registration from './models/Registration.js';
import Feedback from './models/Feedback.js';

dotenv.config();

const dbUri = process.env.MONGO_URI || 'mongodb://localhost:27017/campus-events';

const seedData = async () => {
  console.log('Connecting to database for seeding:', dbUri);
  try {
    await mongoose.connect(dbUri);
    console.log('Database Connected.');

    // Clear existing data
    console.log('Clearing old collections...');
    await User.deleteMany({});
    await Student.deleteMany({});
    await Organiser.deleteMany({});
    await Event.deleteMany({});
    await Registration.deleteMany({});
    await Feedback.deleteMany({});

    console.log('Collections cleared. Seeding accounts...');

    // 1. Create Student Account
    const studentUser = await User.create({
      email: 'student@example.edu',
      password: 'password123',
      role: 'student',
      isVerified: true,
      profileCompleted: true
    });

    await Student.create({
      user: studentUser._id,
      firstName: 'Jane',
      lastName: 'Doe',
      department: 'Computer Science',
      rollNumber: 'CS-2024-001',
      phone: '+1 (555) 123-4567',
      interests: ['Technical', 'Academic', 'Sports']
    });
    console.log('Created Student Account: student@example.edu / password123');

    // 2. Create Organiser Account
    const organiserUser = await User.create({
      email: 'organiser@example.edu',
      password: 'password123',
      role: 'organiser',
      isVerified: true,
      profileCompleted: true
    });

    const organiserProfile = await Organiser.create({
      user: organiserUser._id,
      organisationName: 'University Event Club',
      contactPerson: 'David Miller',
      contactPhone: '+1 (555) 987-6543',
      contactEmail: 'events@university.edu',
      designation: 'Activity Coordinator'
    });
    console.log('Created Organiser Account: organiser@example.edu / password123');

    // 3. Create Sample Events
    const now = new Date();
    
    // Future dates
    const date1 = new Date(); date1.setDate(now.getDate() + 10);
    const date2 = new Date(); date2.setDate(now.getDate() + 15);
    const date3 = new Date(); date3.setDate(now.getDate() + 20);
    const date4 = new Date(); date4.setDate(now.getDate() + 5);

    // Deadlines
    const dead1 = new Date(); dead1.setDate(now.getDate() + 8);
    const dead2 = new Date(); dead2.setDate(now.getDate() + 12);
    const dead3 = new Date(); dead3.setDate(now.getDate() + 18);
    const dead4 = new Date(); dead4.setDate(now.getDate() + 3);

    console.log('Seeding campus events...');
    const events = await Event.create([
      {
        title: 'Annual Coding Hackathon 2026',
        description: 'Join the ultimate 24-hour coding challenge. Solve real-world problems and win cash prizes! Refreshments provided.',
        category: 'Technical',
        department: 'Computer Science',
        date: date1,
        time: '09:00 AM - 09:00 AM',
        venue: 'Engineering Hall, Lab 4',
        eventType: 'offline',
        locationUrl: 'https://maps.google.com',
        registrationDeadline: dead1,
        prizeDetails: '$1,000 Cash + Certificates',
        contactPerson: 'David Miller',
        contactEmail: 'events@university.edu',
        contactNumber: '+1 (555) 987-6543',
        maxParticipants: 50,
        organiser: organiserUser._id,
        status: 'published'
      },
      {
        title: 'Campus Cricket Championship',
        description: 'Inter-department T20 cricket tournament. Represent your department and claim the university cup!',
        category: 'Sports',
        department: 'All',
        date: date2,
        time: '08:00 AM - 05:00 PM',
        venue: 'Main Campus Cricket Ground',
        eventType: 'offline',
        locationUrl: 'https://maps.google.com',
        registrationDeadline: dead2,
        prizeDetails: 'Champion Cup & Individual Medals',
        contactPerson: 'David Miller',
        contactEmail: 'events@university.edu',
        contactNumber: '+1 (555) 987-6543',
        maxParticipants: 100,
        organiser: organiserUser._id,
        status: 'published'
      },
      {
        title: 'Spring Fusion Dance & Music Night',
        description: 'Showcase your artistic talent! Cultural dances, acoustic music sets, and theatrical performances.',
        category: 'Cultural',
        department: 'Humanities',
        date: date3,
        time: '06:00 PM - 10:00 PM',
        venue: 'Central Auditorium',
        eventType: 'offline',
        locationUrl: 'https://maps.google.com',
        registrationDeadline: dead3,
        prizeDetails: 'Best Performance Award & Gift Vouchers',
        contactPerson: 'David Miller',
        contactEmail: 'events@university.edu',
        contactNumber: '+1 (555) 987-6543',
        maxParticipants: 200,
        organiser: organiserUser._id,
        status: 'published'
      },
      {
        title: 'AI & Future of Technology Symposium',
        description: 'A global virtual symposium discussing artificial intelligence, deep learning, and ethical tech policies.',
        category: 'Academic',
        department: 'Computer Science',
        date: date4,
        time: '02:00 PM - 05:00 PM',
        venue: 'Online / Zoom Webinar',
        eventType: 'online',
        locationUrl: 'https://zoom.us',
        registrationDeadline: dead4,
        prizeDetails: 'Participation Certificates',
        contactPerson: 'David Miller',
        contactEmail: 'events@university.edu',
        contactNumber: '+1 (555) 987-6543',
        maxParticipants: 300,
        organiser: organiserUser._id,
        status: 'published'
      }
    ]);

    console.log(`Seeded ${events.length} events successfully.`);

    console.log('\n======================================');
    console.log('DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    console.log('======================================');

  } catch (err) {
    console.error('Seeding failed:', err.message);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected database connection.');
  }
};

seedData();
