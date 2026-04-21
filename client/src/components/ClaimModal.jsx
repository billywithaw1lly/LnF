import React, { useState, useEffect } from 'react';
import { databases, APPWRITE_CONFIG } from '../lib/appwrite';
import { validateEnrollment } from '../lib/validation';

const ClaimModal = ({ item, onClose, onClaimSuccess }) => {
  const [enrollment, setEnrollment] = useState('');
  const [isRevealed, setIsRevealed] = useState(false);
  const [timer, setTimer] = useState(30);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  // Handle the 30-second countdown
  useEffect(() => {
    let interval;
    if (isRevealed && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else if (timer === 0) {
      handleFinalizeClaim();
    }
    return () => clearInterval(interval);
  }, [isRevealed, timer]);

  const handleReveal = () => {
  const validation = validateEnrollment(enrollment);
  
  if (!validation.isValid) {
    setError(validation.message); // Set the error message to display in UI
    return;
  }

    setError(""); // Clear error if valid
    setIsRevealed(true);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(item.contactNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFinalizeClaim = async () => {
  try {
    await databases.updateDocument(
      APPWRITE_CONFIG.dbId,
      APPWRITE_CONFIG.collectionId,
      item.$id,
      {
        status: 'Claimed',
        claimedBy: enrollment // This makes the ID public on the card
      }
    );
    
    // Alert the user before the modal closes
    alert(`Success! Item marked as claimed by ${enrollment}`);
    
    onClaimSuccess(); 
    onClose(); 
  } catch (error) {
    console.error("Claim failed:", error);
    alert("Database update failed. Check your Appwrite permissions.");
  }
};

  return (
  <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-charcoal-900/60 backdrop-blur-sm">
    <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300">
      
      {/* Item Header */}
      <div className="h-40 bg-oak-100 relative">
        <img src={item.image_url || "/logo.png"} className="w-full h-full object-cover" alt="Item" />
        <button onClick={onClose} className="absolute top-4 right-4 bg-white/80 p-2 rounded-full hover:bg-white transition-colors z-10">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>
      </div>

      <div className="p-6">
        <h3 className="text-xl font-black text-charcoal-900 mb-1">{item.itemName}</h3>
        <p className="text-charcoal-500 text-sm mb-6">{item.locationLost}</p>

        {!isRevealed ? (
          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest text-oak-500">
                Your Enrollment Number
              </label>
              <input 
                type="text"
                placeholder="e.g. 0101EE221XXX"
                className={`w-full mt-1 px-4 py-3 bg-oak-50 border rounded-xl outline-none transition-all focus:ring-2 ${
                  error ? 'border-red-500 focus:ring-red-200' : 'border-oak-200 focus:ring-baltic-400'
                }`}
                value={enrollment}
                onChange={(e) => {
                  setEnrollment(e.target.value.toUpperCase());
                  if (error) setError(""); // Clear error while typing
                }}
              />
              {/* DISPLAY ERROR MESSAGE HERE */}
              {error && (
                <p className="text-red-600 text-[11px] font-bold mt-2 flex items-center gap-1">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {error}
                </p>
              )}
            </div>
            <button 
              onClick={handleReveal}
              className="w-full bg-baltic-600 text-white font-black py-3 rounded-xl hover:bg-baltic-700 transition-all shadow-lg shadow-baltic-100 active:scale-95"
            >
              REVEAL CONTACT
            </button>
          </div>
        ) : (
          <div className="text-center space-y-6">
            <div className="bg-almond-50 p-5 rounded-2xl border-2 border-dashed border-baltic-200 relative">
              <span className="text-[10px] block font-black text-baltic-600 uppercase mb-2 tracking-widest">
                Owner's Contact
              </span>
              <div className="flex items-center justify-center gap-4">
                <span className="text-2xl font-mono font-bold text-charcoal-900 tracking-tight">
                  {item.contactNumber}
                </span>
                <button onClick={handleCopy} className="text-baltic-500 hover:text-baltic-700 transition-colors">
                  {copied ? (
                    <span className="text-[10px] font-black text-green-600">COPIED!</span>
                  ) : (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/>
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="py-2 bg-oak-50 rounded-2xl border border-oak-100">
              <div className="text-[10px] font-black text-charcoal-400 uppercase tracking-widest mb-1">
                Auto-claiming in
              </div>
              <div className="text-4xl font-black text-baltic-600 tabular-nums">
                {timer}<span className="text-sm ml-1 text-oak-400">s</span>
              </div>
            </div>

            <p className="text-[10px] text-oak-400 italic px-4 leading-relaxed">
              Copy the contact info now. Once the timer ends, this post will be archived as "Claimed" by <strong>{enrollment}</strong>.
            </p>
          </div>
        )}
      </div>
    </div>
  </div>
);
};

export default ClaimModal;