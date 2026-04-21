import React, { useState } from 'react';
import { databases, APPWRITE_CONFIG } from '../lib/appwrite';
import { validateEnrollment } from '../lib/validation';

const ClaimModal = ({ item, onClose, onClaimSuccess }) => {
  const [enrollment, setEnrollment] = useState('');
  const [isRevealed, setIsRevealed] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const finalImageUrl = (item.image_url && item.image_url.trim() !== '') 
    ? item.image_url 
    : '/logo.png';

  const handleReveal = () => {
    const validation = validateEnrollment(enrollment);
    if (!validation.isValid) {
      setError(validation.message);
      return;
    }
    setError('');
    setIsRevealed(true);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(item.contactNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFinalizeClaim = async () => {
    setIsSubmitting(true);
    try {
      await databases.updateDocument(
        APPWRITE_CONFIG.dbId,
        APPWRITE_CONFIG.collectionId,
        item.$id,
        { status: 'Claimed', claimedBy: enrollment }
      );
      onClaimSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      alert('Failed to confirm claim. Check your Appwrite permissions.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-charcoal-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl animate-in zoom-in duration-300">

        {/* ── IMAGE VIEWER (Single Image) ── */}
        <div className="relative h-72 md:h-105 bg-black select-none">
          <img
            src={finalImageUrl}
            onError={e => { e.target.src = '/default.png'; }}
            className="w-full h-full object-contain"
            alt={item.itemName}
          />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 bg-black/50 hover:bg-black/80 p-2 rounded-full text-white transition-colors z-10"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* ── DETAILS & ACTIONS ── */}
        <div className="p-6">
          <h3 className="text-xl font-black text-charcoal-900">{item.itemName}</h3>
          <p className="text-charcoal-500 text-sm mb-6">{item.locationLost}</p>

          {!isRevealed ? (
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-oak-500 ml-1">
                  Your Enrollment Number
                </label>
                <input
                  type="text"
                  placeholder="e.g. 0801EE221001"
                  className={`w-full mt-1 px-4 py-3 bg-oak-50 border rounded-xl outline-none focus:ring-2 transition-all ${
                    error ? 'border-red-500 focus:ring-red-200' : 'border-oak-200 focus:ring-baltic-400'
                  }`}
                  value={enrollment}
                  onChange={e => {
                    setEnrollment(e.target.value.toUpperCase());
                    if (error) setError('');
                  }}
                />
                {error && (
                  <p className="text-red-600 text-[11px] font-bold mt-1.5 flex items-center gap-1 ml-1">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                    {error}
                  </p>
                )}
              </div>
              <button
                onClick={handleReveal}
                className="w-full bg-baltic-600 text-white font-black py-4 rounded-xl hover:bg-baltic-700 transition-all active:scale-95 shadow-lg shadow-baltic-100"
              >
                REVEAL CONTACT
              </button>
            </div>
          ) : (
            <div className="space-y-5 text-center">
              {/* Contact card */}
              <div className="bg-almond-50 p-5 rounded-2xl border-2 border-dashed border-baltic-200">
                <span className="text-[10px] block font-black text-baltic-600 uppercase tracking-widest mb-2">Owner's Contact</span>
                <div className="flex items-center justify-center gap-3">
                  <span className="text-2xl font-mono font-bold text-charcoal-900 tracking-tight">{item.contactNumber}</span>
                  <button onClick={handleCopy} className="text-baltic-500 hover:text-baltic-700">
                    {copied ? <span className="text-[10px] font-black text-green-600">COPIED!</span> : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                    )}
                  </button>
                </div>
              </div>

              {/* High Intensity Alert Box */}
              <div className="bg-amber-50 border-l-4 border-amber-400 p-4 rounded-r-xl text-left">
                <div className="flex gap-3">
                  <svg className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <p className="text-[11px] font-black text-amber-900 leading-tight uppercase tracking-tight">
                    CRITICAL: Contact the owner & retrieve your item first. 
                    Press "Confirm" ONLY when the item is safely in your hands.
                  </p>
                </div>
              </div>

              <button
                onClick={handleFinalizeClaim}
                disabled={isSubmitting}
                className="w-full bg-green-600 hover:bg-green-700 disabled:bg-oak-200 text-white font-black py-4 rounded-2xl shadow-xl shadow-green-100 transition-all active:scale-95"
              >
                {isSubmitting ? 'UPDATING...' : '✓  CONFIRM ITEM RETURNED'}
              </button>

              <button onClick={onClose} className="text-oak-400 hover:text-charcoal-700 font-bold text-xs transition-colors">
                Not yet — close for now
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClaimModal;