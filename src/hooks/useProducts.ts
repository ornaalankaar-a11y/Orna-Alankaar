import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Database } from '../types/supabase';
import * as XLSX from 'xlsx';

type ProductDB = Database['public']['Tables']['products']['Row'];
type CategoryDB = Database['public']['Tables']['categories']['Row'];

export interface ProductWithCategory extends ProductDB {
  categories: CategoryDB;
}

export function useProducts() {
  const [products, setProducts] = useState<ProductWithCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProducts();

    // Realtime subscription for updates
    const subscription = supabase
      .channel('products-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'products',
        },
        () => fetchProducts()
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // 🔥 FIXED (order_num instead of order)
  const fetchProducts = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          categories:category_id (
            id,
            name,
            description,
            image_url
          )
        `)
        .eq('is_active', true)
        .order('order_num', { ascending: true, nullsLast: true }) // ✔ FIXED
        .order('name', { ascending: true });

      if (error) throw error;

      setProducts(data || []);
    } catch (err) {
      console.error('Error fetching products:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const updateProductStock = async (productId: string, stock: number) => {
    try {
      const { error } = await supabase
        .from('products')
        .update({ stock })
        .eq('id', productId);

      if (error) throw error;

      await fetchProducts();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      return false;
    }
  };

  const exportProductsToExcel = () => {
    try {
      const exportData = products.map(product => ({
        ID: product.id,
        ProductCode: product.product_code,
        Name: product.name,
        Category: product.categories?.name,
        'Actual Price': product.actual_price,
        'Offer Price': product.offer_price,
        'Discount %': product.discount_percentage,
        Content: product.content,
        Stock: product.stock,
        Description: product.description,
        Order: product.order_num,
      }));

      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Products');
      XLSX.writeFile(workbook, 'products_export.xlsx');

      return true;
    } catch {
      setError('Export failed');
      return false;
    }
  };

  const importProductsFromExcel = async (file: File): Promise<boolean> => {
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json<any>(worksheet);

      const categoriesRes = await supabase
        .from('categories')
        .select('id, name');

      const categoryMap = new Map<string, string>();
      categoriesRes.data?.forEach(cat =>
        categoryMap.set(cat.name.toLowerCase(), cat.id)
      );

      for (const row of jsonData) {
        const categoryName = row.Category?.toLowerCase();
        let categoryId = categoryMap.get(categoryName);

        if (!categoryId) {
          const newCat = await supabase
            .from('categories')
            .insert({ name: row.Category })
            .select('id')
            .single();
          categoryId = newCat.data?.id;
          categoryMap.set(categoryName, categoryId);
        }

        await supabase.from('products').upsert({
          name: row.Name,
          category_id: categoryId,
          actual_price: row['Actual Price'],
          offer_price: row['Offer Price'],
          discount_percentage: row['Discount %'],
          content: row.Content,
          stock: row.Stock,
          description: row.Description,
          order_num: row.Order,
          is_active: true,
        });
      }

      await fetchProducts();
      return true;
    } catch {
      setError('Import failed');
      return false;
    }
  };

  return {
    products,
    loading,
    error,
    fetchProducts,
    updateProductStock,
    exportProductsToExcel,
    importProductsFromExcel,
  };
}
