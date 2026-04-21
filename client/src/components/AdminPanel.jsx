import React, { useEffect, useState } from 'react';
import { databases, account, APPWRITE_CONFIG } from '../lib/appwrite';
import { Query } from 'appwrite';
import AdminItemCard from './AdminItemCard';

const AdminPanel = ({ onLogout }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const fetchItems = async () => {
    setLoading(true);
    try {
      const queries = [Query.orderDesc('$createdAt'), Query.limit(100)];
      if (filter === 'lost') queries.push(Query.equal('status', 'Lost'));
      if (filter === 'claimed') queries.push(Query.equal('status', 'Claimed'));
      if (search) queries.push(Query.contains('itemName', search));

      const res = await databases.listDocuments(
        APPWRITE_CONFIG.dbId,
        APPWRITE_CONFIG.collectionId,
        queries
      );
      setItems(res.documents);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(fetchItems, 300);
    return () => clearTimeout(t);
  }, [filter, search]);

  const handleLogout = async () => {
    await account.deleteSession('current');
    onLogout();
  };

  const lostCount = items.filter(i => i.status === 'Lost').length;
  const claimedCount = items.filter(i => i.status === 'Claimed').length;

  return (
    <div className="min-h-screen bg-red-50">
      {/* Admin Navbar */}
      <div className="sticky top-0 z-50 bg-charcoal-900 text-white px-6 py-4 flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <span className="font-black text-lg tracking-tighter">LnF Admin Panel</span>
          <span className="text-[10px] bg-red-600 px-2 py-0.5 rounded-full font-black uppercase tracking-widest">Restricted</span>
        </div>
        <button
          onClick={handleLogout}
          className="text-xs font-black uppercase tracking-widest text-oak-400 hover:text-white transition-colors"
        >
          Logout →
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total Items', value: items.length, color: 'bg-white border-oak-200' },
            { label: 'Lost', value: lostCount, color: 'bg-baltic-50 border-baltic-200' },
            { label: 'Reunited', value: claimedCount, color: 'bg-indigo-50 border-indigo-200' },
          ].map(stat => (
            <div key={stat.label} className={`${stat.color} border-2 rounded-2xl p-4 text-center`}>
              <p className="text-3xl font-black text-charcoal-900">{stat.value}</p>
              <p className="text-[10px] font-black uppercase tracking-widest text-charcoal-500 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex bg-white border-2 border-oak-200 p-1 rounded-2xl">
            {['all', 'lost', 'claimed'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-5 py-2 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${
                  filter === f ? 'bg-charcoal-900 text-white shadow' : 'text-oak-600 hover:text-charcoal-900'
                }`}
              >
                {f === 'all' ? 'All' : f === 'lost' ? 'Lost' : 'Reunited'}
              </button>
            ))}
          </div>

          <div className="relative flex-1 max-w-sm">
            <input
              type="text"
              placeholder="Search items..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-white border-2 border-oak-200 rounded-2xl py-2 pl-10 pr-4 outline-none focus:ring-2 focus:ring-red-300 text-sm font-medium"
            />
            <svg className="w-4 h-4 absolute left-3.5 top-3 text-oak-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="text-center py-20 text-oak-400 animate-pulse font-bold">Loading...</div>
        ) : items.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-oak-200">
            <p className="text-charcoal-500 font-bold">No items found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {items.map(item => (
              <AdminItemCard key={item.$id} item={item} onRefresh={fetchItems} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;