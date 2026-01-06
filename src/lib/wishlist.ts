const WISHLIST_KEY = "ecocampus_wishlist";

export const getWishlist = (): string[] => {
  return JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");
};

export const isWishlisted = (id: string): boolean => {
  return getWishlist().includes(id);
};

export const toggleWishlist = (id: string) => {
  const wishlist = getWishlist();
  const updated = wishlist.includes(id)
    ? wishlist.filter((itemId) => itemId !== id)
    : [...wishlist, id];

  localStorage.setItem(WISHLIST_KEY, JSON.stringify(updated));
};

export const clearWishlist = () => {
  localStorage.removeItem(WISHLIST_KEY);
};
