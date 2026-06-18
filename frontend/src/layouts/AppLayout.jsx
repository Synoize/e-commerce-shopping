import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import LocationModal from '../components/LocationModal.jsx';

const AppLayout = () => {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Sticky Header Nav */}
      <Header />

      {/* User Location Selection Modal */}
      <LocationModal />

      {/* Main Routing Port */}
      <main className='min-h-[calc(100vh-80px)] '>
        <Outlet />
      </main>

      {/* Store Trust & Links Footer */}
      <Footer />
    </div>
  );
};

export default AppLayout;
