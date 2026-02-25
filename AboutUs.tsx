import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Target, Droplets, Users } from 'lucide-react';

export function AboutUs() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative py-20 bg-slate-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <img 
            src="https://picsum.photos/seed/corporate/1920/1080" 
            alt="About Background" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold mb-6"
          >
            About SPM Corporate Services
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-slate-300 max-w-3xl mx-auto"
          >
            Leading the way in modern water supply management and community service excellence.
          </motion.p>
        </div>
      </section>

      {/* Description Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl font-bold text-slate-900 mb-6">Our Management System</h2>
              <p className="text-lg text-slate-600 mb-6 leading-relaxed">
                SPM Corporate Services provides a state-of-the-art water complaint management system designed to bridge the gap between citizens and utility providers. Our platform allows for real-time reporting of water-related issues, ensuring that every concern is tracked, analyzed, and resolved with maximum efficiency.
              </p>
              <p className="text-lg text-slate-600 leading-relaxed">
                By leveraging GPS technology and automated workflows, we ensure that maintenance teams are dispatched accurately and that users are kept informed throughout the resolution process.
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="rounded-2xl overflow-hidden shadow-2xl"
            >
              <img src="https://picsum.photos/seed/tech/800/600" alt="Technology" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div 
              whileHover={{ y: -5 }}
              className="p-10 bg-white rounded-2xl shadow-sm border border-slate-100"
            >
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-6">
                <Target className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-4">Our Mission</h3>
              <p className="text-slate-600 text-lg">
                To provide seamless, transparent, and efficient water management solutions that enhance the quality of life for every citizen through innovation and dedicated service.
              </p>
            </motion.div>
            <motion.div 
              whileHover={{ y: -5 }}
              className="p-10 bg-white rounded-2xl shadow-sm border border-slate-100"
            >
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-6">
                <ShieldCheck className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-4">Our Commitment</h3>
              <p className="text-slate-600 text-lg">
                We are committed to sustainability, accountability, and rapid response. Our goal is to ensure that no water issue goes unresolved and no community is left behind.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Our Core Services</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">Comprehensive solutions for modern water infrastructure management.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Droplets, title: 'Issue Reporting', desc: 'Real-time submission of water leaks, pressure issues, and quality concerns with GPS tracking.' },
              { icon: Users, title: 'Community Alerts', desc: 'Instant notifications regarding scheduled maintenance and emergency shutdowns.' },
              { icon: ShieldCheck, title: 'Quality Assurance', desc: 'Rigorous monitoring and reporting systems to maintain high standards of water supply.' }
            ].map((service, i) => (
              <div key={i} className="text-center p-8">
                <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <service.icon className="w-8 h-8 text-blue-400" />
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-3">{service.title}</h4>
                <p className="text-slate-600">{service.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
