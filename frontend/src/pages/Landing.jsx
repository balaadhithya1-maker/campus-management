import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Sparkles, Calendar, Award, ShieldCheck, Mail, Phone, MapPin, ArrowRight 
} from 'lucide-react';

const Landing = () => {
  const features = [
    {
      title: "Real-time Event Management",
      desc: "Instant event publication, registration limit counters, and real-time updates for the entire student community.",
      icon: Calendar,
      color: "text-primary-500 bg-primary-50 dark:bg-primary-950/40"
    },
    {
      title: "AI-based Recommendations",
      desc: "Smart, content-based recommendation engine suggesting events matching your department and interests.",
      icon: Sparkles,
      color: "text-secondary-500 bg-secondary-50 dark:bg-secondary-950/40"
    },
    {
      title: "Verified Credentials",
      desc: "Attendance scanning via tickets QR code. Automated generation and download of certificates of participation.",
      icon: Award,
      color: "text-green-600 bg-green-50 dark:bg-green-950/40"
    },
    {
      title: "Role-Based Access Control",
      desc: "Secured user interfaces tailored for Students (registrations, bookmarks, history) and Organisers (CRUD, analytics, scans).",
      icon: ShieldCheck,
      color: "text-amber-500 bg-amber-50 dark:bg-amber-950/40"
    }
  ];

  return (
    <div className="space-y-24 pb-20">
      {/* Hero Section */}
      <section className="relative pt-12 flex flex-col items-center text-center max-w-4xl mx-auto space-y-8">
        <div className="inline-flex items-center gap-2 px-4.5 py-1.5 rounded-full bg-primary-50 border border-primary-100 text-primary-600 text-xs font-semibold dark:bg-primary-950/40 dark:border-primary-900/50 dark:text-primary-400">
          <Sparkles className="w-3.5 h-3.5" />
          Simplifying Campus Life
        </div>

        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100 leading-[1.15]">
          Manage and Discover <br />
          <span className="bg-gradient-to-r from-primary-600 to-secondary-500 bg-clip-text text-transparent">
            Campus Events
          </span>{' '}
          In One Single Portal
        </h1>

        <p className="text-slate-500 dark:text-slate-400 text-base md:text-lg max-w-2xl leading-relaxed">
          The ultimate campus event ecosystem. Secure registration, digital ticket QR code check-ins, AI recommendation matching, and automatic participation certificate generation.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link to="/register" className="btn-primary text-base px-8 py-3">
            Get Started
            <ArrowRight className="w-5 h-5" />
          </Link>
          <a href="#features" className="btn-outline text-base px-8 py-3 bg-white/50 backdrop-blur-md">
            Learn More
          </a>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="glass-card p-8 md:p-12 grid md:grid-cols-2 gap-12 items-center bg-white dark:bg-slate-900">
        <div className="space-y-6">
          <h2 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100">
            Empowering Campus Engagement
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
            Our campus platform connects event organizers, student groups, departments, and participants. We bridge the gap between creative club ideas and engaged student audiences.
          </p>
          <div className="grid grid-cols-3 gap-6 pt-4">
            <div>
              <p className="text-3xl font-black text-primary-600">50+</p>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase">Weekly Events</span>
            </div>
            <div>
              <p className="text-3xl font-black text-secondary-500">2.5k+</p>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase">Active Students</span>
            </div>
            <div>
              <p className="text-3xl font-black text-green-600">98%</p>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase">Check-in Rate</span>
            </div>
          </div>
        </div>
        <div className="relative aspect-video rounded-3xl overflow-hidden shadow-2xl bg-slate-100 dark:bg-slate-800 border dark:border-slate-800 animate-float">
          <img 
            src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=60" 
            alt="Campus Seminar"
            className="object-cover w-full h-full"
          />
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <h2 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100">
            Stunning Features Built For Campus Life
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Everything you need, whether you are coordinating inter-college events or searching for coding workshops.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feat, idx) => (
            <div 
              key={idx} 
              className="glass-card p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 hover:shadow-premium-hover hover:scale-[1.01] transition-all duration-300"
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-5 ${feat.color}`}>
                <feat.icon className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-base text-slate-800 dark:text-slate-100 mb-2">
                {feat.title}
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">
                {feat.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="glass-card p-8 md:p-12 grid md:grid-cols-2 gap-12 bg-white dark:bg-slate-900">
        <div className="space-y-6">
          <h2 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100">
            Get in touch
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
            Need support hosting major university competitions? Or have feedback on the website? Contact the student admin board directly.
          </p>
          <div className="space-y-4 pt-4">
            <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
              <Mail className="w-5 h-5 text-primary-500" />
              <span className="text-sm">support@campusevents.edu</span>
            </div>
            <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
              <Phone className="w-5 h-5 text-primary-500" />
              <span className="text-sm">+1 (555) 123-4567</span>
            </div>
            <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
              <MapPin className="w-5 h-5 text-primary-500" />
              <span className="text-sm">Administration Wing, Block A, Central Campus</span>
            </div>
          </div>
        </div>

        <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Name</label>
              <input type="text" placeholder="John Doe" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Email</label>
              <input type="email" placeholder="john@university.edu" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Subject</label>
            <input type="text" placeholder="Club event queries" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Message</label>
            <textarea placeholder="Type your message here..." rows="4" />
          </div>
          <button type="button" className="btn-primary w-full">
            Submit Message
          </button>
        </form>
      </section>
    </div>
  );
};

export default Landing;
