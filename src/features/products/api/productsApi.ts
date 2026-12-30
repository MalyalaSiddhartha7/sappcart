import { apiClient } from '../../../shared/api/client'
import type { Product, ProductsResponse } from '../types'

export async function getProducts(limit = 30, signal?: AbortSignal): Promise<ProductsResponse> {
  const { data } = await apiClient.get<ProductsResponse>('/products', { params: { limit }, signal })
  return data
}

export async function getProduct(productId: number, signal?: AbortSignal): Promise<Product> {
  const { data } = await apiClient.get<Product>(`/products/${productId}`, { signal })
  return data
}
