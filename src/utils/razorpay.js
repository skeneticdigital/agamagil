const RAZORPAY_SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js';
const DEFAULT_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_live_UFPFQ9Hec8Agcy';

let scriptPromise = null;

export function loadRazorpayScript() {
  if (typeof window !== 'undefined' && window.Razorpay) {
    return Promise.resolve(true);
  }
  if (scriptPromise) {
    return scriptPromise;
  }
  scriptPromise = new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = RAZORPAY_SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      scriptPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });
  return scriptPromise;
}

/**
 * Opens Razorpay Checkout modal for the current cart.
 * @param {object} params
 * @param {number} params.amountInRupees
 * @param {Array} params.items
 * @param {'all'|'card'|'upi'} [params.preferredMethod='all']
 * @param {(response: object) => void} params.onSuccess
 * @param {(error: string) => void} params.onError
 * @param {() => void} [params.onDismiss]
 */
export async function openRazorpayCheckout({
  amountInRupees,
  items = [],
  preferredMethod = 'all',
  onSuccess,
  onError,
  onDismiss,
}) {
  const loaded = await loadRazorpayScript();
  if (!loaded || !window.Razorpay) {
    onError?.('Unable to load Razorpay Checkout. Please check your internet connection and try again.');
    return;
  }

  const amountPaise = Math.max(100, Math.round(amountInRupees * 100));
  const itemSummary = items
    .map((item) => `${item.name} x${item.quantity}`)
    .join(', ')
    .slice(0, 220);

  const methodConfig =
    preferredMethod === 'card'
      ? { card: true, upi: true, netbanking: true, wallet: true }
      : preferredMethod === 'upi'
        ? { upi: true, card: true, netbanking: true, wallet: true }
        : { upi: true, card: true, netbanking: true, wallet: true };

  const options = {
    key: DEFAULT_KEY_ID,
    amount: amountPaise,
    currency: 'INR',
    name: 'Agamagil',
    description: itemSummary || 'Agamagil Pantry Order',
    image: `${window.location.origin}/images/agamagil-logo-transparent.png`,
    method: methodConfig,
    config:
      preferredMethod === 'upi'
        ? {
            display: {
              blocks: {
                upi_block: {
                  name: 'Pay via UPI',
                  instruments: [{ method: 'upi' }],
                },
              },
              sequence: ['block.upi_block'],
              preferences: { show_default_blocks: true },
            },
          }
        : preferredMethod === 'card'
          ? {
              display: {
                blocks: {
                  card_block: {
                    name: 'Pay via Card (Visa / Mastercard)',
                    instruments: [{ method: 'card' }],
                  },
                },
                sequence: ['block.card_block'],
                preferences: { show_default_blocks: true },
              },
            }
          : undefined,
    notes: {
      store: 'Agamagil',
      items: itemSummary,
      preferred_method: preferredMethod,
    },
    theme: {
      color: '#123B2A',
    },
    modal: {
      ondismiss: () => {
        onDismiss?.();
      },
    },
    handler: (response) => {
      onSuccess?.(response);
    },
  };

  try {
    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', (failure) => {
      const reason =
        failure?.error?.description ||
        failure?.error?.reason ||
        'Payment could not be completed. Please try again.';
      onError?.(reason);
    });
    rzp.open();
  } catch {
    onError?.('Could not initialize Razorpay Checkout. Please try again.');
  }
}
