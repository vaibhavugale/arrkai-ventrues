"use client";

import Link from "next/link";
import { Package } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { LISTING_LABELS, formatProductPricing } from "@/lib/productDisplay";
import type { RecommendationResponse } from "@/types/api";

export interface SimilarProductsSectionProps {
  recommendations: RecommendationResponse;
}

/**
 * Displays related/similar products on the Product Detail page.
 */
export function SimilarProductsSection({
  recommendations,
}: SimilarProductsSectionProps) {
  if (recommendations.items.length === 0) return null;

  return (
    <section className="pt-4 border-t border-edge-subtle space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[18px] font-bold text-ink">Similar Products</h2>
        <Badge variant="neutral">
          {recommendations.strategy === "semantic"
            ? "AI Recommended"
            : "Same Category"}
        </Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {recommendations.items.map((item) => {
          const itemImg =
            item.images.find((i) => i.is_primary) ?? item.images[0];

          return (
            <Link
              key={item.id}
              href={`/products/${item.id}`}
              className="block group"
            >
              <Card className="overflow-hidden h-full flex flex-col justify-between group-hover:border-brand/40 transition-colors">
                <div>
                  <div className="relative h-44 bg-surface-muted border-b border-edge flex items-center justify-center overflow-hidden">
                    {itemImg ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={itemImg.image_url}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                      />
                    ) : (
                      <Package className="w-8 h-8 text-ink-subtle" />
                    )}
                    <div className="absolute top-2 right-2">
                      <Badge variant="neutral" className="bg-surface/95">
                        {LISTING_LABELS[item.listing_type]}
                      </Badge>
                    </div>
                  </div>
                  <div className="p-3.5 space-y-1">
                    <h3 className="text-[14.5px] font-bold text-ink line-clamp-1 group-hover:text-brand transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-[12px] text-ink-muted line-clamp-2">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="px-3.5 py-2.5 border-t border-edge-subtle bg-surface-subtle/40 flex items-center justify-between">
                  <span className="text-[13.5px] font-bold text-ink">
                    {formatProductPricing(item)}
                  </span>
                  <Badge variant={item.stock > 0 ? "success" : "danger"}>
                    {item.stock > 0 ? "In Stock" : "Out of Stock"}
                  </Badge>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

