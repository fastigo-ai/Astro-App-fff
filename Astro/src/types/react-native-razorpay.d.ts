declare module 'react-native-razorpay' {
  export interface RazorpayCheckoutOptions {
    description?: string;
    image?: string;
    currency?: string;
    key: string;
    amount: number | string;
    name?: string;
    order_id?: string;
    prefill?: {
      email?: string;
      contact?: string;
      name?: string;
      method?: string;
    };
    theme?: {
      color?: string;
      backdrop_color?: string;
    };
    notes?: Record<string, string>;
    modal?: {
      backdropclose?: boolean;
      escape?: boolean;
      handleback?: boolean;
      confirm_close?: boolean;
      animation?: boolean;
    };
    send_sms_hash?: boolean;
    retry?: {
      enabled?: boolean;
      max_count?: number;
    };
    [key: string]: any;
  }

  export interface RazorpaySuccessResponse {
    razorpay_payment_id: string;
    razorpay_order_id?: string;
    razorpay_signature?: string;
    [key: string]: any;
  }

  export interface RazorpayErrorResponse {
    code?: number;
    description?: string;
    error?: {
      field?: string;
      description?: string;
      code?: string;
      step?: string;
      reason?: string;
      metadata?: Record<string, any>;
    };
    [key: string]: any;
  }

  export default class RazorpayCheckout {
    static open(
      options: RazorpayCheckoutOptions,
      successCallback?: (data: RazorpaySuccessResponse) => void,
      errorCallback?: (data: RazorpayErrorResponse) => void
    ): Promise<RazorpaySuccessResponse>;
    static onExternalWalletSelection(externalWalletCallback: (data: any) => void): void;
  }
}
