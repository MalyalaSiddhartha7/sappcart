import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getProduct } from '../api/productsApi'
import type { Product, ProductsResponse } from '../types'

export function useProduct(productId: number) {
  const queryClient = useQueryClient()
  const catalogKey = ['products', { limit: 30 }] as const
  return useQuery({
    queryKey: ['product', productId],
    queryFn: ({ signal }) => getProduct(productId, signal),
    enabled: Number.isSafeInteger(productId) && productId > 0,
    initialData: () => queryClient.getQueryData<ProductsResponse>(catalogKey)?.products.find((product: Product) => product.id === productId),
    initialDataUpdatedAt: () => queryClient.getQueryState(catalogKey)?.dataUpdatedAt,
  })
}
