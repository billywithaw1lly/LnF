import React, { useEffect, useState, useRef } from 'react';
import { client, databases, APPWRITE_CONFIG } from '../lib/appwrite';
import { Query } from 'appwrite';
import ItemCard from './ItemCard';

const NoticeBoard = ({ searchTerm, activeTab }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const isMounted = useRef(true);

  const fetchItems = async () => {
    if (!isMounted.current) return;
    setLoading(true);
    try {
      const queries = [Query.orderDesc('$createdAt')];

      if (activeTab === 'lost') {
        queries.push(Query.equal('status', 'Lost'));
      } else {
        queries.push(Query.equal('status', 'Claimed'));
        const fifteenDaysAgo = new Date();
        fifteenDaysAgo.setDate(fifteenDaysAgo.getDate() - 15);
        queries.push(Query.greaterThanEqual('$createdAt', fifteenDaysAgo.toISOString()));
      }

      if (searchTerm) {
        queries.push(Query.contains('itemName', searchTerm));
      }

      const response = await databases.listDocuments(
        APPWRITE_CONFIG.dbId,
        APPWRITE_CONFIG.collectionId,
        queries
      );

      if (isMounted.current) {
        setItems(response.documents);
      }
    } catch (error) {
      console.error("Error fetching items:", error);
    } finally {
      if (isMounted.current) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    isMounted.current = true;

    const delayDebounceFn = setTimeout(() => {
      fetchItems();
    }, 300);

    const unsubscribe = client.subscribe(
      `databases.${APPWRITE_CONFIG.dbId}.collections.${APPWRITE_CONFIG.collectionId}.documents`,
      () => fetchItems()
    );

    return () => {
      isMounted.current = false;
      clearTimeout(delayDebounceFn);
      unsubscribe();
    };
  }, [searchTerm, activeTab]);

  if (loading) return <div className="text-center py-20 animate-pulse text-oak-400">Loading items...</div>;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {items.length > 0 ? (
        items.map(item => <ItemCard key={item.$id} item={item} onRefresh={fetchItems} />)
      ) : (
        <div className="col-span-full py-20 text-center bg-white rounded-3xl border-2 border-dashed border-oak-100">
          <p className="text-charcoal-500 font-bold">No items found in this category.</p>
        </div>
      )}
    </div>
  );
};

export default NoticeBoard;