import React, { useState } from 'react';
import ClaimModal from './ClaimModal';


const ItemCard = ({ item, onRefresh }) => {
  const { itemName, locationLost, description, image_url, status, claimedBy } = item;
  const [showModal, setShowModal] = useState(false);

  const defaultImage = "/default.png";
  const finalImageUrl = (image_url && image_url.trim() !== "") ? image_url : defaultImage;

  const handleClaimSuccess = () => {
    setShowModal(false);
    if (onRefresh) onRefresh();
  };

  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-oak-100 shadow-sm hover:shadow-md transition-shadow group flex flex-col h-full relative">
      {/* Image Container */}
      <div className="relative h-48 w-full overflow-hidden bg-oak-100 flex items-center justify-center shrink-0">
        <img
          src={finalImageUrl}
          alt={itemName}
          onError={(e) => {
            if (e.target.src !== window.location.origin + defaultImage) {
              e.target.src = defaultImage;
            }
          }}
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />

        <div className={`absolute top-3 left-3 z-10 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm ${
          status === 'Lost' ? 'bg-baltic-500 text-white' : 'bg-indigo-600 text-white'
        }`}>
          {status === 'Lost' ? 'Lost' : 'Reunited'}
        </div>
      </div>

      <div className="p-5 flex flex-col grow">
        <h3 className="text-lg font-black text-charcoal-900 leading-tight truncate mb-2">
          {itemName}
        </h3>

        <div className="flex items-center text-charcoal-600 text-xs font-bold mb-3">
          <svg className="w-3.5 h-3.5 mr-1 text-baltic-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          {locationLost}
        </div>

        <p className="text-charcoal-700 text-sm line-clamp-2 mb-4 h-10 italic">
          "{description || "No description provided."}"
        </p>

        {status === 'Lost' ? (
          <button
            onClick={() => setShowModal(true)}
            className="mt-auto block w-full text-center py-2.5 bg-oak-50 hover:bg-oak-200 text-oak-800 border-oak-200 font-black text-xs uppercase tracking-widest rounded-xl transition-all border active:scale-95 shadow-sm"
          >
            Claim Item
          </button>
        ) : (
          <div className="mt-auto p-3 bg-baltic-50 border border-baltic-100 rounded-xl text-center">
            <p className="text-[10px] font-black text-baltic-600 uppercase tracking-widest mb-1">
              Reunited With
            </p>
            <p className="text-sm font-black text-charcoal-900 tabular-nums">
              {claimedBy}
            </p>
          </div>
        )}
      </div>

      {showModal && (
        <ClaimModal
          item={item}
          onClose={() => setShowModal(false)}
          onClaimSuccess={handleClaimSuccess}
        />
      )}
    </div>
  );
};

export default ItemCard;