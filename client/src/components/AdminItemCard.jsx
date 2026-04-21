import React, { useState } from 'react';
import { databases, storage, APPWRITE_CONFIG } from '../lib/appwrite';

const AdminItemCard = ({ item, onRefresh }) => {
  const { itemName, locationLost, description, image_url, status, claimedBy, $id } = item;
  const [loading, setLoading] = useState(false);

  const defaultImage = '/default.png';
  const finalImageUrl = image_url && image_url.trim() !== '' ? image_url : defaultImage;

  // Extract file ID from image_url to delete from storage too
  const extractFileId = (url) => {
    if (!url) return null;
    const match = url.match(/files\/([^/]+)\/view/);
    return match ? match[1] : null;
  };

  const handleDelete = async () => {
    if (!confirm(`Delete "${itemName}"? This cannot be undone.`)) return;
    setLoading(true);
    try {
      // Delete image from storage
      const fileId = extractFileId(image_url);
      if (fileId) {
        try {
          await storage.deleteFile(APPWRITE_CONFIG.bucketId, fileId);
        } catch (_) {
          // Image may already be gone, continue
        }
      }
      await databases.deleteDocument(APPWRITE_CONFIG.dbId, APPWRITE_CONFIG.collectionId, $id);
      onRefresh();
    } catch (err) {
      alert('Delete failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusToggle = async () => {
    const newStatus = status === 'Lost' ? 'Claimed' : 'Lost';
    const newClaimedBy = newStatus === 'Lost' ? '' : claimedBy || 'ADMIN';
    if (!confirm(`Mark "${itemName}" as ${newStatus}?`)) return;
    setLoading(true);
    try {
      await databases.updateDocument(
        APPWRITE_CONFIG.dbId,
        APPWRITE_CONFIG.collectionId,
        $id,
        { status: newStatus, claimedBy: newClaimedBy }
      );
      onRefresh();
    } catch (err) {
      alert('Update failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl overflow-hidden border-2 border-red-100 shadow-sm flex flex-col h-full relative">
      {/* Admin badge */}
      <div className="absolute top-3 right-3 z-10 bg-red-600 text-white text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-full">
        ADMIN
      </div>

      {/* Image */}
      <div className="relative h-40 w-full overflow-hidden bg-oak-100 shrink-0">
        <img
          src={finalImageUrl}
          alt={itemName}
          onError={e => { e.target.src = defaultImage; }}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className={`absolute top-3 left-3 z-10 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm ${
          status === 'Lost' ? 'bg-baltic-500 text-white' : 'bg-indigo-600 text-white'
        }`}>
          {status === 'Lost' ? 'Lost' : 'Reunited'}
        </div>
      </div>

      {/* Details */}
      <div className="p-4 flex flex-col grow">
        <h3 className="text-base font-black text-charcoal-900 truncate mb-1">{itemName}</h3>
        <p className="text-xs font-bold text-charcoal-500 mb-1">{locationLost}</p>
        <p className="text-xs text-charcoal-400 italic line-clamp-2 mb-3">
          {description || 'No description.'}
        </p>
        {claimedBy && (
          <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-3">
            Claimed by: {claimedBy}
          </p>
        )}

        {/* Admin Actions */}
        <div className="mt-auto flex gap-2">
          <button
            onClick={handleStatusToggle}
            disabled={loading}
            className="flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl border-2 border-baltic-200 text-baltic-700 hover:bg-baltic-50 transition-all disabled:opacity-50"
          >
            {status === 'Lost' ? '→ Mark Claimed' : '→ Mark Lost'}
          </button>
          <button
            onClick={handleDelete}
            disabled={loading}
            className="flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl bg-red-50 border-2 border-red-200 text-red-700 hover:bg-red-100 transition-all disabled:opacity-50"
          >
            {loading ? '...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminItemCard;