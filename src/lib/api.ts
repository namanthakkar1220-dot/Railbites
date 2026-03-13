/**
 * API Error Handling & Request Utilities
 * Provides standardized error handling, retry logic, and request management
 */

import { ApiError, ApiResponse } from '@/types';

// ============================================
// ERROR TYPES & CLASSES
// ============================================

export class ApiRequestError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public details?: string
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

export class ApiTimeoutError extends Error {
  constructor(public timeout: number) {
    super(`Request timeout after ${timeout}ms`);
    this.name = 'ApiTimeoutError';
  }
}

export class ApiNetworkError extends Error {
  constructor(public originalError: Error) {
    super(`Network error: ${originalError.message}`);
    this.name = 'ApiNetworkError';
  }
}

// ============================================
// API REQUEST CONFIGURATION
// ============================================

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
const DEFAULT_TIMEOUT = 30000; // 30 seconds
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second

// ============================================
// ERROR MESSAGE MAPPING
// ============================================

function getErrorMessage(error: any): string {
  if (typeof error === 'string') return error;
  if (error?.message) return error.message;
  if (error?.error) return error.error;
  return 'An unexpected error occurred';
}

function getErrorStatus(error: any): number {
  if (error?.statusCode) return error.statusCode;
  if (error?.status) return error.status;
  return 500;
}

// ============================================
// RETRY LOGIC
// ============================================

async function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = MAX_RETRIES,
  delayMs: number = RETRY_DELAY
): Promise<T> {
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      const statusCode = getErrorStatus(error);

      // Don't retry on client errors (4xx) except for 408, 429
      if (statusCode >= 400 && statusCode < 500 && statusCode !== 408 && statusCode !== 429) {
        throw error;
      }

      // Don't retry on last attempt
      if (attempt === maxRetries) {
        throw error;
      }

      console.warn(`⚠️  Request failed (attempt ${attempt}/${maxRetries}), retrying in ${delayMs}ms...`);
      await delay(delayMs * attempt); // Exponential backoff
    }
  }

  throw lastError || new Error('Max retries exceeded');
}

// ============================================
// TIMEOUT WRAPPER
// ============================================

async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number = DEFAULT_TIMEOUT
): Promise<T> {
  let timeoutId: NodeJS.Timeout;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new ApiTimeoutError(timeoutMs));
    }, timeoutMs);
  });

  try {
    const result = await Promise.race([promise, timeoutPromise]);
    clearTimeout(timeoutId);
    return result;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

// ============================================
// FETCH WRAPPER
// ============================================

async function fetchWithConfig(
  url: string,
  options: RequestInit = {},
  config?: {
    timeout?: number;
    retry?: boolean;
    maxRetries?: number;
  }
): Promise<Response> {
  const fullUrl = url.startsWith('http') ? url : `${API_BASE_URL}${url}`;
  const timeout = config?.timeout || DEFAULT_TIMEOUT;
  const retry = config?.retry !== false;
  const maxRetries = config?.maxRetries || MAX_RETRIES;

  const fetchFn = async () => {
    try {
      const response = await withTimeout(fetch(fullUrl, options), timeout);
      return response;
    } catch (error) {
      if (error instanceof ApiTimeoutError) {
        throw error;
      }
      throw new ApiNetworkError(error as Error);
    }
  };

  return retry ? withRetry(fetchFn, maxRetries) : fetchFn();
}

// ============================================
// PUBLIC API METHODS
// ============================================

export async function apiGet<T = any>(
  endpoint: string,
  config?: RequestInit & { timeout?: number; retry?: boolean }
): Promise<ApiResponse<T>> {
  try {
    const response = await fetchWithConfig(endpoint, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...config?.headers,
      },
      ...config,
    });

    return handleApiResponse<T>(response);
  } catch (error) {
    return handleApiError<T>(error);
  }
}

export async function apiPost<T = any>(
  endpoint: string,
  body?: any,
  config?: RequestInit & { timeout?: number; retry?: boolean }
): Promise<ApiResponse<T>> {
  try {
    const response = await fetchWithConfig(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...config?.headers,
      },
      body: body ? JSON.stringify(body) : undefined,
      ...config,
    });

    return handleApiResponse<T>(response);
  } catch (error) {
    return handleApiError<T>(error);
  }
}

export async function apiPut<T = any>(
  endpoint: string,
  body?: any,
  config?: RequestInit & { timeout?: number; retry?: boolean }
): Promise<ApiResponse<T>> {
  try {
    const response = await fetchWithConfig(endpoint, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...config?.headers,
      },
      body: body ? JSON.stringify(body) : undefined,
      ...config,
    });

    return handleApiResponse<T>(response);
  } catch (error) {
    return handleApiError<T>(error);
  }
}

export async function apiDelete<T = any>(
  endpoint: string,
  config?: RequestInit & { timeout?: number; retry?: boolean }
): Promise<ApiResponse<T>> {
  try {
    const response = await fetchWithConfig(endpoint, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        ...config?.headers,
      },
      ...config,
    });

    return handleApiResponse<T>(response);
  } catch (error) {
    return handleApiError<T>(error);
  }
}

// ============================================
// RESPONSE HANDLING
// ============================================

async function handleApiResponse<T = any>(response: Response): Promise<ApiResponse<T>> {
  const contentType = response.headers.get('content-type');
  let data: any = null;

  if (contentType?.includes('application/json')) {
    data = await response.json();
  }

  if (!response.ok) {
    const error = data as ApiError;
    console.error(`❌ API Error [${response.status}]:`, error.error);

    return {
      success: false,
      message: error.error || `HTTP ${response.status}`,
      data: data,
      error: error.error || `HTTP ${response.status}`,
    };
  }

  console.log(`✓ API Success [${response.status}]:`, data?.message || 'OK');

  return {
    success: response.ok,
    message: data?.message,
    data: data?.data || data,
    error: undefined,
  };
}

function handleApiError<T = any>(error: any): ApiResponse<T> {
  if (error instanceof ApiTimeoutError) {
    console.error('❌ API Timeout:', error.message);
    return {
      success: false,
      message: 'Request timed out. Please try again.',
      error: error.message,
    };
  }

  if (error instanceof ApiNetworkError) {
    console.error('❌ Network Error:', error.message);
    return {
      success: false,
      message: 'Network error. Please check your connection.',
      error: error.message,
    };
  }

  const message = getErrorMessage(error);
  console.error('❌ API Error:', message);

  return {
    success: false,
    message: message || 'An error occurred',
    error: message,
  };
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

export function isApiError(response: ApiResponse): boolean {
  return !response.success;
}

export function isApiSuccess(response: ApiResponse): boolean {
  return response.success;
}

export function getApiErrorMessage(response: ApiResponse): string {
  return response.error || response.message || 'An error occurred';
}

// ============================================
// BATCH REQUEST HANDLING
// ============================================

export async function apiBatch<T = any>(
  requests: Array<{
    method: 'GET' | 'POST' | 'PUT' | 'DELETE';
    endpoint: string;
    body?: any;
  }>
): Promise<Array<ApiResponse<T>>> {
  return Promise.all(
    requests.map(req => {
      switch (req.method) {
        case 'GET':
          return apiGet<T>(req.endpoint);
        case 'POST':
          return apiPost<T>(req.endpoint, req.body);
        case 'PUT':
          return apiPut<T>(req.endpoint, req.body);
        case 'DELETE':
          return apiDelete<T>(req.endpoint);
      }
    })
  );
}
