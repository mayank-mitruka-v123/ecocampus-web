import { useEffect, useState } from "react";
import ListingCard from "@/components/ListingCard";
import { getWishlist } from "@/lib/wishlist";
import { Loader2 } from "lucide-react";

interface Listing {
  id: string;
  title: string;
  category: string;
  price: string;
  location: string;
  image_url: string;
}

const Wishlist = () => {
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  const loadWishlist = () => {
    const wishlistIds = getWishlist();

    fetch("http://localhost/ecocampus/get-listings.php")
      .then((res) => res.json())
      .then((data: Listing[]) => {
        setItems(data.filter((item) => wishlistIds.includes(item.id)));
        setLoading(false);
      });
  };

  loadWishlist();

  window.addEventListener("storage", loadWishlist);
  return () => window.removeEventListener("storage", loadWishlist);
}, []);


  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center text-center">
        <div>
          <h2 className="text-2xl font-bold mb-2">Your wishlist is empty 💔</h2>
          <p className="text-muted-foreground">
            Browse items and tap ❤️ to save them
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">My Wishlist ❤️</h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {items.map((item) => (
            <ListingCard
              key={item.id}
              item={{
                id: item.id,
                title: item.title,
                price: Number(item.price),
                category: item.category,
                location: item.location,
                image:
                  item.image_url && item.image_url !== "0"
                    ? `http://localhost/ecocampus/${item.image_url}`
                    : "/placeholder.png",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Wishlist;
