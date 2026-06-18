import Razorpay from 'razorpay';
import crypto from 'crypto';
import dotenv from "dotenv";
dotenv.config();

let razorpayInstance = null;
const isSimulationMode = !process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET;

if (!isSimulationMode) {
  try {
    razorpayInstance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });
    console.log('Razorpay initialized successfully.');
  } catch (error) {
    console.error('Error initializing Razorpay, falling back to Simulation Mode:', error.message);
  }
} else {
  console.log('Razorpay running in SIMULATION MODE.');
}

/**
 * Create a new Razorpay order
 * @param {number} amount - Amount in INR (not paise, we will convert to paise inside)
 * @param {string} receipt - Unique receipt ID
 */
export const createRazorpayOrder = async (amount, receipt) => {
  if (isSimulationMode || !razorpayInstance) {
    // Return mock Razorpay Order
    return {
      id: `order_sim_${crypto.randomBytes(6).toString('hex')}`,
      entity: 'order',
      amount: amount * 100, // in paise
      amount_paid: 0,
      amount_due: amount * 100,
      currency: 'INR',
      receipt: receipt,
      status: 'created',
      attempts: 0,
      created_at: Math.floor(Date.now() / 1000),
      isSimulated: true
    };
  }

  try {
    const options = {
      amount: Math.round(amount * 100), // convert to paise
      currency: 'INR',
      receipt: receipt
    };
    return await razorpayInstance.orders.create(options);
  } catch (error) {
    console.error('Razorpay order creation error:', error);
    throw new Error('Failed to create payment gateway order: ' + error.message);
  }
};

/**
 * Verify payment signature
 */
export const verifyPaymentSignature = (razorpayOrderId, razorpayPaymentId, signature) => {
  if (isSimulationMode || razorpayOrderId.startsWith('order_sim_')) {
    // In simulation mode, accept signatures starting with "sim_sig_" or just pass true
    return true;
  }

  try {
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    const generated_signature = crypto
      .createHmac('sha256', keySecret)
      .update(razorpayOrderId + '|' + razorpayPaymentId)
      .digest('hex');

    return generated_signature === signature;
  } catch (error) {
    console.error('Razorpay signature verification error:', error);
    return false;
  }
};

export const getRazorpayKeyId = () => {
  return process.env.RAZORPAY_KEY_ID || 'rzp_test_simulatedkeyid';
};
