import { useEffect, useState, useMemo } from "react";
import { supabase } from "../lib/supabase";
import { Loader2, Search, Filter, Grid2x2, Blocks, Package } from "lucide-react";
import { Link } from "react-router-dom";

export default function Categories() {
  const [categories, setCategories] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("az");
  const [viewMode, setViewMode] = useState<"grid" | "compact">("grid");

  // FETCH CATEGORIES
  const fetchCategories = async () => {
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("order_num", { ascending: true });

    if (!error) setCategories(data || []);
  };

  // FETCH PRODUCTS COUNT
  const fetchProducts = async () => {
    const { data, error } = await supabase.from("products").select("*");
    if (!error) setProducts(data || []);
  };

  useEffect(() => {
    (async () => {
      await fetchCategories();
      await fetchProducts();
      setLoading(false);
    })();
  }, []);

  const getCount = (id: string) => products.filter((p) => p.category_id === id).length;

  // FILTER + SORT
  const filteredCategories = useMemo(() => {
    let list = categories.filter((c) =>
      c.name.toLowerCase().includes(search.toLowerCase())
    );

    if (filter === "az") list.sort((a, b) => a.name.localeCompare(b.name));
    if (filter === "za") list.sort((a, b) => b.name.localeCompare(a.name));
    if (filter === "high") list.sort((a, b) => getCount(b.id) - getCount(a.id));
    if (filter === "low") list.sort((a, b) => getCount(a.id) - getCount(b.id));

    return list;
  }, [search, filter, categories, products]);

  if (loading)
    return (
      <div className="min-h-screen flex justify-center items-center">
        <Loader2 className="animate-spin w-10 h-10 text-primary-orange" />
      </div>
    );

  return (
    <div className="container mx-auto pt-28 pb-12 px-4 min-h-screen">

      {/* HEADER */}
      <div className="flex flex-wrap justify-between items-center mb-6 gap-4">

        <h1 className="font-heading text-4xl">Explore Categories</h1>

        {/* Search Box */}
        <div className="flex items-center gap-2 bg-card/30 border p-2 rounded-lg w-full sm:w-72">
          <Search size={18} className="text-gray-500" />
          <input
            placeholder="Search categories..."
            className="bg-transparent w-full outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Filters */}
        <div className="flex gap-2 items-center bg-card/40 border p-2 rounded-lg">
          <Filter size={18} className="text-gray-500" />
          <select
            className="bg-transparent outline-none"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="az">A - Z</option>
            <option value="za">Z - A</option>
            <option value="high">Most Products</option>
            <option value="low">Least Products</option>
          </select>
        </div>

        {/* View Toggle (Grid/Compact) */}
        <div className="flex gap-2 bg-card/40 border p-2 rounded-lg">
          <button
            className={`p-2 rounded ${viewMode === "grid" ? "bg-primary-orange text-white" : ""}`}
            onClick={() => setViewMode("grid")}
          >
            <Grid2x2 size={20} />
          </button>
          <button
            className={`p-2 rounded ${viewMode === "compact" ? "bg-primary-orange text-white" : ""}`}
            onClick={() => setViewMode("compact")}
          >
            <Blocks size={20} />
          </button>
        </div>
      </div>

      {/* CATEGORY GRID */}
      <div
        className={
          viewMode === "grid"
            ? "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4"
            : "grid grid-cols-1 gap-3"
        }
      >
        {filteredCategories.length > 0 ? (
          filteredCategories.map((cat) => (
            <Link
              key={cat.id}
              to={`/buy-cracker-online?category=${encodeURIComponent(cat.name)}`}
              className="group bg-card p-3 rounded-xl shadow hover:shadow-xl hover:scale-[1.03] transition duration-300 cursor-pointer flex items-center flex-col"
            >
              <div
                className={`rounded-lg overflow-hidden ${
                  viewMode === "compact" ? "w-20 h-20" : "h-28"
                }`}
              >
                <img
                  src={
                    cat.image_url
                      ? `/assets/img/categories/${cat.image_url}`
                      : `/assets/img/logo/logo_2.png`
                  }
                  className="w-full h-full object-cover group-hover:scale-110 duration-300"
                />
              </div>

              <h3 className="mt-2 font-semibold text-sm text-center line-clamp-1">
                {cat.name}
              </h3>

              <p className="text-xs text-primary-orange flex items-center gap-1 mt-1">
                <Package size={12} /> {getCount(cat.id)} Products
              </p>
            </Link>
          ))
        ) : (
          <p className="text-center col-span-full text-gray-500">
            No categories found 😕
          </p>
        )}
      </div>
    </div>
  );
}
