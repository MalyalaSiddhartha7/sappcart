import { useQueries } from '@tanstack/react-query'
import { getProduct } from '../api/productsApi'

export function useProductsByIds(productIds: number[]) {
  return useQueries({ queries: productIds.map((productId) => ({ queryKey: ['product', productId], queryFn: ({ signal }: { signal: AbortSignal }) => getProduct(productId, signal), enabled: Number.isSafeInteger(productId) && productId > 0 })) })
}
