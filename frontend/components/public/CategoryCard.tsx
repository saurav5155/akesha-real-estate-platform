import Link from "next/link";
import type { Category } from "@/lib/public-api";
import { PropertyPhoto } from "@/components/public/PropertyPhoto";

export function CategoryCard({ category, imageSource, index }: {
  category: Category;
  imageSource: string | null;
  index: number;
}) {
  return (
    <Link className="category-card" href={`/properties?categorySlug=${encodeURIComponent(category.slug)}`}>
      <div className="category-card-image">
        <PropertyPhoto source={imageSource} alt="" width={800} />
      </div>
      <div className="category-card-overlay" />
      <span className="category-number">{String(index + 1).padStart(2, "0")}</span>
      <span className="category-arrow" aria-hidden="true">↗</span>
      <div className="category-card-copy">
        <h3>{category.name}</h3>
        <p>{category.availablePropertyCount === 0 ? "New listings coming soon" : `${category.availablePropertyCount} ${category.availablePropertyCount === 1 ? "property" : "properties"} available`}</p>
        <span className="category-cta">Explore category <b aria-hidden="true">→</b></span>
      </div>
    </Link>
  );
}
