import "server-only";

import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

type Tables = Database["public"]["Tables"];

export type FinanceConfig = {
  brands: Tables["brands"]["Row"][];
  locations: Tables["locations"]["Row"][];
  costCenters: Tables["cost_centers"]["Row"][];
  categories: Tables["categories"]["Row"][];
  paymentMethods: Tables["payment_methods"]["Row"][];
};

export const emptyFinanceConfig: FinanceConfig = {
  brands: [],
  locations: [],
  costCenters: [],
  categories: [],
  paymentMethods: [],
};

export const getConfig = cache(async (): Promise<FinanceConfig> => {
  const supabase = await createClient();
  const [brands, locations, costCenters, categories, paymentMethods] =
    await Promise.all([
      supabase.from("brands").select("*").eq("status", "active").order("name"),
      supabase.from("locations").select("*").eq("status", "active").order("name"),
      supabase.from("cost_centers").select("*").eq("status", "active").order("name"),
      supabase.from("categories").select("*").eq("status", "active").order("name"),
      supabase.from("payment_methods").select("*").eq("status", "active").order("name"),
    ]);

  return {
    brands: brands.data ?? [],
    locations: locations.data ?? [],
    costCenters: costCenters.data ?? [],
    categories: categories.data ?? [],
    paymentMethods: paymentMethods.data ?? [],
  };
});

export type CatalogKey =
  | "brands"
  | "locations"
  | "cost_centers"
  | "categories"
  | "payment_methods";

export async function getCatalog(key: CatalogKey) {
  const supabase = await createClient();
  const { data, error } = await supabase.from(key).select("*").order("name");
  if (error) throw new Error(error.message);
  return data;
}
