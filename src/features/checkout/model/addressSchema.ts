import { z } from 'zod'

export const addressSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name.'),
  email: z.string().trim().email('Enter a valid email address.'),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number.'),
  address: z.string().trim().min(8, 'Enter your street and address details.'),
  city: z.string().trim().min(2, 'Enter your city.'),
  state: z.string().trim().min(2, 'Enter your state.'),
  pinCode: z.string().trim().regex(/^[1-9]\d{5}$/, 'Enter a valid 6-digit PIN code.'),
})

export type ShippingAddress = z.infer<typeof addressSchema>
export const emptyAddress: ShippingAddress = { fullName: '', email: '', phone: '', address: '', city: '', state: '', pinCode: '' }
