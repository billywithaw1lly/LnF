import React, { useState } from 'react';
import { databases, storage, APPWRITE_CONFIG } from '../lib/appwrite';
import { ID } from 'appwrite';

const ReportForm = ({ onUploadSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const [formData, setFormData] = useState({
    itemName: '',
    locationLost: '',
    description: '',
    contactNumber: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return alert("Please select an image!");

    setLoading(true);
    try {
      // 1. Upload file to 'LnF' Bucket
      const fileResponse = await storage.createFile(
        APPWRITE_CONFIG.bucketId,
        ID.unique(),
        file
      );

      // 2. Get the file preview URL
      const fileUrl = storage.getFileView(APPWRITE_CONFIG.bucketId, fileResponse.$id);

      // 3. Save details to 'lost_items' Collection
      await databases.createDocument(
        APPWRITE_CONFIG.dbId,
        APPWRITE_CONFIG.collectionId,
        ID.unique(),
        {
          itemName: formData.itemName,
          locationLost: formData.locationLost,
          description: formData.description,
          contactNumber: formData.contactNumber,
          image_url: fileUrl.href,
          status: 'Lost',
        }
      );

      setFormData({ itemName: '', locationLost: '', description: '', contactNumber: '' });
      setFile(null);
      if (onUploadSuccess) onUploadSuccess();
      alert("Item successfully posted!");
    } catch (error) {
      console.error(error);
      alert("Submission failed: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-xl shadow-oak-100 border border-oak-100">
      <h3 className="text-xl font-black text-charcoal-900 mb-6 flex items-center gap-2">
        <span className="w-2 h-6 bg-baltic-500 rounded-full"></span>
        Report Lost Item
      </h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-bold text-charcoal-700 mb-1 ml-1">Item Name</label>
          <input 
            type="text" required placeholder="e.g. Blue Nike Bottle"
            className="w-full bg-almond-50 border border-oak-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-baltic-400 transition-all text-charcoal-900"
            value={formData.itemName}
            onChange={(e) => setFormData({...formData, itemName: e.target.value})}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-charcoal-700 mb-1 ml-1">Location Lost</label>
          <input 
            type="text" required placeholder="e.g. Lab 3 or Canteen"
            className="w-full bg-almond-50 border border-oak-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-baltic-400 transition-all text-charcoal-900"
            value={formData.locationLost}
            onChange={(e) => setFormData({...formData, locationLost: e.target.value})}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-charcoal-700 mb-1 ml-1">Description</label>
          <textarea 
            rows="3" placeholder="Any specific marks or details..."
            className="w-full bg-almond-50 border border-oak-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-baltic-400 transition-all text-charcoal-900 resize-none"
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-charcoal-700 mb-1 ml-1">Your Contact</label>
          <input 
            type="email" required placeholder="XXXXX XXXXX"
            className="w-full bg-almond-50 border border-oak-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-baltic-400 transition-all text-charcoal-900"
            value={formData.contactNumber}
            onChange={(e) => setFormData({...formData, contactNumber: e.target.value})}
          />
        </div>

        <div className="pt-2">
          <label className="block text-sm font-bold text-charcoal-700 mb-2 ml-1">Photo Reference</label>
          <div className="relative group">
            <input 
              type="file" accept="image/*" required
              onChange={(e) => setFile(e.target.files[0])}
              className="w-full text-sm text-charcoal-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-black file:bg-oak-100 file:text-oak-700 hover:file:bg-oak-200 cursor-pointer"
            />
          </div>
        </div>

        <button 
          type="submit" 
          disabled={loading}
          className="w-full bg-baltic-600 hover:bg-baltic-700 text-white font-black py-4 rounded-2xl shadow-lg shadow-baltic-100 transition-all transform active:scale-95 disabled:bg-oak-300 disabled:shadow-none mt-4"
        >
          {loading ? "PROCESSING..." : "POST TO BOARD"}
        </button>
      </form>
    </div>
  );
};

export default ReportForm;