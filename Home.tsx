import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Droplets, Info, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Shutdown, WaterFlow } from '../types';
import { cn } from '../types';

export function Home() {
  const [shutdowns, setShutdowns] = React.useState<Shutdown[]>([]);
  const [waterFlow, setWaterFlow] = React.useState<WaterFlow[]>([]);

  React.useEffect(() => {
    fetch('/api/shutdowns').then(res => res.json()).then(setShutdowns);
    fetch('/api/water-flow').then(res => res.json()).then(setWaterFlow);
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden bg-slate-900">
        <div className="absolute inset-0 opacity-20">
          <img 
            src="https://picsum.photos/seed/water/1920/1080" 
            alt="Background" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-900/50 to-slate-900" />
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 tracking-tight">
              Reliable Water Services for <br />
              <span className="text-blue-400">Our Community</span>
            </h1>
            <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto">
              Ensuring sustainable water supply and efficient issue resolution for a better tomorrow.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/complaint"
                className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-600/20"
              >
                Submit Issue Report
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/admin/login"
                className="w-full sm:w-auto px-8 py-4 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl font-semibold backdrop-blur-sm transition-all"
              >
                Admin Access
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          
          {/* Shutdowns Table */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="corporate-card p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-amber-100 rounded-lg">
                <Calendar className="w-6 h-6 text-amber-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Maintenance Schedule</h2>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="pb-4 font-semibold text-slate-600">Area</th>
                    <th className="pb-4 font-semibold text-slate-600">Date</th>
                    <th className="pb-4 font-semibold text-slate-600">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {shutdowns.length > 0 ? shutdowns.map((s) => (
                    <tr key={s.id} className="group hover:bg-slate-50 transition-colors">
                      <td className="py-4 text-slate-900 font-medium">{s.area_name}</td>
                      <td className="py-4 text-slate-600">{s.shutdown_date}</td>
                      <td className="py-4 text-slate-600">{s.start_time} - {s.end_time}</td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={3} className="py-8 text-center text-slate-400 italic">No scheduled maintenance</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* Water Flow Table */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="corporate-card p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Droplets className="w-6 h-6 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Live Water Flow Status</h2>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="pb-4 font-semibold text-slate-600">Area</th>
                    <th className="pb-4 font-semibold text-slate-600">Status</th>
                    <th className="pb-4 font-semibold text-slate-600">Last Update</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {waterFlow.length > 0 ? waterFlow.map((f) => (
                    <tr key={f.id} className="group hover:bg-slate-50 transition-colors">
                      <td className="py-4 text-slate-900 font-medium">{f.area_name}</td>
                      <td className="py-4">
                        <span className={cn(
                          "px-2 py-1 rounded-full text-xs font-semibold",
                          f.flow_status === 'Available' ? "bg-emerald-100 text-emerald-700" :
                          f.flow_status === 'Low' ? "bg-amber-100 text-amber-700" : "bg-rose-100 text-rose-700"
                        )}>
                          {f.flow_status}
                        </span>
                      </td>
                      <td className="py-4 text-slate-600">{f.date} at {f.time}</td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={3} className="py-8 text-center text-slate-400 italic">No status updates available</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      </main>

      {/* About Section */}
      <section id="about" className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Why Choose SPM Corporate?</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">We are dedicated to providing world-class water management solutions with transparency and accountability.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: ShieldCheck, title: 'Secure & Reliable', desc: 'Advanced monitoring systems ensure consistent water quality and supply.' },
              { icon: Phone, title: '24/7 Support', desc: 'Our dedicated team is always ready to address your concerns and issues.' },
              { icon: Info, title: 'Transparent Info', desc: 'Real-time updates on maintenance and water flow for all service areas.' },
            ].map((feature, i) => (
              <div key={i} className="p-8 rounded-2xl bg-slate-50 border border-slate-100 text-center">
                <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mx-auto mb-6">
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="corporate-card overflow-hidden grid grid-cols-1 md:grid-cols-2">
            <div className="p-12 bg-blue-600 text-white">
              <h2 className="text-3xl font-bold mb-6">Get in Touch</h2>
              <p className="text-blue-100 mb-8">Have questions or need assistance? Our team is here to help you with any water-related queries.</p>
              
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <MapPin className="w-6 h-6 text-blue-300" />
                  <span>123 Corporate Plaza, Water Street, City Center</span>
                </div>
                <div className="flex items-center gap-4">
                  <Phone className="w-6 h-6 text-blue-300" />
                  <span>+1 (555) 123-4567</span>
                </div>
                <div className="flex items-center gap-4">
                  <Droplets className="w-6 h-6 text-blue-300" />
                  <span>support@spmcorporate.com</span>
                </div>
              </div>
            </div>
            <div className="p-12 bg-white">
              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                  <input type="text" className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                  <input type="email" className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Message</label>
                  <textarea rows={4} className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none"></textarea>
                </div>
                <button className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors">
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 py-12 text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-6">
            <Droplets className="w-6 h-6 text-blue-500" />
            <span className="text-xl font-bold text-white">SPM Corporate Services</span>
          </div>
          <p className="mb-8">© 2026 SPM Corporate Services. All rights reserved.</p>
          <div className="flex justify-center space-x-6">
            <Link to="/about" className="hover:text-white transition-colors">About Us</Link>
            <Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link>
            <Link to="/admin/login" className="hover:text-white transition-colors">Admin Login</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
