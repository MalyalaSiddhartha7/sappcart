import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { ShippingAddress } from './addressSchema.ts'

export type CheckoutStep = 'delivery' | 'review' | 'payment'
export type PaymentStatus = 'idle' | 'pending' | 'success' | 'failure'
export interface CheckoutState { step: CheckoutStep; address: ShippingAddress; paymentStatus: PaymentStatus; paymentAttempt: number; checkoutKey: string | null }

const initialAddress: ShippingAddress = { fullName: '', email: '', phone: '', address: '', city: '', state: '', pinCode: '' }
export const initialCheckoutState: CheckoutState = { step: 'delivery', address: initialAddress, paymentStatus: 'idle', paymentAttempt: 0, checkoutKey: null }

const checkoutSlice = createSlice({
  name: 'checkout',
  initialState: initialCheckoutState,
  reducers: {
    startCheckout(state, action: PayloadAction<string>) { if (!state.checkoutKey) state.checkoutKey = action.payload },
    saveAddress(state, action: PayloadAction<ShippingAddress>) { state.address = action.payload; state.step = 'review' },
    goToCheckoutStep(state, action: PayloadAction<CheckoutStep>) {
      if (state.paymentStatus === 'pending' || state.paymentStatus === 'success') return
      state.step = action.payload
    },
    beginPayment(state) {
      if (state.paymentStatus === 'pending' || state.paymentStatus === 'success') return
      state.paymentStatus = 'pending'
      state.paymentAttempt += 1
      state.step = 'payment'
    },
    paymentSucceeded(state) { if (state.paymentStatus === 'pending') state.paymentStatus = 'success' },
    paymentFailed(state) { if (state.paymentStatus === 'pending') state.paymentStatus = 'failure' },
    resetCheckout(state) { Object.assign(state, initialCheckoutState) },
  },
})

export const { startCheckout, saveAddress, goToCheckoutStep, beginPayment, paymentSucceeded, paymentFailed, resetCheckout } = checkoutSlice.actions
export default checkoutSlice.reducer
