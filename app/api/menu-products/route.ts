import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

const PAGE_SIZE = 60;

function escapeLikeValue(value: string) {
  return value.replace(/[\\%_]/g, "\\$&");
}

export async function GET(request: NextRequest) {
  const pageValue = request.nextUrl.searchParams.get("page") ?? "1";
  const page = Number(pageValue);

  if (!Number.isSafeInteger(page) || page < 1) {
    return NextResponse.json({ error: "Invalid page number" }, { status: 400 });
  }

  const categoryId = request.nextUrl.searchParams.get("categoryId");
  const search = request.nextUrl.searchParams.get("search")?.trim().slice(0, 100) ?? "";
  const sortBy = request.nextUrl.searchParams.get("sortBy");
  const offset = (page - 1) * PAGE_SIZE;

  if (!Number.isSafeInteger(offset)) {
    return NextResponse.json({ error: "Invalid page number" }, { status: 400 });
  }

  const supabase = createClient();
  let query = supabase
    .from("products")
    .select("*, category:categories(*), product_variants(count)", {
      count: "exact",
    });

  if (categoryId && categoryId !== "all") {
    query = query.eq("category_id", categoryId);
  }

  if (search) {
    const pattern = `%${escapeLikeValue(search)}%`;
    const { data: matchingCategories, error: categoryError } = await supabase
      .from("categories")
      .select("id")
      .ilike("name", pattern);

    if (categoryError) {
      console.error("Unable to search menu categories.", categoryError);
      return NextResponse.json(
        { error: "Unable to load menu products" },
        { status: 500 },
      );
    }

    const escapedSearch = search
      .replace(/[\\%_]/g, "\\$&")
      .replace(/"/g, '\\"');
    const searchFilters = [
      `name.ilike."%${escapedSearch}%"`,
      `description.ilike."%${escapedSearch}%"`,
    ];

    if (matchingCategories.length > 0) {
      searchFilters.push(
        `category_id.in.(${matchingCategories.map(({ id }) => id).join(",")})`,
      );
    }

    query = query.or(searchFilters.join(","));
  }

  if (sortBy === "price-asc" || sortBy === "price-desc") {
    query = query
      .order("price", { ascending: sortBy === "price-asc" })
      .order("created_at", { ascending: false })
      .order("id", { ascending: true });
  } else {
    query = query
      .order("created_at", { ascending: false })
      .order("id", { ascending: true });
  }

  const { data, count, error } = await query.range(
    offset,
    offset + PAGE_SIZE - 1,
  );

  if (error) {
    console.error("Unable to load menu products.", error);
    return NextResponse.json(
      { error: "Unable to load menu products" },
      { status: 500 },
    );
  }

  const products = (data ?? []).map(({ product_variants, ...product }) => ({
    ...product,
    has_variants:
      product.is_variable && (product_variants?.[0]?.count ?? 0) > 0,
  }));
  const totalCount = count ?? 0;

  return NextResponse.json({
    products,
    totalCount,
    hasMore: offset + products.length < totalCount,
  });
}
