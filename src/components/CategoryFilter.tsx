import { Button } from "@/components/ui/button";
import { Book, Laptop, FlaskConical, Armchair, Shirt, MoreHorizontal } from "lucide-react";

const categories = [
  { name: "Textbooks", icon: Book, color: "bg-primary/10 text-primary" },
  { name: "Electronics", icon: Laptop, color: "bg-accent/10 text-accent" },
  { name: "Lab Equipment", icon: FlaskConical, color: "bg-eco-moss/10 text-eco-moss" },
  { name: "Furniture", icon: Armchair, color: "bg-eco-bark/10 text-eco-bark" },
  { name: "Clothing", icon: Shirt, color: "bg-primary/10 text-primary" },
  { name: "More", icon: MoreHorizontal, color: "bg-muted text-muted-foreground" },
];

interface CategoryFilterProps {
  selected?: string;
  onSelect?: (category: string) => void;
}

const CategoryFilter = ({ selected, onSelect }: CategoryFilterProps) => {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant={!selected ? "default" : "outline"}
        size="sm"
        onClick={() => onSelect?.("")}
        className="rounded-full"
      >
        All Items
      </Button>
      {categories.map((category) => {
        const Icon = category.icon;
        const isSelected = selected === category.name;
        return (
          <Button
            key={category.name}
            variant={isSelected ? "default" : "outline"}
            size="sm"
            onClick={() => onSelect?.(category.name)}
            className="rounded-full gap-1.5"
          >
            <Icon className="h-4 w-4" />
            {category.name}
          </Button>
        );
      })}
    </div>
  );
};

export default CategoryFilter;
