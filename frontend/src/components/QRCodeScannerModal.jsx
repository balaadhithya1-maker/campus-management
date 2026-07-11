import React, { useState } from 'react';
import { X, Camera, Scan, CheckCircle, AlertTriangle } from 'lucide-react';
import api from '../utils/api.js';
import confetti from 'canvas-confetti';

const QRCodeScannerModal = ({ isOpen, onClose, eventId, onScanSuccess }) => {
  const [ticketInput, setTicketInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!isOpen) return null;

  const handleScanSubmit = async (e) => {
    e.preventDefault();
    if (!ticketInput.trim()) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      let parsedData;
      try {
        // Try parsing the input as JSON (which is how the QR codes are generated)
        parsedData = JSON.parse(ticketInput);
      } catch (err) {
        // If not JSON, it might just be the direct ticket code
        // We will mock the rest based on expected fields or search backend directly
        // But standard scanner passes the JSON structure
        setError('Invalid QR payload format. Must be JSON string.');
        setLoading(false);
        return;
      }

      const { ticketCode, eventId: qrEventId, studentId } = parsedData;

      if (qrEventId !== eventId) {
        setError('Ticket belongs to a different event!');
        setLoading(false);
        return;
      }

      const { data } = await api.post('/registrations/check-in', {
        ticketCode,
        eventId,
        studentId
      });

      setSuccess(data.message || 'Check-in successful!');
      
      // Fire confetti
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#2563EB', '#7C3AED', '#22C55E']
      });

      if (onScanSuccess) {
        onScanSuccess(data.registration);
      }
      
      setTicketInput('');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Check-in failed. Invalid ticket.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass-card bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 w-full max-w-md overflow-hidden flex flex-col p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Scan className="w-5 h-5 text-primary-500" />
            <h3 className="font-extrabold text-lg">QR Ticket Check-In</h3>
          </div>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Pulsing Scan Finder */}
        <div className="my-6 aspect-square w-64 mx-auto border-2 border-dashed border-primary-500/50 rounded-2xl relative bg-slate-50 dark:bg-slate-950 overflow-hidden flex flex-col items-center justify-center p-4">
          <div className="absolute inset-0 bg-gradient-to-b from-primary-500/10 to-transparent animate-pulse" />
          <div className="w-16 h-16 rounded-full bg-primary-100 dark:bg-primary-950/40 flex items-center justify-center text-primary-600 mb-2 relative z-10">
            <Camera className="w-8 h-8" />
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase relative z-10">
            Camera active
          </span>
          <div className="absolute top-0 bottom-0 left-0 right-0 border-2 border-primary-500 rounded-2xl animate-ping opacity-15 pointer-events-none" />
        </div>

        {/* Form to simulate QR scan string */}
        <form onSubmit={handleScanSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 dark:text-slate-400 mb-1.5">
              Paste QR Scan Data / Ticket JSON
            </label>
            <textarea
              value={ticketInput}
              onChange={(e) => setTicketInput(e.target.value)}
              placeholder='Paste QR Code data string (e.g. {"ticketCode":"TKT-XXXX","eventId":"...","studentId":"..."})'
              rows="3"
              className="text-xs font-mono"
            />
          </div>

          {error && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 text-xs rounded-xl flex items-center gap-2 font-medium">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 bg-green-50 dark:bg-green-950/20 text-green-600 dark:text-green-400 text-xs rounded-xl flex items-center gap-2 font-medium">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading || !ticketInput}
            className="w-full btn-primary"
          >
            {loading ? 'Verifying Ticket...' : 'Verify Attendee'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default QRCodeScannerModal;
