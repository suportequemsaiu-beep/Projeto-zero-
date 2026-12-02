import type { Metadata } from "next";
import { dataContext } from "@/lib/data/server";
import { listFinanceCategories } from "@/features/finance/repo";
import { CategoriesManager } from "@/features/finance/components/categories-manager";

export const metadata: Metadata = { title: "Categorias financeiras" };

export default async function FinanceCategoriesPage() {
  const { db, user } = await dataContext();
  const categories = await listFinanceCategories(db, user.id);
  return <CategoriesManager categories={categories} />;
}
