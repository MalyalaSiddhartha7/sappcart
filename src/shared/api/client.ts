import axios from 'axios'

export const apiClient = axios.create({
  baseURL: 'https://dummyjson.com',
  timeout: 12_000,
  headers: { Accept: 'application/json' },
})
