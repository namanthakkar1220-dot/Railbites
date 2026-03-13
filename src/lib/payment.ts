/**
 * Payment Gateway Integration
 * Handles Razorpay and other payment methods
 */

import { apiPost } from './api';

// ============================================
// RAZORPAY CONFIGURATION
// ============================================

const RAZORPAY_KEY = process.env.REACT_APP_RAZORPAY_KEY_ID || '';

// Declare Razorpay globally
declare global {
  interface Window {
    Razorpay: any;
  }
}

// ============================================
// PAYMENT TYPES
// ============================================

export interface RazorpayOptions {
  key: string;
  amount: number; // Amount in paise (smallest unit)
  currency: string;
  name: string;
  description: string;
  image?: string;
  order_id?: string;
  customer_details: {
    name: string;
    email: string;
    contact: string;
  };
  notes?: Record<string, string>;
  theme?: {
    color: string;
  };
  handler: (response: RazorpayResponse) => void;
  modal?: {
    ondismiss?: () => void;
  };
}

export interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export interface PaymentOrder {
  id: string;
  amount: number; // in rupees
  currency: string;
  receipt: string;
  notes?: Record<string, string>;
}

// ============================================
// RAZORPAY UTILITIES
// ============================================

/**
 * Load Razorpay script dynamically
 */
export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    // Check if Razorpay is already loaded
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      console.error('❌ Failed to load Razorpay script');
      resolve(false);
    };
    document.body.appendChild(script);
  });
}

/**
 * Create a payment order on the backend
 */
export async function createPaymentOrder(
  amount: number,
  receipt: string,
  notes?: Record<string, string>
): Promise<PaymentOrder | null> {
  try {
    const response = await apiPost<PaymentOrder>('/api/orders/payment', {
      amount,
      currency: 'INR',
      receipt,
      notes,
    });

    if (response.success && response.data) {
      console.log('✓ Payment order created:', response.data);
      return response.data;
    } else {
      console.error('❌ Failed to create payment order:', response.error);
      return null;
    }
  } catch (error) {
    console.error('❌ Error creating payment order:', error);
    return null;
  }
}

/**
 * Initiate Razorpay payment
 */
export async function initiateRazorpayPayment(
  options: RazorpayOptions
): Promise<boolean> {
  try {
    // Load Razorpay script
    const isLoaded = await loadRazorpayScript();
    if (!isLoaded) {
      throw new Error('Failed to load Razorpay');
    }

    // Verify key
    if (!RAZORPAY_KEY) {
      console.warn('⚠️  Razorpay key not configured. Enable mock payment.');
      return false;
    }

    // Initiate payment
    const razorpay = new window.Razorpay({
      key: RAZORPAY_KEY,
      ...options,
    });

    razorpay.open();
    return true;
  } catch (error) {
    console.error('❌ Razorpay error:', error);
    return false;
  }
}

/**
 * Verify payment signature
 */
export async function verifyPaymentSignature(
  response: RazorpayResponse
): Promise<boolean> {
  try {
    const verifyResponse = await apiPost<{ verified: boolean }>(
      '/api/payments/verify',
      response
    );

    if (verifyResponse.success && verifyResponse.data?.verified) {
      console.log('✓ Payment verified successfully');
      return true;
    } else {
      console.error('❌ Payment verification failed');
      return false;
    }
  } catch (error) {
    console.error('❌ Verification error:', error);
    return false;
  }
}

// ============================================
// MOCK PAYMENT HANDLING
// ============================================

/**
 * Mock payment processing for testing
 * Remove this in production
 */
export function processMockPayment(
  amount: number,
  method: string,
  details?: any
): Promise<{
  success: boolean;
  transactionId: string;
  message: string;
}> {
  return new Promise((resolve) => {
    // Simulate network delay
    setTimeout(() => {
      // 95% success rate for mock
      const success = Math.random() < 0.95;

      if (success) {
        const transactionId = `TXN${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
        resolve({
          success: true,
          transactionId,
          message: `${method.toUpperCase()} payment of ₹${amount} successful`,
        });
      } else {
        resolve({
          success: false,
          transactionId: '',
          message: 'Payment failed. Please try again.',
        });
      }
    }, 2000);
  });
}

// ============================================
// PAYMENT VALIDATION
// ============================================

export function validatePaymentMethod(
  method: string,
  details?: any
): { valid: boolean; message?: string } {
  switch (method) {
    case 'upi':
      if (!details?.upiId || !details.upiId.includes('@')) {
        return { valid: false, message: 'Invalid UPI ID' };
      }
      return { valid: true };

    case 'card':
      if (!details?.cardNumber || details.cardNumber.replace(/\s/g, '').length < 13) {
        return { valid: false, message: 'Invalid card number' };
      }
      if (!/^\d{2}\/\d{2}$/.test(details?.expiry)) {
        return { valid: false, message: 'Invalid expiry date' };
      }
      if (!details?.cvv || details.cvv.length < 3) {
        return { valid: false, message: 'Invalid CVV' };
      }
      return { valid: true };

    case 'netbanking':
      if (!details?.bank) {
        return { valid: false, message: 'Please select a bank' };
      }
      return { valid: true };

    case 'wallet':
      if (!details?.wallet) {
        return { valid: false, message: 'Please select a wallet' };
      }
      return { valid: true };

    case 'cod':
      return { valid: true };

    default:
      return { valid: false, message: 'Invalid payment method' };
  }
}

// ============================================
// CURRENCY & AMOUNT UTILITIES
// ============================================

export function convertToRazorpayAmount(amountInRupees: number): number {
  // Razorpay expects amount in smallest unit (paise)
  // 1 INR = 100 paise
  return Math.round(amountInRupees * 100);
}

export function formatAmount(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// ============================================
// PAYMENT STATE MANAGEMENT
// ============================================

export interface PaymentState {
  status: 'idle' | 'processing' | 'success' | 'failed';
  transactionId?: string;
  error?: string;
  timestamp?: number;
}

export const initialPaymentState: PaymentState = {
  status: 'idle',
};

// ============================================
// PAYMENT LOGGING
// ============================================

export function logPaymentEvent(
  event: string,
  data: any,
  level: 'info' | 'warn' | 'error' = 'info'
): void {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] Payment | ${event}`;

  switch (level) {
    case 'info':
      console.log(`✓ ${logMessage}`, data);
      break;
    case 'warn':
      console.warn(`⚠️ ${logMessage}`, data);
      break;
    case 'error':
      console.error(`❌ ${logMessage}`, data);
      break;
  }

  // Optionally send to analytics/logging service
  // logToAnalytics({ event, data, timestamp });
}
