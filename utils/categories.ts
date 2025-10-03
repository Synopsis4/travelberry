import {
  Plane,
  Apple,
  Home,
  Star,
  ParkingCircle,
  ShoppingCart,
  Plus,
  type LucideIcon,
} from "lucide-react";

export interface CategoryDefinition {
  name: string;
  color: string;
  icon: LucideIcon;
}

export const PREDEFINED_CATEGORIES: CategoryDefinition[] = [
  {
    name: "Transport",
    color: "#3B82F6", // Blue
    icon: Plane,
  },
  {
    name: "Food",
    color: "#10B981", // Green
    icon: Apple,
  },
  {
    name: "Housing",
    color: "#F59E0B", // Amber
    icon: Home,
  },
  {
    name: "Entertainment",
    color: "#8B5CF6", // Purple
    icon: Star,
  },
  {
    name: "Parking",
    color: "#EF4444", // Red
    icon: ParkingCircle,
  },
  {
    name: "Shops",
    color: "#EC4899", // Pink
    icon: ShoppingCart,
  },
  {
    name: "Other",
    color: "#6B7280", // Gray
    icon: Plus,
  },
];

export function getCategoryIcon(categoryName: string): LucideIcon {
  const category = PREDEFINED_CATEGORIES.find(
    (c) => c.name.toLowerCase() === categoryName.toLowerCase()
  );
  return category?.icon || Plus;
}

export function getCategoryColor(categoryName: string): string {
  const category = PREDEFINED_CATEGORIES.find(
    (c) => c.name.toLowerCase() === categoryName.toLowerCase()
  );
  return category?.color || "#6B7280";
}
