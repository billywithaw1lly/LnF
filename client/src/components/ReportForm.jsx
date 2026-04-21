import React, { useState } from 'react';
import { databases, storage, APPWRITE_CONFIG } from '../lib/appwrite';
import { ID } from 'appwrite';

const ReportForm = ({ onUploadSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(() => Date.now());
  const [formData, setFormData] = useState({
    itemName: '',
    locationLost: '',
    description: '',
    contactNumber: '',
  });

  const resetForm = () => {
    setFormData({ itemName: '', locationLost: '', description: '', contactNumber: '' });
    setFile(null);
    setFileKey(Date.now());
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  if (loading) return;
  
  setLoading(true);
  let uploadedFileId = null;

  try {
    const { itemName, locationLost, description, contactNumber } = formData;

    // 1. Upload the file
    const res = await storage.createFile(
        APPWRITE_CONFIG.bucketId,
        ID.unique(),
        new File([file], `${Date.now()}-${file.name}`, { type: file.type })
    );
    uploadedFileId = res.$id; // Keep track of the ID in case we need to delete it on failure

    const base = APPWRITE_CONFIG.endpoint.replace(/\/$/, '');
    const uploadedFileUrl = `${base}/storage/buckets/${APPWRITE_CONFIG.bucketId}/files/${res.$id}/view?project=${APPWRITE_CONFIG.projectId}`;

    // 2. Create the document
    await databases.createDocument(
      APPWRITE_CONFIG.dbId,
      APPWRITE_CONFIG.collectionId,
      ID.unique(),
      {
        itemName,
        locationLost,
        description,
        contactNumber,
        status: 'Lost',
        image_url: uploadedFileUrl,
        claimedBy: '',
      }
    );

    alert('Item successfully posted!');
    resetForm();
    if (onUploadSuccess) onUploadSuccess();

  } catch (error) {
    console.error('Submission failed:', error);
    
    // OPTIONAL: Cleanup - if DB fails, delete the image we just uploaded
    if (uploadedFileId) {
        await storage.deleteFile(APPWRITE_CONFIG.bucketId, uploadedFileId);
    }
    
    alert('Error: ' + error.message);
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="bg-white rounded-3xl p-6 shadow-xl shadow-oak-100 border border-oak-100 sticky top-6">
      <h3 className="text-xl font-black text-charcoal-900 mb-6 flex items-center gap-2">
        <span className="w-2 h-6 bg-baltic-500 rounded-full" />
        Report Lost Item
      </h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Text Inputs */}
        <div>
          <label className="block text-xs font-black uppercase tracking-widest text-charcoal-500 mb-1.5 ml-1">Item Name</label>
          <input
            type="text" required placeholder="e.g. Blue Nike Bottle"
            className="w-full bg-almond-50 border border-oak-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-baltic-400 transition-all"
            value={formData.itemName}
            onChange={e => setFormData({ ...formData, itemName: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-xs font-black uppercase tracking-widest text-charcoal-500 mb-1.5 ml-1">Location Lost</label>
          <input
            type="text" required placeholder="e.g. Lab 3 or Canteen"
            className="w-full bg-almond-50 border border-oak-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-baltic-400 transition-all"
            value={formData.locationLost}
            onChange={e => setFormData({ ...formData, locationLost: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-xs font-black uppercase tracking-widest text-charcoal-500 mb-1.5 ml-1">Description</label>
          <textarea
            rows="2" placeholder="Any specific marks or details..."
            className="w-full bg-almond-50 border border-oak-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-baltic-400 transition-all resize-none"
            value={formData.description}
            onChange={e => setFormData({ ...formData, description: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-xs font-black uppercase tracking-widest text-charcoal-500 mb-1.5 ml-1">Your Contact</label>
          <input
            type="tel" required placeholder="Phone Number"
            className="w-full bg-almond-50 border border-oak-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-baltic-400 transition-all"
            value={formData.contactNumber}
            onChange={e => setFormData({ ...formData, contactNumber: e.target.value })}
          />
        </div>

        {/* Single File Upload */}
        <div className="pt-2">
          <label className="block text-xs font-black uppercase tracking-widest text-charcoal-500 mb-2 ml-1">Photo Reference</label>
          <input
            key={fileKey}
            type="file"
            accept="image/*"
            required // Optional: remove if photo isn't mandatory
            onChange={e => setFile(e.target.files[0])} // Takes the first file only
            className="w-full text-xs text-charcoal-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[10px] file:font-black file:bg-oak-100 file:text-oak-700 hover:file:bg-oak-200 cursor-pointer"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-baltic-600 hover:bg-baltic-700 text-white font-black py-4 rounded-2xl shadow-lg shadow-baltic-100 transition-all active:scale-95 disabled:bg-oak-200 disabled:shadow-none mt-4 uppercase tracking-widest text-xs"
        >
          {loading ? 'Uploading...' : 'Post to Board'}
        </button>
      </form>
    </div>
  );
};

export default ReportForm;