import React, { useEffect, useRef, useState } from 'react';
import { Check, Loader2, Lock, X } from 'lucide-react';
import { BagItem, useStore } from '../../store/useStore';
import { formatINR } from '../../utils/formatCurrency';
import { KapdaLogo } from './KapdaLogo';

type PaymentMethod = 'upi' | 'card';

interface OrderReceipt {
  orderId: string;
  fullName: string;
  address: string;
  cityPin: string;
  paymentSummary: string;
  deliveryWindow: string;
  items: BagItem[];
  total: number;
}

function generateOrderId(): string {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `KPD-2026-${randomDigits}`;
}

export const CheckoutModal: React.FC = () => {
  const isCheckoutOpen = useStore((s) => s.isCheckoutOpen);
  const bag = useStore((s) => s.bag);
  const closeCheckout = useStore((s) => s.closeCheckout);
  const clearBag = useStore((s) => s.clearBag);
  const setViewMode = useStore((s) => s.setViewMode);

  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [cityPin, setCityPin] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isCheckoutOpen) {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      setIsProcessing(false);
      setReceipt(null);
      setErrorMsg('');
      return;
    }

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isProcessing) {
        closeCheckout();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isCheckoutOpen, isProcessing, closeCheckout]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  if (!isCheckoutOpen) return null;

  const bagTotal = bag.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isProcessing) return;

    if (!fullName.trim() || !address.trim() || !cityPin.trim()) {
      setErrorMsg('Please enter your name, shipping address, and city / PIN.');
      return;
    }

    if (paymentMethod === 'upi' && !upiId.trim()) {
      setErrorMsg('Please enter your simulated UPI ID (e.g. name@upi).');
      return;
    }

    if (paymentMethod === 'card' && (!cardNumber.trim() || !cardExpiry.trim() || !cardCvv.trim())) {
      setErrorMsg('Please fill in the simulated card fields.');
      return;
    }

    setErrorMsg('');
    setIsProcessing(true);

    const snapshotItems = bag.map((item) => ({ ...item }));
    const snapshotTotal = bagTotal;
    const digitsOnly = cardNumber.replace(/\D/g, '');
    const last4 = digitsOnly.slice(-4) || '4242';
    const paymentSummary =
      paymentMethod === 'upi' ? `UPI · ${upiId.trim()}` : `Card · •••• ${last4}`;

    timerRef.current = window.setTimeout(() => {
      const nextReceipt: OrderReceipt = {
        orderId: generateOrderId(),
        fullName: fullName.trim(),
        address: address.trim(),
        cityPin: cityPin.trim(),
        paymentSummary,
        deliveryWindow: '22–24 Dec 2026 · Insured Courier',
        items: snapshotItems,
        total: snapshotTotal,
      };
      clearBag();
      setIsProcessing(false);
      setReceipt(nextReceipt);
    }, 800);
  };

  const handleContinueExploring = () => {
    closeCheckout();
    setViewMode('carousel');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={receipt ? 'Order Confirmation Pass' : 'Checkout'}
      data-testid="checkout-modal"
      onClick={() => {
        if (!isProcessing) closeCheckout();
      }}
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-white/60 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-card relative w-full max-w-[540px] max-h-[92vh] overflow-y-auto rounded-2xl border border-neutral-200/90 bg-white p-6 sm:p-8 shadow-2xl"
      >
        {!isProcessing && (
          <button
            type="button"
            onClick={closeCheckout}
            aria-label="Close checkout"
            className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-600 transition-all hover:border-[#111111] hover:text-[#111111] focus:outline-none cursor-pointer"
          >
            <X className="h-4 w-4 stroke-[1.75]" />
          </button>
        )}

        {receipt ? (
          /* Step 2 — Branded Order Confirmation Pass */
          <div data-testid="order-confirmation-pass" className="animate-editorial-reveal">
            <div className="flex items-center justify-between border-b border-dashed border-neutral-200 pb-5 pr-8">
              <div className="flex items-center gap-3">
                <KapdaLogo size={26} className="text-[#111111]" />
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.26em] text-neutral-400 uppercase">
                    Kapda Atelier Pass
                  </p>
                  <h2 className="mt-0.5 text-lg font-bold tracking-tight text-[#111111]">
                    Order Confirmed
                  </h2>
                </div>
              </div>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-950 text-white">
                <Check className="h-4 w-4 stroke-[2.5]" />
              </span>
            </div>

            {/* Pass Metadata Grid */}
            <div className="mt-5 grid grid-cols-2 gap-4 rounded-xl border border-neutral-200/80 bg-[#f7f7f7] p-4">
              <div>
                <p className="text-[9px] font-semibold tracking-[0.22em] text-neutral-400 uppercase">
                  Order ID
                </p>
                <p
                  data-testid="order-id"
                  className="mt-1 tabular-nums text-xs font-bold tracking-[0.06em] text-[#111111]"
                >
                  {receipt.orderId}
                </p>
              </div>
              <div>
                <p className="text-[9px] font-semibold tracking-[0.22em] text-neutral-400 uppercase">
                  Estimated Delivery
                </p>
                <p className="mt-1 text-xs font-medium text-[#111111]">
                  {receipt.deliveryWindow}
                </p>
              </div>
              <div>
                <p className="text-[9px] font-semibold tracking-[0.22em] text-neutral-400 uppercase">
                  Dispatch To
                </p>
                <p className="mt-1 text-xs font-medium text-[#111111]">{receipt.fullName}</p>
                <p className="text-[11px] text-neutral-500">
                  {receipt.address}, {receipt.cityPin}
                </p>
              </div>
              <div>
                <p className="text-[9px] font-semibold tracking-[0.22em] text-neutral-400 uppercase">
                  Payment Method
                </p>
                <p className="mt-1 text-xs font-medium text-[#111111]">
                  {receipt.paymentSummary}
                </p>
              </div>
            </div>

            {/* Itemized Summary */}
            <div className="mt-5">
              <p className="text-[10px] font-semibold tracking-[0.22em] text-neutral-400 uppercase">
                Itemized Summary
              </p>
              <ul className="mt-2.5 divide-y divide-neutral-100 border-t border-b border-neutral-100">
                {receipt.items.map((item) => (
                  <li
                    key={`${item.product.id}-${item.size}-${item.colorway.name}`}
                    className="flex items-center justify-between gap-3 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#111111] truncate">{item.product.name}</p>
                      <p className="text-[11px] text-neutral-500">
                        {item.colorway.name} · Size {item.size} × {item.quantity}
                      </p>
                    </div>
                    <span className="shrink-0 font-semibold text-[#111111] tabular-nums">
                      {formatINR(item.product.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs font-medium tracking-[0.14em] text-neutral-500 uppercase">
                  Total Paid
                </span>
                <span className="text-lg font-bold text-[#111111] tabular-nums">
                  {formatINR(receipt.total)}
                </span>
              </div>
            </div>

            <button
              type="button"
              data-testid="continue-exploring-button"
              onClick={handleContinueExploring}
              className="mt-6 w-full rounded-full bg-[#111111] py-3.5 text-[11px] font-semibold tracking-[0.22em] text-white uppercase transition-colors hover:bg-neutral-800 cursor-pointer"
            >
              CONTINUE EXPLORING
            </button>
          </div>
        ) : (
          /* Step 1 — Details & Simulated Payment */
          <form onSubmit={handleSubmit} noValidate>
            <div className="flex items-center gap-3 border-b border-neutral-100 pb-4 pr-8">
              <KapdaLogo size={20} className="text-[#111111]" />
              <div>
                <p className="text-[10px] font-semibold tracking-[0.24em] text-neutral-400 uppercase">
                  01 / Details &amp; Payment
                </p>
                <h2 className="mt-0.5 text-lg font-bold tracking-tight text-[#111111]">
                  Atelier Checkout
                </h2>
              </div>
            </div>

            <div className="mt-5 space-y-3.5">
              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-[10px] font-semibold tracking-[0.2em] text-neutral-500 uppercase"
                >
                  Full Name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Mehta"
                  className="mt-1.5 w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-xs text-[#111111] placeholder:text-neutral-400 focus:border-[#111111] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="block text-[10px] font-semibold tracking-[0.2em] text-neutral-500 uppercase"
                >
                  Shipping Address
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="42 Linking Road, Bandra West"
                  className="mt-1.5 w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-xs text-[#111111] placeholder:text-neutral-400 focus:border-[#111111] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-city-pin"
                  className="block text-[10px] font-semibold tracking-[0.2em] text-neutral-500 uppercase"
                >
                  City / PIN
                </label>
                <input
                  id="checkout-city-pin"
                  type="text"
                  value={cityPin}
                  onChange={(e) => setCityPin(e.target.value)}
                  placeholder="Mumbai · 400050"
                  className="mt-1.5 w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-xs text-[#111111] placeholder:text-neutral-400 focus:border-[#111111] focus:outline-none"
                />
              </div>

              {/* Payment Method Toggle */}
              <div className="pt-1">
                <span className="block text-[10px] font-semibold tracking-[0.2em] text-neutral-500 uppercase">
                  Payment Method (Simulated)
                </span>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('upi')}
                    className={`rounded-xl border py-2 text-[11px] font-semibold tracking-[0.16em] uppercase transition-all cursor-pointer ${
                      paymentMethod === 'upi'
                        ? 'border-[#111111] bg-[#111111] text-white'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:border-[#111111]'
                    }`}
                  >
                    UPI
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`rounded-xl border py-2 text-[11px] font-semibold tracking-[0.16em] uppercase transition-all cursor-pointer ${
                      paymentMethod === 'card'
                        ? 'border-[#111111] bg-[#111111] text-white'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:border-[#111111]'
                    }`}
                  >
                    Card
                  </button>
                </div>

                {paymentMethod === 'upi' ? (
                  <div className="mt-2.5">
                    <input
                      id="checkout-upi"
                      type="text"
                      aria-label="UPI ID"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="yourname@upi"
                      className="w-full rounded-xl border border-neutral-200 bg-[#fafafa] px-3.5 py-2.5 text-xs text-[#111111] placeholder:text-neutral-400 focus:border-[#111111] focus:bg-white focus:outline-none"
                    />
                  </div>
                ) : (
                  <div className="mt-2.5 grid grid-cols-4 gap-2">
                    <input
                      id="checkout-card-number"
                      type="text"
                      aria-label="Mock Card Number"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="4242 •••• •••• 4242"
                      className="col-span-2 rounded-xl border border-neutral-200 bg-[#fafafa] px-3 py-2.5 text-xs text-[#111111] placeholder:text-neutral-400 focus:border-[#111111] focus:bg-white focus:outline-none"
                    />
                    <input
                      id="checkout-card-expiry"
                      type="text"
                      aria-label="Mock Card Expiry"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="08/29"
                      className="rounded-xl border border-neutral-200 bg-[#fafafa] px-3 py-2.5 text-xs text-[#111111] placeholder:text-neutral-400 focus:border-[#111111] focus:bg-white focus:outline-none"
                    />
                    <input
                      id="checkout-card-cvv"
                      type="password"
                      aria-label="Mock Card CVV"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      placeholder="CVV"
                      maxLength={4}
                      className="rounded-xl border border-neutral-200 bg-[#fafafa] px-3 py-2.5 text-xs text-[#111111] placeholder:text-neutral-400 focus:border-[#111111] focus:bg-white focus:outline-none"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Order Summary */}
            <div className="mt-5 rounded-xl border border-neutral-200/80 bg-[#f7f7f7] p-3.5">
              <div className="flex items-center justify-between text-[10px] font-semibold tracking-[0.2em] text-neutral-400 uppercase">
                <span>Order Summary</span>
                <span>
                  {bag.reduce((sum, i) => sum + i.quantity, 0)}{' '}
                  {bag.reduce((sum, i) => sum + i.quantity, 0) === 1 ? 'Item' : 'Items'}
                </span>
              </div>
              <ul className="mt-2 space-y-1.5">
                {bag.map((item) => (
                  <li
                    key={`${item.product.id}-${item.size}-${item.colorway.name}`}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="text-neutral-700 truncate">
                      {item.product.name} ({item.colorway.name}, {item.size}) × {item.quantity}
                    </span>
                    <span className="shrink-0 font-semibold text-[#111111] tabular-nums">
                      {formatINR(item.product.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-2.5 flex items-center justify-between border-t border-neutral-200 pt-2.5 text-sm">
                <span className="font-medium text-neutral-600">Total</span>
                <span className="font-bold text-[#111111] tabular-nums">
                  {formatINR(bagTotal)}
                </span>
              </div>
            </div>

            {errorMsg && (
              <p role="alert" className="mt-3 text-xs font-medium text-red-700">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              data-testid="place-order-button"
              disabled={isProcessing}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#111111] py-3.5 text-[11px] font-semibold tracking-[0.2em] text-white uppercase transition-all hover:bg-neutral-800 disabled:opacity-80 cursor-pointer"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>CONFIRMING ORDER...</span>
                </>
              ) : (
                <>
                  <Lock className="h-3 w-3 stroke-[2]" />
                  <span>PLACE ORDER · {formatINR(bagTotal)}</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
