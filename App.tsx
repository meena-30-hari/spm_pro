import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Home } from './components/Home';
import { ComplaintForm } from './components/ComplaintForm';
import { AdminLogin } from './components/AdminLogin';
import { AdminDashboard } from './components/AdminDashboard';
import { AboutUs } from './components/AboutUs';
import { ContactUs } from './components/ContactUs';
import { UserLogin } from './components/UserLogin';
import { UserComplaintList } from './components/UserComplaintList';

function ProtectedRoute({ children, type = 'admin' }: { children: React.ReactNode, type?: 'admin' | 'user' }) {
  const user = localStorage.getItem(type === 'admin' ? 'admin_user' : 'user_data');
  if (!user) return <Navigate to={type === 'admin' ? '/admin/login' : '/login'} />;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <Routes>
          <Route path="/admin/dashboard" element={
            <ProtectedRoute type="admin">
              <AdminDashboard />
            </ProtectedRoute>
          } />
          
          <Route path="*" element={
            <>
              <Navbar />
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<AboutUs />} />
                <Route path="/contact" element={<ContactUs />} />
                <Route path="/login" element={<UserLogin />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/complaint" element={<ComplaintForm />} />
                <Route path="/complaints" element={
                  <ProtectedRoute type="user">
                    <UserComplaintList />
                  </ProtectedRoute>
                } />
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </>
          } />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
