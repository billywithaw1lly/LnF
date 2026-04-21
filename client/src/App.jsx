import React, { useState, useEffect } from 'react';
import { account } from './lib/appwrite';
import Navbar from './components/Navbar';
import ReportForm from './components/ReportForm';
import NoticeBoard from './components/NoticeBoard';
import Footer from './components/Footer';
import AdminPanel from './components/AdminPanel';

function App() {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('lost');
  const [adminUser, setAdminUser] = useState(null);
  const [adminChecked, setAdminChecked] = useState(false);

  // On mount, check if there's already an active admin session
  useEffect(() => {
    account.get()
      .then(user => {
        if (user.labels?.includes('admin')) {
          setAdminUser(user);
        }
      })
      .catch(() => {})
      .finally(() => setAdminChecked(true));
  }, []);

  const handleLogout = () => setAdminUser(null);

  // Don't render anything until we've checked for an existing session
  if (!adminChecked) return null;

  // If logged in as admin, show the admin panel instead of the main app
  if (adminUser) {
    return <AdminPanel onLogout={handleLogout} />;
  }

  return (
    <div className="min-h-screen bg-almond-50 flex flex-col">

      <Navbar onSearch={setSearchTerm} />

      <main className="grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <section className="mb-12 text-center flex flex-col items-center">
          <h2 className="text-4xl md:text-6xl font-black text-charcoal-900 mb-4 tracking-tighter">
            Community <span className="text-baltic-600">Notice Board</span>
          </h2>

          {/* Tab Switcher */}
          <div className="flex bg-oak-100 p-1 rounded-2xl mt-6">
            <button
              onClick={() => setActiveTab('lost')}
              className={`px-6 py-2 rounded-xl font-black text-sm transition-all ${
                activeTab === 'lost' ? 'bg-white text-baltic-600 shadow-sm' : 'text-oak-600'
              }`}
            >
              LOST ITEMS
            </button>
            <button
              onClick={() => setActiveTab('claimed')}
              className={`px-6 py-2 rounded-xl font-black text-sm transition-all ${
                activeTab === 'claimed' ? 'bg-white text-charcoal-500 shadow-sm' : 'text-oak-600'
              }`}
            >
              REUNITED (Last 15d)
            </button>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            <div className="sticky top-24">
              <ReportForm onUploadSuccess={() => setActiveTab('lost')} />
            </div>
          </div>

          <div className="lg:col-span-8">
            <NoticeBoard searchTerm={searchTerm} activeTab={activeTab} />
          </div>
        </div>
      </main>

      {/* Triple-click the copyright text in the footer to open admin login */}
      <Footer onAdminLogin={(user) => setAdminUser(user)} />

    </div>
  );
}

export default App;