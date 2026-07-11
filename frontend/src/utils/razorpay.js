import { apiCall } from './api.js';
import { toast } from 'sonner';

/**
 * Loads the Razorpay SDK script dynamically if not already loaded.
 * @returns {Promise<boolean>}
 */
export const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

/**
 * Opens the Razorpay payment modal, handles script loading, pre-populates user data,
 * and automatically triggers backend signature verification on success.
 */
export const openRazorpayPayment = async ({
  key,
  amount,
  currency = 'INR',
  orderId,
  description,
  prefill,
  onSuccess,
  onDismiss,
  onStart = () => {},
  onEnd = () => {}
}) => {
  onStart();
  try {
    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) {
      toast.error('Failed to load Razorpay SDK. Check connection.');
      onEnd();
      return;
    }

    const options = {
      key: key || 'rzp_test_simulatedkeyid',
      amount,
      currency,
      name: 'Keep It Shop',
      image: 'https://airbebin.22web.org/assets/public/logo.png',
      description,
      order_id: orderId,
      prefill: {
        name: prefill?.name || '',
        email: prefill?.email || ''
      },
      theme: {
        color: "#FFC50C"
      },
      modal: {
        ondismiss: () => {
          toast.warning('Payment cancelled by customer');
          if (onDismiss) onDismiss();
          onEnd();
        }
      },
      handler: async (response) => {
        onStart();
        try {
          const verifyRes = await apiCall('/orders/verify', {
            method: 'POST',
            body: {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            }
          });

          if (verifyRes.success) {
            toast.success('Payment successful! Order processed.');
            await onSuccess(verifyRes);
          } else {
            toast.error('Payment verification failed.');
          }
        } catch (verifyErr) {
          toast.error(verifyErr.message || 'Payment verification failed');
        } finally {
          onEnd();
        }
      }
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  } catch (err) {
    toast.error(err.message || 'Failed to trigger payment modal');
    onEnd();
  }
};
