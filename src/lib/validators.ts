/**
 * Zod Validation Schemas for RailBites Forms
 * Provides type-safe form validation across the application
 */

import { z } from 'zod';

// ============================================
// USER & AUTH SCHEMAS
// ============================================

export const UserSchema = z.object({
  id: z.string().min(1, 'User ID is required'),
  phone: z.string().regex(/^[0-9]{10}$/, 'Phone must be 10 digits'),
  name: z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name must be less than 100 characters'),
  email: z.string().email('Invalid email address').optional(),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
});

export const SendOTPSchema = z.object({
  phone: z.string()
    .regex(/^[0-9]{10}$/, 'Phone must be 10 digits')
    .min(10, 'Phone is required')
    .max(10, 'Phone must be exactly 10 digits'),
});

export const VerifyOTPSchema = z.object({
  phone: z.string().regex(/^[0-9]{10}$/, 'Phone must be 10 digits'),
  otp: z.string().regex(/^[0-9]{6}$/, 'OTP must be 6 digits'),
  name: z.string().optional(),
});

// ============================================
// CHECKOUT FORM SCHEMAS
// ============================================

export const CheckoutFormSchema = z.object({
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be less than 100 characters'),
  phone: z.string()
    .regex(/^[0-9]{10}$/, 'Phone must be 10 digits'),
  email: z.string()
    .email('Invalid email address'),
  coach: z.string()
    .min(1, 'Coach is required')
    .max(10, 'Coach must be less than 10 characters'),
  seat: z.string()
    .min(1, 'Seat is required')
    .max(10, 'Seat must be less than 10 characters'),
});

export type CheckoutFormType = z.infer<typeof CheckoutFormSchema>;

// ============================================
// PAYMENT SCHEMAS
// ============================================

export const PaymentSchema = z.object({
  orderId: z.string().min(1, 'Order ID is required'),
  amount: z.number().positive('Amount must be greater than 0'),
  paymentMethod: z.enum(['upi', 'card', 'netbanking', 'wallet', 'cod'], {
    errorMap: () => ({ message: 'Invalid payment method' })
  }),
  email: z.string().email('Invalid email address'),
  phone: z.string().regex(/^[0-9]{10}$/, 'Phone must be 10 digits'),
});

export type PaymentType = z.infer<typeof PaymentSchema>;

// ============================================
// ORDER SCHEMAS
// ============================================

export const OrderItemSchema = z.object({
  id: z.string().min(1, 'Item ID is required'),
  name: z.string().min(1, 'Item name is required'),
  price: z.number().positive('Price must be greater than 0'),
  quantity: z.number().int('Quantity must be an integer').positive('Quantity must be at least 1'),
  image: z.string().url('Invalid image URL'),
  restaurant: z.string().min(1, 'Restaurant is required'),
  isVeg: z.boolean().default(false),
});

export const PlaceOrderSchema = z.object({
  pnr_number: z.string().regex(/^[0-9]{10}$/, 'PNR must be 10 digits'),
  train_number: z.string().min(1, 'Train number is required'),
  train_name: z.string().min(1, 'Train name is required'),
  delivery_station: z.string().min(1, 'Delivery station is required'),
  restaurant_id: z.string().min(1, 'Restaurant ID is required'),
  restaurant_name: z.string().min(1, 'Restaurant name is required'),
  total_amount: z.number().positive('Total amount must be greater than 0'),
  tax_amount: z.number().nonnegative('Tax amount cannot be negative').default(0),
  discount_amount: z.number().nonnegative('Discount cannot be negative').default(0),
  delivery_charge: z.number().nonnegative('Delivery charge cannot be negative').default(0),
  expected_arrival: z.string().optional(),
  payment_method: z.enum(['upi', 'card', 'netbanking', 'wallet', 'cod']),
  items: z.array(OrderItemSchema).min(1, 'At least one item is required'),
  user_phone: z.string().regex(/^[0-9]{10}$/, 'Phone must be 10 digits'),
  user_email: z.string().email('Invalid email address'),
  passenger: z.object({
    name: z.string().optional(),
    phone: z.string().optional(),
    coach: z.string().optional(),
    seat: z.string().optional(),
  }).optional(),
});

export type PlaceOrderType = z.infer<typeof PlaceOrderSchema>;

// ============================================
// SEARCH & FILTER SCHEMAS
// ============================================

export const PNRSearchSchema = z.object({
  pnr: z.string()
    .regex(/^[0-9]{10}$/, 'PNR must be 10 digits'),
});

export type PNRSearchType = z.infer<typeof PNRSearchSchema>;

export const OrderTrackingSchema = z.object({
  pnr: z.string().regex(/^[0-9]{10}$/, 'PNR must be 10 digits'),
});

// ============================================
// RESTAURANT SCHEMAS
// ============================================

export const RestaurantFilterSchema = z.object({
  station: z.string().optional(),
  rating: z.number().min(0).max(5).optional(),
  searchTerm: z.string().optional(),
  cuisine: z.string().optional(),
});

export type RestaurantFilterType = z.infer<typeof RestaurantFilterSchema>;

// ============================================
// UTILITY VALIDATION FUNCTIONS
// ============================================

export function validateEmail(email: string): boolean {
  const emailSchema = z.string().email();
  return emailSchema.safeParse(email).success;
}

export function validatePhone(phone: string): boolean {
  const phoneSchema = z.string().regex(/^[0-9]{10}$/);
  return phoneSchema.safeParse(phone).success;
}

export function validatePNR(pnr: string): boolean {
  const pnrSchema = z.string().regex(/^[0-9]{10}$/);
  return pnrSchema.safeParse(pnr).success;
}

export function validateAmount(amount: number): boolean {
  const amountSchema = z.number().positive();
  return amountSchema.safeParse(amount).success;
}
