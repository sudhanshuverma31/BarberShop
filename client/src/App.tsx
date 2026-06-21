import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { initTheme } from './store/slices/themeSlice';
import { LandingPage } from './pages/LandingPage';
import { BookingPage } from './pages/BookingPage';
import { DashboardPage } from './pages/DashboardPage';
import { ShopPage } from './pages/ShopPage';
import { ReviewsPage } from './pages/ReviewsPage';
import { ServicesPage } from './pages/ServicesPage';
import { AuthPage } from './pages/AuthPage';
import { ChatWidget } from './components/chat/ChatWidget';

import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminAppointmentsPage } from './pages/admin/AdminAppointmentsPage';
import { AdminServicesPage } from './pages/admin/AdminServicesPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';
import { AdminShopSettingsPage } from './pages/admin/AdminShopSettingsPage';
import { AdminChatPage } from './pages/admin/AdminChatPage';

import { SpringCursor } from './components/ui/SpringCursor';
import { ScissorsLoader } from './components/ui/ScissorsLoader';
import { Toaster } from 'react-hot-toast';

const App: React.FC = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(initTheme());
  }, [dispatch]);

  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <SpringCursor />
      <ScissorsLoader />
      <Toaster position="top-center" />
      <ChatWidget />
      <Routes>
        {/* User Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/book" element={<BookingPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/reviews" element={<ReviewsPage />} />

        {/* Admin Routes */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="appointments" element={<AdminAppointmentsPage />} />
          <Route path="services" element={<AdminServicesPage />} />
          <Route path="products" element={<AdminProductsPage />} />
          <Route path="settings" element={<AdminShopSettingsPage />} />
          <Route path="chat" element={<AdminChatPage />} />
          <Route path="*" element={<div className="p-8">Page under construction</div>} />
        </Route>
        
      </Routes>
    </Router>
  );
};

export default App;
