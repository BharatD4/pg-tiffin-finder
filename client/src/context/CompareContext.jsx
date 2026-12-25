import { createContext, useContext, useState, useCallback } from 'react';

const CompareContext = createContext(null);
export const MAX_COMPARE_ITEMS = 3;

export function CompareProvider({ children }) {
  const [compareItems, setCompareItems] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const isCompared = useCallback(
    (listingId) => compareItems.some((item) => item._id === listingId),
    [compareItems]
  );

  const toggleCompare = useCallback((listing) => {
    setCompareItems((prev) => {
      const exists = prev.some((item) => item._id === listing._id);
      if (exists) {
        return prev.filter((item) => item._id !== listing._id);
      }
      if (prev.length >= MAX_COMPARE_ITEMS) {
        return prev;
      }
      return [...prev, listing];
    });
  }, []);

  const removeCompare = useCallback((listingId) => {
    setCompareItems((prev) => prev.filter((item) => item._id !== listingId));
  }, []);

  const clearCompare = useCallback(() => {
    setCompareItems([]);
    setIsModalOpen(false);
  }, []);

  return (
    <CompareContext.Provider
      value={{
        compareItems,
        isCompared,
        toggleCompare,
        removeCompare,
        clearCompare,
        isModalOpen,
        openCompareModal: () => setIsModalOpen(true),
        closeCompareModal: () => setIsModalOpen(false),
        maxItems: MAX_COMPARE_ITEMS,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export const useCompare = () => useContext(CompareContext);
