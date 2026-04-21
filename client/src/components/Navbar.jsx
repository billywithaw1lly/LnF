import React from 'react';
import logo from '/logo.png';

const Navbar = ({ onSearch }) => {
  return (
    <nav className="sticky top-0 z-50 bg-almond-50/80 backdrop-blur-md border-b border-oak-200 px-6 py-3">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-4 justify-between items-center">
        <img 
        src={logo} 
        alt="LnF Logo" 
        className="h-12 md:h-16 w-auto object-contain block" 
        />
        {/* <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-baltic-600 rounded-xl flex items-center justify-center shadow-lg shadow-baltic-100">
            <span className="text-white font-black text-xl">L</span>
          </div>
          <span className="text-2xl font-black text-charcoal-900 tracking-tighter">
            LnF<span className="text-baltic-600">.</span>
          </span>
        </div> */}

        {/* Search Bar Implementation */}
        <div className="relative w-full max-w-md">
          <input 
            type="text" 
            placeholder="Search for lost items (keys, wallet...)"
            onChange={(e) => onSearch(e.target.value)}
            className="w-full bg-white border border-oak-200 rounded-2xl py-2 pl-10 pr-4 focus:ring-2 focus:ring-baltic-400 outline-none transition-all text-charcoal-800"
          />
          <svg className="w-5 h-5 absolute left-3 top-2.5 text-oak-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        {/* <button className="bg-charcoal-900 hover:bg-charcoal-800 text-white px-4 py-2 md:px-6 rounded-2xl font-bold transition-all transform active:scale-95 shadow-lg text-sm md:text-base">
            Report Item
        </button> */}
      </div>
    </nav>
  );
};

export default Navbar;