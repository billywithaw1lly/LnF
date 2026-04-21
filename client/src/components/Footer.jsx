import React, { useState } from 'react';
import AdminLoginModal from './AdminLoginModal';
import AdminPanel from './AdminPanel';

const Footer = ({ onAdminLogin }) => {
  const [showLogin, setShowLogin] = useState(false);

  return (
    <>
      <footer className="bg-oak-950 text-oak-200 py-12 px-6 mt-16">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 items-center">

          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-baltic-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-black">L</span>
              </div>
              <span className="text-xl font-black text-white tracking-tighter">LnF Portal.</span>
            </div>
            <p className="text-sm text-oak-400 max-w-xs">
              A community-driven platform for students to find lost items and report found ones. Built with Appwrite Cloud.
            </p>
          </div>

          <div className="flex flex-col gap-2 text-sm font-medium">
            <h4 className="text-oak-100 font-bold mb-2 uppercase tracking-widest text-xs">Navigation</h4>
            <a href="#" className="hover:text-baltic-400 transition-colors">Notice Board</a>
            <a href="#" className="hover:text-baltic-400 transition-colors">Report an Item</a>
            <a href="#" className="hover:text-baltic-400 transition-colors">Privacy Policy</a>
          </div>

          <div className="md:text-right">
            <p className="text-xs text-oak-500 uppercase tracking-widest font-bold">Developed By</p>
            <p
              onClick={() => setShowLogin(true)}
              className="text-lg font-black text-white italic cursor-pointer hover:text-baltic-400 transition-colors select-none"
            >Priyanshu Pratik</p>
            <div className="mt-4 flex md:justify-end gap-4">
              <div className="w-8 h-8 bg-oak-900 rounded-full border border-oak-800 hover:border-baltic-500 transition-colors cursor-pointer"></div>
              <div className="w-8 h-8 bg-oak-900 rounded-full border border-oak-800 hover:border-baltic-500 transition-colors cursor-pointer"></div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto border-t border-oak-900 mt-10 pt-6 text-center text-[10px] uppercase tracking-[0.2em] font-bold text-oak-600">
            &copy; {new Date().getFullYear()} LnF Portal — All Rights Reserved.
        </div>
      </footer>

      {showLogin && (
        <AdminLoginModal
          onClose={() => setShowLogin(false)}
          onLoginSuccess={(user) => {
            setShowLogin(false);
            if (onAdminLogin) onAdminLogin(user);
          }}
        />
      )}
    </>
  );
};

export default Footer;