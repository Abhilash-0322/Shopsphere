import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';
import { Product, Category, Review } from '@/types';

// Fetch paginated products catalog
export function useProductsQuery(params: {
  page: number;
  size: number;
  categoryId?: number | null;
  search?: string;
  sort?: string;
}) {
  return useQuery({
    queryKey: ['products', params],
    queryFn: async () => {
      const { page, size, categoryId, search, sort } = params;
      const res = await api.get('/products/', {
        params: {
          page,
          size,
          category_id: categoryId || undefined,
          search: search || undefined,
          sort: sort || undefined
        }
      });
      return res.data;
    }
  });
}

// Fetch individual product details
export function useProductDetailQuery(slug: string) {
  return useQuery<Product>({
    queryKey: ['product', slug],
    queryFn: async () => {
      const res = await api.get(`/products/${slug}`);
      return res.data;
    },
    enabled: !!slug
  });
}

// Fetch categories list
export function useCategoriesQuery() {
  return useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get('/categories/');
      return res.data;
    }
  });
}

// Create new product (Sellers/Admins)
export function useCreateProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/products/', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    }
  });
}

// Update existing product (Sellers/Admins)
export function useUpdateProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      const res = await api.put(`/products/${id}`, data);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product', data.slug] });
    }
  });
}

// Delete product (Sellers/Admins)
export function useDeleteProductMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/products/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    }
  });
}

// Fetch reviews for a product
export function useProductReviewsQuery(productId: number) {
  return useQuery<Review[]>({
    queryKey: ['reviews', productId],
    queryFn: async () => {
      const res = await api.get(`/reviews/product/${productId}`);
      return res.data;
    },
    enabled: !!productId
  });
}

// Create a review
export function useCreateReviewMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { product_id: number; rating: number; comment?: string }) => {
      const res = await api.post('/reviews/', data);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['reviews', data.product_id] });
    }
  });
}
