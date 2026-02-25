import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, Download, MapPin, Clock, Search, Filter, Loader2, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Complaint } from '../types';
import { cn } from '../types';

export function UserComplaintList() {
  const [complaints, setComplaints] = React.useState<Complaint[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState('');
  const navigate = useNavigate();
  const userData = JSON.parse(localStorage.getItem('user_data') || '{}');

  React.useEffect(() => {
    if (!userData.id) {
      navigate('/login');
      return;
    }
    fetchComplaints();
  }, [userData.id]);

  const fetchComplaints = async () => {
    try {
      const res = await fetch(`/api/user/complaints/${userData.id}`);
      const data = await res.json();
      setComplaints(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = (c: Complaint) => {
    const doc = new jsPDF();
    
    // Header
    doc.setFillColor(37, 99, 235);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text('SPM Corporate Services', 105, 20, { align: 'center' });
    doc.setFontSize(14);
    doc.text('Official Complaint Record', 105, 30, { align: 'center' });

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(12);
    
    const tableData = [
      ['Complaint ID', `#${c.id}`],
      ['User Name', c.name],
      ['Area Name', c.area],
      ['Address', c.address],
      ['Complaint Type', 'Water Supply Issue'],
      ['Description', c.issue],
      ['Date Submitted', format(new Date(c.created_at), 'PPP pp')],
      ['Water Issue Type', 'General'],
      ['Status', c.status],
      ['GPS Location', c.gps_location || 'Not Available']
    ];

    autoTable(doc, {
      startY: 50,
      head: [['Field', 'Details']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235], textColor: [255, 255, 255], fontStyle: 'bold' },
      styles: { fontSize: 10, cellPadding: 5 },
      columnStyles: { 0: { fontStyle: 'bold', cellWidth: 50 } }
    });

    // Add Photo if available
    if (c.photo_url) {
      const finalY = (doc as any).lastAutoTable.finalY || 150;
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('Attached Evidence:', 14, finalY + 15);
      
      try {
        doc.addImage(c.photo_url, 'JPEG', 14, finalY + 20, 80, 60);
      } catch (e) {
        doc.text('[Image could not be rendered in PDF]', 14, finalY + 25);
      }
    }

    // Footer
    const pageHeight = doc.internal.pageSize.height;
    doc.setFontSize(10);
    doc.setTextColor(148, 163, 184);
    doc.text('This is a computer-generated document. No signature required.', 105, pageHeight - 10, { align: 'center' });

    doc.save(`SPM_Complaint_${c.id}.pdf`);
  };

  const filteredComplaints = complaints.filter(c => 
    c.issue.toLowerCase().includes(search.toLowerCase()) || 
    c.area.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">My Complaints</h1>
            <p className="text-slate-500">Track and manage your submitted reports</p>
          </div>
          <button 
            onClick={() => navigate('/complaint')}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
          >
            <Plus className="w-5 h-5" />
            New Complaint
          </button>
        </header>

        <div className="mb-8 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search by issue or area..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm"
          />
        </div>

        <div className="space-y-6">
          {filteredComplaints.length > 0 ? filteredComplaints.map((c) => (
            <motion.div 
              key={c.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="corporate-card p-6 md:p-8 flex flex-col md:flex-row gap-8"
            >
              {c.photo_url && (
                <div className="w-full md:w-48 h-48 rounded-xl overflow-hidden border border-slate-100 flex-shrink-0">
                  <img src={c.photo_url} alt="Issue" className="w-full h-full object-cover" />
                </div>
              )}
              <div className="flex-1 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">#{c.id}</span>
                    <span className={cn(
                      "px-3 py-1 rounded-full text-xs font-bold",
                      c.status === 'Pending' ? "bg-amber-100 text-amber-700" :
                      c.status === 'Accepted' ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                    )}>
                      {c.status}
                    </span>
                  </div>
                  <div className="text-sm text-slate-400 flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    {format(new Date(c.created_at), 'MMM d, yyyy')}
                  </div>
                </div>
                
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{c.area} - Water Issue</h3>
                  <p className="text-slate-600 line-clamp-2">{c.issue}</p>
                </div>

                <div className="flex flex-wrap items-center gap-6 text-sm text-slate-500">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-blue-500" />
                    {c.address}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-end">
                  <button 
                    onClick={() => downloadPDF(c)}
                    className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg font-bold transition-all"
                  >
                    <Download className="w-4 h-4" />
                    Download PDF
                  </button>
                </div>
              </div>
            </motion.div>
          )) : (
            <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
              <MessageSquare className="w-12 h-12 text-slate-200 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-slate-900 mb-2">No complaints found</h3>
              <p className="text-slate-500">You haven't submitted any water issues yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
