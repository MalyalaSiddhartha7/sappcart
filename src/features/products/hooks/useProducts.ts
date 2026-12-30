import { useQuery } from '@tanstack/react-query'
import { getProducts } from '../api/productsApi'

export function useProducts(limit = 30) {
  return useQuery({ queryKey: ['products', { limit }], queryFn: ({ signal }) => getProducts(limit, signal) })
}
