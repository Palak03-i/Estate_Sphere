import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import { useAuth } from './AuthContext';
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} from '../api/services';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (message, type = 'success') => {
    setToastMessage({ message, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Fetch wishlist when user logs in
  const fetchWishlist = useCallback(async () => {
    if (!user || (user.role !== 'Buyer' && user.role !== 'Renter')) {
      setWishlist([]);
      return;
    }

    try {
      setLoading(true);
      const res = await getWishlist();
      const items = res.data?.properties || [];
      // Filter out any null/undefined properties that may have been deleted
      setWishlist(items.filter(Boolean));
    } catch (err) {
      console.error('Error fetching wishlist:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  // Check if a property is in the user's wishlist
  const isInWishlist = useCallback(
    (propertyId) => {
      if (!propertyId) return false;
      return wishlist.some((item) => (item._id || item) === propertyId);
    },
    [wishlist]
  );

  // Add property to wishlist
  const add = async (property) => {
    if (!user) {
      showToast('Please sign in as a Buyer or Renter to save properties.', 'error');
      return { success: false, requireAuth: true };
    }

    const propId = property._id || property;

    try {
      const res = await addToWishlist(propId);
      // Optimistically or from response update
      setWishlist((prev) => {
        if (prev.some((p) => (p._id || p) === propId)) return prev;
        return typeof property === 'object' ? [...prev, property] : prev;
      });
      showToast(res.data?.message || 'Added to your wishlist!');
      fetchWishlist(); // Sync populated properties
      return { success: true };
    } catch (err) {
      const msg =
        err.response?.data?.message || 'Could not add property to wishlist';
      showToast(msg, 'error');
      return { success: false, message: msg };
    }
  };

  // Remove property from wishlist
  const remove = async (propertyId) => {
    if (!user) return { success: false };

    try {
      const res = await removeFromWishlist(propertyId);
      setWishlist((prev) =>
        prev.filter((item) => (item._id || item) !== propertyId)
      );
      showToast(res.data?.message || 'Removed from your wishlist.');
      return { success: true };
    } catch (err) {
      const msg =
        err.response?.data?.message || 'Could not remove property from wishlist';
      showToast(msg, 'error');
      return { success: false, message: msg };
    }
  };

  // Toggle wishlist state
  const toggle = async (property) => {
    const propId = property._id || property;
    if (isInWishlist(propId)) {
      return await remove(propId);
    } else {
      return await add(property);
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        wishlistCount: wishlist.length,
        loading,
        isInWishlist,
        addToWishlist: add,
        removeFromWishlist: remove,
        toggleWishlist: toggle,
        fetchWishlist,
        toastMessage,
      }}
    >
      {children}
      {/* Global Wishlist Notification Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 duration-300">
          <div
            className={`flex items-center gap-3 py-3 px-5 rounded-xl shadow-2xl text-sm font-medium border backdrop-blur-md ${
              toastMessage.type === 'error'
                ? 'bg-rose-950/90 border-rose-800 text-rose-200'
                : 'bg-slate-900/90 border-slate-700 text-white'
            }`}
          >
            <span>{toastMessage.message}</span>
          </div>
        </div>
      )}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
