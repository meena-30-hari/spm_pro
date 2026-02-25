import React from 'react';
import { Camera, CheckCircle, Download, Loader2, MapPin, Upload } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import EXIF from 'exif-js';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export function ComplaintForm() {
  const [loading, setLoading] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [complaintId, setComplaintId] = React.useState<number | null>(null);
  const userData = JSON.parse(localStorage.getItem('user_data') || '{}');
  
  const [formData, setFormData] = React.useState({
    user_id: userData.id || null,
    name: userData.name || '',
    phone: '',
    city: '',
    area: '',
    address: '',
    issue: '',
    photo_url: '',
    gps_location: ''
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Extract EXIF data
    EXIF.getData(file as any, function(this: any) {
      const lat = EXIF.getTag(this, "GPSLatitude");
      const lon = EXIF.getTag(this, "GPSLongitude");
      const latRef = EXIF.getTag(this, "GPSLatitudeRef") || "N";
      const lonRef = EXIF.getTag(this, "GPSLongitudeRef") || "E";

      if (lat && lon) {
        const latitude = (lat[0] + lat[1] / 60 + lat[2] / 3600) * (latRef === "S" ? -1 : 1);
        const longitude = (lon[0] + lon[1] / 60 + lon[2] / 3600) * (lonRef === "W" ? -1 : 1);
        setFormData(prev => ({ ...prev, gps_location: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}` }));
      } else {
        // Fallback to browser geolocation if photo lacks metadata
        navigator.geolocation.getCurrentPosition((pos) => {
          setFormData(prev => ({ ...prev, gps_location: `${pos.coords.latitude.toFixed(6)}, ${pos.coords.longitude.toFixed(6)}` }));
        });
      }
    });

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData(prev => ({ ...prev, photo_url: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      const data = await res.json();
      if (data.success) {
        setSubmitted(true);
        setComplaintId(data.id);
      } else {
        setError(data.message || 'Failed to submit complaint');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('SPM Corporate Services', 105, 20, { align: 'center' });
    doc.setFontSize(16);
    doc.text('Complaint Receipt', 105, 30, { align: 'center' });
    
    doc.setFontSize(12);
    const data = [
      ['Complaint ID', `#${complaintId}`],
      ['Name', formData.name],
      ['Phone', formData.phone],
      ['City', formData.city],
      ['Area', formData.area],
      ['Address', formData.address],
      ['Issue', formData.issue],
      ['GPS Location', formData.gps_location || 'Not provided'],
      ['Date', new Date().toLocaleString()]
    ];

    autoTable(doc, {
      startY: 40,
      head: [['Field', 'Details']],
      body: data,
      theme: 'striped',
      headStyles: { fillColor: [37, 99, 235] }
    });

    doc.save(`complaint_${complaintId}.pdf`);
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto py-20 px-4">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="corporate-card p-12 text-center"
        >
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-emerald-600" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Complaint Submitted Successfully</h2>
          <p className="text-slate-600 mb-8">Thank you for bringing this to our attention. Your complaint ID is <span className="font-bold text-blue-600">#{complaintId}</span>. Our team will review it shortly.</p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={downloadPDF}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold flex items-center justify-center gap-2 transition-all"
            >
              <Download className="w-5 h-5" />
              Download Receipt (PDF)
            </button>
            <button
              onClick={() => window.location.href = '/'}
              className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold transition-all"
            >
              Back to Home
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-12 px-4">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Report a Water Issue</h1>
        <p className="text-slate-600">Please provide accurate details to help us resolve the issue quickly.</p>
      </div>

      <form onSubmit={handleSubmit} className="corporate-card p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
            <input
              required
              type="text"
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              placeholder="John Doe"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
            <input
              required
              type="tel"
              value={formData.phone}
              onChange={e => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              placeholder="+1 (555) 000-0000"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">City</label>
            <input
              required
              type="text"
              value={formData.city}
              onChange={e => setFormData({ ...formData, city: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              placeholder="Enter city"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Area</label>
            <select
              required
              value={formData.area}
              onChange={e => setFormData({ ...formData, area: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            >
              <option value="">Select Area</option>
              <option value="Downtown">Downtown</option>
              <option value="North District">North District</option>
              <option value="South Suburbs">South Suburbs</option>
              <option value="East Industrial">East Industrial</option>
              <option value="West Residential">West Residential</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Detailed Address</label>
          <textarea
            required
            rows={3}
            value={formData.address}
            onChange={e => setFormData({ ...formData, address: e.target.value })}
            className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none"
            placeholder="Street name, building number, landmark..."
          ></textarea>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Issue Description</label>
          <textarea
            required
            rows={4}
            value={formData.issue}
            onChange={e => setFormData({ ...formData, issue: e.target.value })}
            className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none"
            placeholder="Describe the water problem in detail..."
          ></textarea>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Upload Photo (Optional)</label>
            <div className="relative">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="photo-upload"
              />
              <label
                htmlFor="photo-upload"
                className="flex items-center justify-center gap-2 w-full px-4 py-3 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all text-slate-600"
              >
                {formData.photo_url ? (
                  <div className="flex items-center gap-2 text-blue-600 font-medium">
                    <CheckCircle className="w-5 h-5" />
                    Photo Selected
                  </div>
                ) : (
                  <>
                    <Camera className="w-5 h-5" />
                    Take or Upload Photo
                  </>
                )}
              </label>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">GPS Location</label>
            <div className="flex items-center gap-2 px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-500">
              <MapPin className="w-5 h-5" />
              <span className="text-sm truncate">
                {formData.gps_location || "Will be captured from photo or browser"}
              </span>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-lg text-sm"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <button
          disabled={loading}
          type="submit"
          className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold rounded-xl shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              <Upload className="w-5 h-5" />
              Submit Complaint
            </>
          )}
        </button>
      </form>
    </div>
  );
}
