"use client";

import { useParams } from "next/navigation";
import { CategoryForm } from "@/components/pages/categories/CategoryForm";

export default function EditMasterDataCategoryPage() {
  const { id } = useParams<{ id: string }>();
  return <CategoryForm categoryId={id} />;
}

