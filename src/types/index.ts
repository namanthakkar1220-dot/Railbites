/**
 * Shared TypeScript Types for RailBites Application
 */

// ============================================
// USER & AUTH TYPES
// ============================================

export interface User {
  id: string;
  phone: string;
  name: string;
  email?: string;
  created_at?: string;
  updated_at?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user?: User;
}

// ============================================
// PNR & TRAIN TYPES
// ============================================

export interface PassengerInfo {
  coach: string;
  seatNumber: string;
  status: 'CNF' | 'RAC' | 'WL'; // Confirmed, Reservation Against Cancellation, Waiting List
}

export interface RouteStation {
  code: string;
  name: string;
  arrivalTime: string;
  departureTime: string;
}

export interface PNRResponse {
  pnr: string;
  trainNumber: string;
  trainName: string;
  boardingStation: string;
  destinationStation: string;
  dateOfJourney: string;
  passengerInfo: PassengerInfo[];
  route: RouteStation[];
}

// ============================================
// CART & ORDER TYPES
// ============================================

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  restaurant: string;
  isVeg: boolean;
  comboOfferId?: string;
}

export interface Offer {
  id: string;
  title: string;
  code: string;
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  restaurant: string;
  isVeg: boolean;
}

export interface Order {
  id: string;
  order_id: string;
  order_id_client?: string | null;
  pnr_number: string;
  train_number: string;
  train_name: string;
  delivery_station: string;
  restaurant_id: string;
  restaurant_name: string;
  total_amount: number;
  tax_amount: number;
  discount_amount: number;
  delivery_charge: number;
  expected_arrival?: string | null;
  payment_method: 'upi' | 'card' | 'netbanking' | 'wallet' | 'cod';
  items: OrderItem[];
  user_phone: string;
  user_email: string;
  passenger?: {
    name?: string;
    phone?: string;
    coach?: string;
    seat?: string;
  };
  order_status: 'PLACED' | 'ACCEPTED' | 'PREPARING' | 'READY' | 'DELIVERED' | 'CANCELLED';
  created_at: string;
  accepted_at?: string;
  vendor_id?: string;
}

export interface OrderPricing {
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  tax: number;
  grandTotal: number;
  appliedOffer?: Offer | null;
}

// ============================================
// CHECKOUT FORM TYPES
// ============================================

export interface CheckoutFormData {
  name: string;
  phone: string;
  email: string;
  coach: string;
  seat: string;
}

// ============================================
// PAYMENT TYPES
// ============================================

export interface PaymentMethod {
  id: 'upi' | 'card' | 'netbanking' | 'wallet' | 'cod';
  label: string;
  icon?: string;
}

export interface RazorpayOrderResponse {
  id: string;
  amount: number;
  amount_paid: number;
  currency: string;
  status: string;
}

// ============================================
// RESTAURANT & MENU TYPES
// ============================================

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  description?: string;
  image: string;
  restaurant: string;
  isVeg: boolean;
  category?: string;
}

export interface Restaurant {
  id: string;
  name: string;
  station: string;
  rating?: number;
  deliveryTime?: string;
  cuisines?: string[];
  image?: string;
}

// ============================================
// VENDOR TYPES
// ============================================

export interface VendorProfile extends User {
  restaurant_id: string;
  restaurant_name: string;
  station: string;
  phone_verified?: boolean;
}

// ============================================
// API REQUEST/RESPONSE TYPES
// ============================================

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface SendOTPRequest {
  phone: string;
}

export interface VerifyOTPRequest {
  phone: string;
  otp: string;
  name?: string;
}

export interface PlaceOrderRequest {
  pnr_number: string;
  train_number: string;
  train_name: string;
  delivery_station: string;
  restaurant_id: string;
  restaurant_name: string;
  total_amount: number;
  tax_amount: number;
  discount_amount: number;
  delivery_charge: number;
  expected_arrival?: string;
  payment_method: string;
  items: OrderItem[];
  user_phone: string;
  user_email: string;
  passenger?: Record<string, any>;
  order_id_client?: string;
}

export interface UpdateOrderStatusRequest {
  status: string;
  vendor_id?: string;
}

// ============================================
// ERROR TYPES
// ============================================

export interface ApiError {
  error: string;
  details?: string;
  code?: string;
}

// ============================================
// UTILITY TYPES
// ============================================

export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

export interface PaginationMeta {
  currentPage: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}
