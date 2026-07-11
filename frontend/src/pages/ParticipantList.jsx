import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../utils/api.js';
import { TableSkeleton } from '../components/LoadingSkeleton.jsx';
import QRCodeScannerModal from '../components/QRCodeScannerModal.jsx';
import { 
  ArrowLeft, FileSpreadsheet, Scan, CheckCircle, Award, AlertTriangle 
} from 'lucide-react';
import confetti from 'canvas-confetti';

const ParticipantList = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Certificate processing cache
  const [processingCert, setProcessingCert] = useState(null);
  const [certificatesIssued, setCertificatesIssued] = useState([]);

  // Scanner modal state
  const [scannerOpen, setScannerOpen] = useState(false);

  const fetchParticipants = async () => {
    try {
      setLoading(true);
      
      const eventRes = await api.get(`/events/${eventId}`);
      setEvent(eventRes.data);

      const partsRes = await api.get(`/registrations/event/${eventId}`);
      setParticipants(partsRes.data);

    } catch (err) {
      console.error(err);
      alert('Could not retrieve participants list');
      navigate('/organiser-dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParticipants();
  }, [eventId]);

  // Export CSV download direct trigger
  const handleExportCSV = () => {
    // Direct link to backend API endpoint which serves CSV file download
    const token = localStorage.getItem('token');
    const exportUrl = `http://localhost:5000/api/registrations/event/${eventId}/export?token=${token}`;
    
    // We create a temporary download link with auth headers or use standard fetch
    api.get(`/registrations/event/${eventId}/export`, { responseType: 'blob' })
      .then((res) => {
        const url = window.URL.createObjectURL(new Blob([res.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `participants_${event.title.replace(/\s+/g, '_')}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      })
      .catch((err) => {
        console.error(err);
        alert('Failed to download CSV report');
      });
  };

  // Check-in participant manually helper
  const handleManualCheckIn = async (ticketCode, studentId) => {
    try {
      await api.post('/registrations/check-in', {
        ticketCode,
        eventId,
        studentId
      });

      // Update local state list
      setParticipants(prev => prev.map(p => 
        p.studentId === studentId ? { ...p, checkedIn: true, checkedInAt: new Date().toISOString() } : p
      ));

      confetti({
        particleCount: 50,
        spread: 60,
        colors: ['#22C55E']
      });

    } catch (err) {
      alert(err.response?.data?.message || 'Check-in failed');
    }
  };

  // Issue certificate helper
  const handleIssueCertificate = async (studentId) => {
    setProcessingCert(studentId);
    try {
      await api.post(`/registrations/event/${eventId}/student/${studentId}/certificate`);
      setCertificatesIssued(prev => [...prev, studentId]);
      
      confetti({
        particleCount: 80,
        spread: 70,
        colors: ['#2563EB', '#7C3AED']
      });

    } catch (err) {
      alert(err.response?.data?.message || 'Certificate generation failed');
    } finally {
      setProcessingCert(null);
    }
  };

  const handleScanSuccess = (updatedReg) => {
    // Refresh participant list
    fetchParticipants();
  };

  if (loading) {
    return <TableSkeleton rows={8} />;
  }

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate('/organiser-dashboard')}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-xl"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-3xl font-black text-slate-800 dark:text-slate-100">Registrations</h2>
            <span className="text-xs text-slate-400 font-bold uppercase">{event?.title}</span>
          </div>
        </div>

        <div className="flex gap-2">
          <button 
            onClick={() => setScannerOpen(true)}
            className="btn-primary py-2.5 px-4 text-xs font-bold bg-primary-600 hover:bg-primary-700"
          >
            <Scan className="w-4 h-4" />
            Scan QR Pass
          </button>
          <button 
            onClick={handleExportCSV}
            className="btn-outline py-2.5 px-4 text-xs font-bold"
          >
            <FileSpreadsheet className="w-4 h-4 text-green-600" />
            Export CSV Report
          </button>
        </div>
      </div>

      {/* Participant list card */}
      <div className="glass-card p-6 bg-white dark:bg-slate-900 overflow-hidden">
        {participants.length === 0 ? (
          <div className="text-center py-16 space-y-3">
            <AlertTriangle className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="font-extrabold text-lg text-slate-700">No Participants Registered Yet</h3>
            <p className="text-slate-500 text-xs">Once students register for this event, they will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b dark:border-slate-800 text-slate-400 uppercase font-bold">
                  <th className="py-3 px-4">Ticket</th>
                  <th className="py-3 px-4">Roll Number</th>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Checked In</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {participants.map((p) => {
                  const hasCert = certificatesIssued.includes(p.studentId);
                  return (
                    <tr key={p._id} className="border-b dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-950/40">
                      <td className="py-4 px-4 font-bold text-slate-800 dark:text-slate-200 tracking-wider">
                        {p.ticketCode}
                      </td>
                      <td className="py-4 px-4 font-bold text-primary-500 select-all">{p.rollNumber}</td>
                      <td className="py-4 px-4 space-y-0.5">
                        <div className="font-bold">{p.firstName} {p.lastName}</div>
                        <div className="text-[10px] text-slate-400">{p.email}</div>
                      </td>
                      <td className="py-4 px-4 text-slate-500">{p.department}</td>
                      <td className="py-4 px-4">
                        {p.checkedIn ? (
                          <div className="space-y-1">
                            <span className="badge badge-success">Checked In</span>
                            <span className="text-[9px] text-slate-400 block">
                              {new Date(p.checkedInAt).toLocaleTimeString()}
                            </span>
                          </div>
                        ) : (
                          <span className="badge badge-warning">Awaiting Scan</span>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center justify-center gap-2">
                          {!p.checkedIn && (
                            <button
                              onClick={() => handleManualCheckIn(p.ticketCode, p.studentId)}
                              className="bg-green-600 hover:bg-green-700 text-white font-bold py-1 px-2 rounded text-[10px]"
                            >
                              Check In
                            </button>
                          )}
                          
                          {p.checkedIn && (
                            <button
                              disabled={processingCert === p.studentId || hasCert}
                              onClick={() => handleIssueCertificate(p.studentId)}
                              className={`py-1 px-2.5 rounded font-bold text-[10px] flex items-center gap-1 transition-all ${hasCert ? 'bg-green-50 text-green-600 dark:bg-green-950/20 dark:text-green-400 border border-green-200' : 'bg-primary-600 hover:bg-primary-700 text-white shadow shadow-primary-500/10'}`}
                            >
                              <Award className="w-3.5 h-3.5" />
                              {hasCert ? 'Issued' : processingCert === p.studentId ? 'Issuing...' : 'Issue Certificate'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Camera-mock scan modal popup */}
      <QRCodeScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        eventId={eventId}
        onScanSuccess={handleScanSuccess}
      />
    </div>
  );
};

export default ParticipantList;
