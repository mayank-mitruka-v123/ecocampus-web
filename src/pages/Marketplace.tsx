import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, SlidersHorizontal, Loader2 } from "lucide-react";
import ListingCard from "@/components/ListingCard";
import CategoryFilter from "@/components/CategoryFilter";

interface Listing {
  id: string;
  title: string;
  category: string;
  price: string;
  location: string;
  image_url: string;
  meeting_date?: string;
  created_at?: string;
}

const PRICE_RANGES: Record<
  string,
  { label: string; min: number; max: number }[]
> = {
  Textbooks: [
    { label: "₹0 - ₹500", min: 0, max: 500 },
    { label: "₹500 - ₹1000", min: 500, max: 1000 },
    { label: "₹1000+", min: 1000, max: Infinity },
  ],
  Electronics: [
    { label: "₹0 - ₹2000", min: 0, max: 2000 },
    { label: "₹2000 - ₹5000", min: 2000, max: 5000 },
    { label: "₹5000+", min: 5000, max: Infinity },
  ],
};

const Marketplace = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [priceRange, setPriceRange] = useState<{
    min: number;
    max: number;
  } | null>(null);
  const [sortBy, setSortBy] = useState("");
  const [meetingDate, setMeetingDate] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const filterRef = useRef<HTMLDivElement>(null);

  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  // 🔹 Fetch listings
  useEffect(() => {
    fetch("http://localhost/ecocampus/get-listings.php")
      .then((res) => res.json())
      .then((data) => {
        setListings(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // 🔹 Close popup on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        filterRef.current &&
        !filterRef.current.contains(e.target as Node)
      ) {
        setShowFilters(false);
      }
    };
    if (showFilters) document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, [showFilters]);

  // 🔹 FILTER
  const filteredListings = listings.filter((item) => {
    const matchesSearch = item.title
      .toLowerCase()
      .includes(searchQuery.toLowerCase());

    const matchesCategory =
      !selectedCategory || item.category === selectedCategory;

    const matchesPrice =
      !priceRange ||
      (Number(item.price) >= priceRange.min &&
        Number(item.price) <= priceRange.max);

    const matchesDate =
      !meetingDate || item.meeting_date === meetingDate;

    return matchesSearch && matchesCategory && matchesPrice && matchesDate;
  });

  // 🔹 SORT
  const sortedListings = [...filteredListings].sort((a, b) => {
    if (sortBy === "price_low")
      return Number(a.price) - Number(b.price);
    if (sortBy === "price_high")
      return Number(b.price) - Number(a.price);
    if (sortBy === "newest")
      return (
        new Date(b.created_at || "").getTime() -
        new Date(a.created_at || "").getTime()
      );
    return 0;
  });

  const resetFilters = () => {
    setSelectedCategory("");
    setPriceRange(null);
    setSortBy("");
    setMeetingDate("");
    setShowFilters(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-2">Campus Marketplace</h1>
          <p className="text-muted-foreground">
            Browse {listings.length} items from students like you
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="sticky top-16 z-40 bg-background/95 backdrop-blur border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex gap-4 relative">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filter Button */}
            <div className="relative" ref={filterRef}>
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => setShowFilters(!showFilters)}
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
              </Button>

              {/* POPUP FILTER PANEL */}
              {showFilters && (
                <div className="absolute right-0 mt-2 w-72 rounded-xl border bg-card shadow-lg p-4 space-y-4 z-50">
                  {/* Sort */}
                  <div>
                    <label className="text-sm font-medium">Sort By</label>
                    <select
                      className="w-full mt-1 border rounded-md px-3 py-2"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                    >
                      <option value="">Default</option>
                      <option value="newest">Newest</option>
                      <option value="price_low">Price: Low → High</option>
                      <option value="price_high">Price: High → Low</option>
                    </select>
                  </div>

                  {/* Meeting Date */}
                  <div>
                    <label className="text-sm font-medium">
                      Meeting Date
                    </label>
                    <Input
                      type="date"
                      value={meetingDate}
                      onChange={(e) => setMeetingDate(e.target.value)}
                    />
                  </div>

                  {/* Price Range */}
                  {selectedCategory &&
                    PRICE_RANGES[selectedCategory] && (
                      <div>
                        <label className="text-sm font-medium">
                          Price Range
                        </label>
                        <div className="mt-2 space-y-2">
                          {PRICE_RANGES[selectedCategory].map((range) => (
                            <label
                              key={range.label}
                              className="flex items-center gap-2 text-sm"
                            >
                              <input
                                type="radio"
                                name="price"
                                onChange={() =>
                                  setPriceRange({
                                    min: range.min,
                                    max: range.max,
                                  })
                                }
                              />
                              {range.label}
                            </label>
                          ))}
                        </div>
                      </div>
                    )}

                  <Button
                    variant="ghost"
                    className="w-full"
                    onClick={resetFilters}
                  >
                    Reset Filters
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Category stays visible */}
          <div className="mt-4">
            <CategoryFilter
              selected={selectedCategory}
              onSelect={(cat) => {
                setSelectedCategory(cat);
                setPriceRange(null);
              }}
            />
          </div>
        </div>
      </div>

      {/* Listings */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {sortedListings.map((item) => (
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

export default Marketplace;
