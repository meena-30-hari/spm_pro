import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  MessageSquare, 
  Calendar, 
  Droplets, 
  LogOut, 
  Search, 
  Filter, 
  Check, 
  X, 
  Trash2, 
  Plus,
  Clock,
  MapPin,
  AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import type { Complaint, Shutdown, WaterFlow } from '../types';
import { cn } from '../types';

export function AdminDashboard() {
  const [activeTab, setActiveTab] = React.useState<'complaints' | 'shutdowns' | 'flow'>('complaints');
  const [complaints, setComplaints] = React.useState<Complaint[]>([]);
  const [shutdowns, setShutdowns] = React.useState<Shutdown[]>([]);
  const [waterFlow, setWaterFlow] = React.useState<WaterFlow[]>([]);
  const [search, setSearch] = React.useState('');
  const [areaFilter, setAreaFilter] = React.useState('All');
  const navigate = useNavigate();

  // Form states
  const [shutdownForm, setShutdownForm] = React.useState({ area_name: '', shutdown_date: '', start_time: '', end_time: '', reason: '' });
  const [flowForm, setFlowForm] = React.useState({ area_name: '', flow_status: 'Available', date: format(new Date(), 'yyyy-MM-dd'), time: format(new Date(), 'HH:mm'), remarks: '' });

  React.useEffect(() => {
    const user = localStorage.getItem('admin_user');
    if (!user) navigate('/admin/login');
    
    fetchData();
  }, [navigate]);

  const fetchData = async () => {
    const [c, s, f] = await Promise.all([
      fetch('/api/complaints').then(res => res.json()),
      fetch('/api/shutdowns').then(res => res.json()),
      fetch('/api/water-flow').then(res => res.json())
    ]);
    setComplaints(c);
    setShutdowns(s);
    setWaterFlow(f);
  };

  const handleStatusUpdate = async (id: number, status: 'Accepted' | 'Rejected') => {
    await fetch(`/api/complaints/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    fetchData();
    alert(`Complaint #${id} has been ${status.toLowerCase()}`);
  };

  const handleAddShutdown = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/shutdowns', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(shutdownForm)
    });
    setShutdownForm({ area_name: '', shutdown_date: '', start_time: '', end_time: '', reason: '' });
    fetchData();
  };

  const handleAddFlow = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/water-flow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(flowForm)
    });
    setFlowForm({ ...flowForm, remarks: '' });
    fetchData();
  };

  const handleDelete = async (type: 'shutdowns' | 'water-flow', id: number) => {
    if (!confirm('Are you sure you want to delete this record?')) return;
    await fetch(`/api/${type}/${id}`, { method: 'DELETE' });
    fetchData();
  };

  const filteredComplaints = complaints.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) || c.issue.toLowerCase().includes(search.toLowerCase());
    const matchesArea = areaFilter === 'All' || c.area === areaFilter;
    return matchesSearch && matchesArea;
  });

  const areas = ['All', ...new Set(complaints.map(c => c.area))];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-400 flex flex-col fixed h-full">
        <div className="p-6 flex items-center gap-2 text-white border-b border-slate-800">
          <Droplets className="w-6 h-6 text-blue-500" />
          <span className="font-bold text-lg">SPM Admin</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {[
            { id: 'complaints', icon: MessageSquare, label: 'Complaints' },
            { id: 'shutdowns', icon: Calendar, label: 'Shutdowns' },
            { id: 'flow', icon: Droplets, label: 'Water Flow' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
                activeTab === item.id ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "hover:bg-slate-800 hover:text-white"
              )}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={() => { localStorage.removeItem('admin_user'); navigate('/admin/login'); }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-rose-900/20 hover:text-rose-400 transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 capitalize">{activeTab} Management</h1>
            <p className="text-slate-500">Overview and control of {activeTab} records</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-600">
              {format(new Date(), 'EEEE, MMMM do')}
            </div>
          </div>
        </header>

        {activeTab === 'complaints' && (
          <div className="space-y-6">
            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search complaints..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                />
              </div>
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <select
                  value={areaFilter}
                  onChange={e => setAreaFilter(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all appearance-none"
                >
                  {areas.map(area => <option key={area} value={area}>{area}</option>)}
                </select>
              </div>
              <div className="flex items-center justify-end gap-2">
                <span className="text-sm text-slate-500">Total: {filteredComplaints.length}</span>
              </div>
            </div>

            {/* Complaints Table */}
            <div className="corporate-card overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">User</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Issue</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Location</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredComplaints.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-medium text-slate-900">{c.name}</div>
                        <div className="text-xs text-slate-500">{c.phone}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-slate-900 line-clamp-1">{c.issue}</div>
                        <div className="text-xs text-slate-500">{format(new Date(c.created_at), 'MMM d, HH:mm')}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-slate-900">{c.area}, {c.city}</div>
                        {c.gps_location && (
                          <div className="flex items-center gap-1 text-[10px] text-blue-500">
                            <MapPin className="w-3 h-3" />
                            {c.gps_location}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          "px-2.5 py-1 rounded-full text-xs font-bold",
                          c.status === 'Pending' ? "bg-amber-100 text-amber-700" :
                          c.status === 'Accepted' ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                        )}>
                          {c.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {c.status === 'Pending' && (
                            <>
                              <button 
                                onClick={() => handleStatusUpdate(c.id, 'Accepted')}
                                className="p-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-lg transition-colors"
                                title="Accept"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => handleStatusUpdate(c.id, 'Rejected')}
                                className="p-2 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors"
                                title="Reject"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </>
                          )}
                          {c.photo_url && (
                            <button 
                              onClick={() => window.open(c.photo_url)}
                              className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                              title="View Photo"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'shutdowns' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Add Shutdown Form */}
            <div className="lg:col-span-1">
              <div className="corporate-card p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                  <Plus className="w-5 h-5 text-blue-600" />
                  Add Shutdown
                </h3>
                <form onSubmit={handleAddShutdown} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Area Name</label>
                    <input required type="text" value={shutdownForm.area_name} onChange={e => setShutdownForm({ ...shutdownForm, area_name: e.target.value })} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Date</label>
                    <input required type="date" value={shutdownForm.shutdown_date} onChange={e => setShutdownForm({ ...shutdownForm, shutdown_date: e.target.value })} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Start</label>
                      <input required type="time" value={shutdownForm.start_time} onChange={e => setShutdownForm({ ...shutdownForm, start_time: e.target.value })} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">End</label>
                      <input required type="time" value={shutdownForm.end_time} onChange={e => setShutdownForm({ ...shutdownForm, end_time: e.target.value })} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Reason</label>
                    <textarea required value={shutdownForm.reason} onChange={e => setShutdownForm({ ...shutdownForm, reason: e.target.value })} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 resize-none" rows={3}></textarea>
                  </div>
                  <button type="submit" className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all">
                    Save Record
                  </button>
                </form>
              </div>
            </div>

            {/* Shutdown List */}
            <div className="lg:col-span-2 space-y-4">
              {shutdowns.map(s => (
                <div key={s.id} className="corporate-card p-6 flex justify-between items-start group">
                  <div className="flex gap-4">
                    <div className="p-3 bg-amber-50 rounded-xl">
                      <Clock className="w-6 h-6 text-amber-600" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">{s.area_name}</h4>
                      <div className="text-sm text-slate-500 flex items-center gap-2 mt-1">
                        <span>{s.shutdown_date}</span>
                        <span>•</span>
                        <span>{s.start_time} - {s.end_time}</span>
                      </div>
                      <p className="text-sm text-slate-600 mt-2">{s.reason}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDelete('shutdowns', s.id)}
                    className="p-2 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'flow' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Add Flow Form */}
            <div className="lg:col-span-1">
              <div className="corporate-card p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                  <Plus className="w-5 h-5 text-blue-600" />
                  Update Flow
                </h3>
                <form onSubmit={handleAddFlow} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Area Name</label>
                    <input required type="text" value={flowForm.area_name} onChange={e => setFlowForm({ ...flowForm, area_name: e.target.value })} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Status</label>
                    <select value={flowForm.flow_status} onChange={e => setFlowForm({ ...flowForm, flow_status: e.target.value })} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 appearance-none">
                      <option value="Available">Available</option>
                      <option value="Low">Low Pressure</option>
                      <option value="No Water">No Water</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Date</label>
                      <input required type="date" value={flowForm.date} onChange={e => setFlowForm({ ...flowForm, date: e.target.value })} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Time</label>
                      <input required type="time" value={flowForm.time} onChange={e => setFlowForm({ ...flowForm, time: e.target.value })} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Remarks</label>
                    <textarea value={flowForm.remarks} onChange={e => setFlowForm({ ...flowForm, remarks: e.target.value })} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 resize-none" rows={2}></textarea>
                  </div>
                  <button type="submit" className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all">
                    Update Status
                  </button>
                </form>
              </div>
            </div>

            {/* Flow List */}
            <div className="lg:col-span-2 space-y-4">
              {waterFlow.map(f => (
                <div key={f.id} className="corporate-card p-6 flex justify-between items-center group">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "p-3 rounded-xl",
                      f.flow_status === 'Available' ? "bg-emerald-50 text-emerald-600" :
                      f.flow_status === 'Low' ? "bg-amber-50 text-amber-600" : "bg-rose-50 text-rose-600"
                    )}>
                      <Droplets className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">{f.area_name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={cn(
                          "text-xs font-bold uppercase tracking-wider",
                          f.flow_status === 'Available' ? "text-emerald-600" :
                          f.flow_status === 'Low' ? "text-amber-600" : "text-rose-600"
                        )}>
                          {f.flow_status}
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="text-xs text-slate-500">{f.date} at {f.time}</span>
                      </div>
                      {f.remarks && <p className="text-sm text-slate-600 mt-1 italic">"{f.remarks}"</p>}
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDelete('water-flow', f.id)}
                    className="p-2 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
