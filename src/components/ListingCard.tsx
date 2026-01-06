import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { MapPin, Heart } from "lucide-react";
import { isWishlisted, toggleWishlist } from "@/lib/wishlist";

export interface ListingItem {
  id: string;
  title: string;
  price: number;
  image: string;
  category: string;
  location: string;
}

interface ListingCardProps {
  item: ListingItem;
}

const ListingCard = ({ item }: ListingCardProps) => {
  const [wishlisted, setWishlisted] = useState(false);

  useEffect(() => {
    setWishlisted(isWishlisted(item.id));
  }, [item.id]);

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault(); // 🚫 stop navigation
    e.stopPropagation();

    toggleWishlist(item.id);
    setWishlisted(isWishlisted(item.id));
  };

  return (
    <Link to={`/item/${item.id}`} className="block">
      <Card className="group overflow-hidden hover:shadow-eco-card transition-all hover:-translate-y-1 relative">
        {/* IMAGE */}
        <div className="relative aspect-square overflow-hidden bg-muted">
          <img
            src={item.image}
            alt={item.title}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />

          {/* ❤️ WISHLIST BUTTON */}
          <button
            onClick={handleWishlist}
            className="absolute top-3 right-3 bg-background/90 rounded-full p-2 hover:scale-110 transition"
          >
            <Heart
              className={`h-5 w-5 ${
                wishlisted ? "fill-red-500 text-red-500" : "text-muted-foreground"
              }`}
            />
          </button>

          {/* CATEGORY */}
          <Badge className="absolute bottom-3 left-3 bg-background/90">
            {item.category}
          </Badge>
        </div>

        {/* CONTENT */}
        <div className="p-4 space-y-2">
          <h3 className="font-semibold line-clamp-1">{item.title}</h3>

          <p className="text-lg font-bold text-primary">₹{item.price}</p>

          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-3 w-3" />
            {item.location}
          </div>
        </div>
      </Card>
    </Link>
  );
};

export default ListingCard;
