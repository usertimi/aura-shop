import React, { useState } from 'react';
import { X, Plus, Minus, MapPin, Package } from 'lucide-react';
import { usePaystackPayment } from 'react-paystack';

const DELIVERY_ZONES = [
  { id: 'mowe', label: 'Mowe (Intra-city)', fee: 1000 },
  { id: 'ijebu', label: 'Ijebu-Ode & environs', fee: 2000 },
  { id: 'sagamu', label: 'Sagamu & environs', fee: 2500 },
  { id: 'abeokuta', label: 'Abeokuta', fee: 3500 },
  { id: 'ikorodu', label: 'Ikorodu, Lagos', fee: 4000 },
  { id: 'mainland', label: 'Lagos Mainland', fee: 5000 },
  { id: 'island', label: 'Lagos Island / VI / Lekki', fee: 6000 },
  { id: 'other', label: 'Other (Contact us for quote)', fee: 0 },
];

export default function CartDrawer({ isOpen, onClose, cart, onUpdateQty, onPurchaseComplete }) {
  const [deliveryMethod, setDeliveryMethod] = useState('pickup');
  const [deliveryZone, setDeliveryZone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const selectedZone = DELIVERY_ZONES.find(z => z.id === deliveryZone);
  const deliveryFee = deliveryMethod === 'delivery' && selectedZone ? selectedZone.fee : 0;
  const total = subtotal + deliveryFee;

  const config = {
    reference: (new Date()).getTime().toString(),
    email: "customer@example.com",
    amount: total * 100,
    publicKey: 'pk_test_4d4b48afea6d4922f53d08f5560da352c8709a96',
  };

  const onSuccess = async (reference) => {
    alert("Payment Successful! Order Reference: " + reference.reference);
    await onPurchaseComplete(cart);
    onClose();
  };

  const onClosePayment = () => {
    alert("Payment sequence cancelled by customer.");
  };

  const initializePayment = usePaystackPayment(config);

  return (
    <>
      <div onClick={onClose} className={`fixed inset-0 bg-black/30 z-50 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} />
      
      <div className={`fixed top-0 right-0 bottom-0 w-full max-w-md bg-white shadow-xl z-50 transition-transform duration-300 transform flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-lg font-light tracking-wide uppercase">Shopping Cart ({cart.length})</h3>
          <button onClick={onClose} className="p-1 hover:text-red-700 transition"><X size={20} /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cart.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">Your cart is currently empty.</p>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="flex gap-4 border-b border-gray-50 pb-4">
                <img src={item.image} alt={item.name} className="w-16 h-20 object-cover bg-gray-50" />
                <div className="flex-1">
                  <h4 className="text-xs font-normal tracking-wide text-gray-800">{item.name}</h4>
                  <p className="text-xs text-gray-500 mt-0.5">₦{item.price.toFixed(2)}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <button onClick={() => onUpdateQty(item.id, -1)} className="p-1 border border-gray-200"><Minus size={10} /></button>
                    <span className="text-xs px-2">{item.quantity}</span>
                    <button onClick={() => onUpdateQty(item.id, 1)} className="p-1 border border-gray-200"><Plus size={10} /></button>
                  </div>
                </div>
              </div>
            ))
          )}

          {cart.length > 0 && (
            <div className="pt-2 space-y-3">
              <h4 className="text-[10px] uppercase tracking-widest text-gray-400 font-medium">Fulfillment</h4>
              <div className="flex gap-2">
                <button
                  onClick={() => { setDeliveryMethod('pickup'); setDeliveryZone(''); setDeliveryAddress(''); }}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 text-[10px] uppercase tracking-widest border transition-all duration-200 ${
                    deliveryMethod === 'pickup'
                      ? 'border-[#2C2A29] bg-[#2C2A29] text-white'
                      : 'border-gray-200 text-gray-500 hover:border-gray-400'
                  }`}
                >
                  <Package size={14} />
                  Pick-up
                </button>
                <button
                  onClick={() => setDeliveryMethod('delivery')}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 text-[10px] uppercase tracking-widest border transition-all duration-200 ${
                    deliveryMethod === 'delivery'
                      ? 'border-[#2C2A29] bg-[#2C2A29] text-white'
                      : 'border-gray-200 text-gray-500 hover:border-gray-400'
                  }`}
                >
                  <MapPin size={14} />
                  Delivery
                </button>
              </div>

              {deliveryMethod === 'pickup' && (
                <div className="bg-gray-50 p-3 text-[10px] text-gray-500 uppercase tracking-wider">
                  <p>Pick-up from: <span className="text-gray-800 font-medium">Mowe, Ogun State</span></p>
                  <p className="mt-1">Delivery fee: <span className="text-emerald-700 font-medium">Free</span></p>
                </div>
              )}

              {deliveryMethod === 'delivery' && (
                <div className="space-y-3 animate-fadeIn">
                  <input
                    type="text"
                    placeholder="Delivery address"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="w-full border border-gray-200 text-xs px-3 py-2.5 focus:outline-none focus:border-gray-400 transition"
                  />
                  <select
                    value={deliveryZone}
                    onChange={(e) => setDeliveryZone(e.target.value)}
                    className="w-full border border-gray-200 text-xs px-3 py-2.5 bg-white focus:outline-none focus:border-gray-400 transition uppercase tracking-wider"
                  >
                    <option value="">Select delivery zone</option>
                    {DELIVERY_ZONES.map(zone => (
                      <option key={zone.id} value={zone.id}>
                        {zone.label}{zone.fee > 0 ? ` — ₦${zone.fee.toLocaleString()}` : ''}
                      </option>
                    ))}
                  </select>
                  {selectedZone && selectedZone.id === 'other' && (
                    <p className="text-[10px] text-gray-400 uppercase tracking-wider">
                      Contact us on WhatsApp for a delivery quote.
                    </p>
                  )}
                  {deliveryZone && selectedZone && selectedZone.fee > 0 && (
                    <div className="bg-gray-50 p-3 text-[10px] text-gray-500 uppercase tracking-wider">
                      <p>Delivery fee: <span className="text-gray-800 font-medium">₦{selectedZone.fee.toLocaleString()}</span></p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-4 border-t border-gray-100 space-y-3">
            <div className="flex justify-between text-xs text-gray-500">
              <span>Subtotal</span>
              <span>₦{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs text-gray-500">
              <span>Delivery</span>
              <span className={deliveryFee === 0 ? 'text-emerald-700 font-medium' : ''}>
                {deliveryMethod === 'pickup' ? 'Free' : deliveryFee > 0 ? `₦${deliveryFee.toLocaleString()}` : '—'}
              </span>
            </div>
            <div className="border-t border-gray-100 pt-3 flex justify-between font-normal text-sm">
              <span>Total</span>
              <span className="font-semibold">₦{total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            <button 
              onClick={() => initializePayment(onSuccess, onClosePayment)}
              disabled={deliveryMethod === 'delivery' && !deliveryZone}
              className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-xs uppercase tracking-widest py-4 transition-all font-medium"
            >
              Pay with Paystack
            </button>
          </div>
        )}
      </div>
    </>
  );
}
