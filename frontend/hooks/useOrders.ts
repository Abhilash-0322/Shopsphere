import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';
import { Order } from '@/types';

// Fetch paginated orders for current user
export function useOrdersQuery(params?: { page?: number; size?: number; status?: string }) {
  return useQuery<{ items: Order[]; total: number; page: number; pages: number }>({
    queryKey: ['orders', params],
    queryFn: async () => {
      const res = await api.get('/orders/', { params: { page: 1, size: 20, ...params } });
      return res.data;
    },
    retry: 1,
  });
}

// Fetch single order detail
export function useOrderDetailQuery(orderId: number | null) {
  return useQuery<Order>({
    queryKey: ['order', orderId],
    queryFn: async () => {
      const res = await api.get(`/orders/${orderId}`);
      return res.data;
    },
    enabled: !!orderId,
  });
}

// Cancel an order
export function useCancelOrderMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (orderId: number) => {
      const res = await api.patch(`/orders/${orderId}/cancel`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });
}

// Apply coupon code to order
export function useApplyCouponMutation() {
  return useMutation({
    mutationFn: async (code: string) => {
      const res = await api.post('/orders/apply-coupon', { code });
      return res.data;
    },
  });
}

// Validate coupon without applying
export function useValidateCoupon(code: string) {
  return useQuery({
    queryKey: ['coupon', code],
    queryFn: async () => {
      const res = await api.get(`/orders/validate-coupon?code=${code}`);
      return res.data;
    },
    enabled: code.length >= 3,
    retry: false,
  });
}
