import React, { useEffect, useState } from 'react';
import { api } from '../utils/axios';
import { ShoppingBag, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || 'pk_test');

const CheckoutForm = ({ onSuccess }: { clientSecret: string, onSuccess: () => void }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setIsLoading(true);
    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: window.location.href },
      redirect: 'if_required'
    });

    if (error) {
      toast.error(error.message || 'Payment failed');
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      onSuccess();
    }
    setIsLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full mt-4 bg-white p-4 rounded shadow text-black">
      <PaymentElement />
      <button 
        disabled={isLoading || !stripe || !elements} 
        className="w-full mt-4 bg-black text-white py-3 rounded disabled:opacity-50"
      >
        {isLoading ? 'Processing...' : 'Pay Now'}
      </button>
    </form>
  );
};

export const ShopPage: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<any[]>([]);
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'shipping' | 'payment'>('cart');
  
  const [shipping, setShipping] = useState({ street: '', city: '', state: '', zipCode: '', country: '' });
  const [clientSecret, setClientSecret] = useState('');

  useEffect(() => {
    api.get('/products').then(res => setProducts(res.data.products)).catch(err => console.error(err));
  }, []);

  const addToCart = (product: any) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === product._id);
      if (existing) {
        if (existing.quantity >= product.stock) {
           toast.error('Not enough stock');
           return prev;
        }
        return prev.map(item => item.productId === product._id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { productId: product._id, name: product.name, price: product.price, quantity: 1, maxStock: product.stock }];
    });
    setCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.productId !== id));
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCheckout = async () => {
    try {
      const res = await api.post('/orders', {
        items: cart.map(i => ({ productId: i.productId, name: i.name, price: i.price, quantity: i.quantity })),
        paymentMethod: 'online',
        shippingAddress: shipping
      });
      setClientSecret(res.data.clientSecret);
      setCheckoutStep('payment');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Checkout failed');
    }
  };

  const handleSuccess = () => {
    toast.success('Order placed successfully!');
    setCart([]);
    setCartOpen(false);
    setCheckoutStep('cart');
    setClientSecret('');
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 bg-background-light dark:bg-background-dark">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-serif">Shop Products</h1>
          <button onClick={() => setCartOpen(true)} className="relative p-2 text-primary dark:text-secondary">
            <ShoppingBag size={28} />
            {cart.length > 0 && (
              <span className="absolute top-0 right-0 w-5 h-5 bg-accent text-black text-xs font-bold rounded-full flex items-center justify-center">
                {cart.reduce((sum, i) => sum + i.quantity, 0)}
              </span>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map(p => (
            <div key={p._id} className="bg-white dark:bg-gray-900 rounded-lg shadow overflow-hidden group">
              <div className="relative h-64 overflow-hidden">
                <img src={p.imageUrl || 'https://via.placeholder.com/400'} alt={p.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                {p.stock <= 5 && p.stock > 0 && (
                  <div className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded">Low Stock</div>
                )}
                {p.stock === 0 && (
                  <div className="absolute top-2 right-2 bg-gray-800 text-white text-xs px-2 py-1 rounded">Out of Stock</div>
                )}
              </div>
              <div className="p-4">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">{p.category}</p>
                <h3 className="font-bold text-lg mb-2">{p.name}</h3>
                <div className="flex justify-between items-center">
                  <span className="font-serif text-xl">${p.price}</span>
                  <button 
                    disabled={p.stock === 0}
                    onClick={() => addToCart(p)}
                    className="px-4 py-2 bg-black dark:bg-white text-white dark:text-black text-sm font-bold rounded disabled:opacity-50"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cart Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/50" onClick={() => setCartOpen(false)}></div>
          <div className="relative w-full max-w-md bg-white dark:bg-gray-950 h-full shadow-2xl flex flex-col">
            <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-gray-800">
              <h2 className="text-2xl font-serif">Your Cart</h2>
              <button onClick={() => setCartOpen(false)}><X size={24} /></button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6">
              {checkoutStep === 'cart' && (
                <>
                  {cart.length === 0 ? (
                    <p className="text-gray-500 text-center mt-10">Your cart is empty.</p>
                  ) : (
                    <div className="space-y-4">
                      {cart.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center">
                          <div>
                            <p className="font-bold">{item.name}</p>
                            <p className="text-sm text-gray-500">${item.price} x {item.quantity}</p>
                          </div>
                          <button onClick={() => removeFromCart(item.productId)} className="text-red-500 text-sm">Remove</button>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {checkoutStep === 'shipping' && (
                <div className="space-y-4">
                  <h3 className="font-bold border-b pb-2">Shipping Details</h3>
                  <input type="text" placeholder="Street Address" value={shipping.street} onChange={e => setShipping({...shipping, street: e.target.value})} className="w-full p-2 border rounded text-black" />
                  <div className="grid grid-cols-2 gap-4">
                    <input type="text" placeholder="City" value={shipping.city} onChange={e => setShipping({...shipping, city: e.target.value})} className="w-full p-2 border rounded text-black" />
                    <input type="text" placeholder="State" value={shipping.state} onChange={e => setShipping({...shipping, state: e.target.value})} className="w-full p-2 border rounded text-black" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input type="text" placeholder="Zip Code" value={shipping.zipCode} onChange={e => setShipping({...shipping, zipCode: e.target.value})} className="w-full p-2 border rounded text-black" />
                    <input type="text" placeholder="Country" value={shipping.country} onChange={e => setShipping({...shipping, country: e.target.value})} className="w-full p-2 border rounded text-black" />
                  </div>
                </div>
              )}

              {checkoutStep === 'payment' && clientSecret && (
                <Elements stripe={stripePromise} options={{ clientSecret }}>
                  <CheckoutForm clientSecret={clientSecret} onSuccess={handleSuccess} />
                </Elements>
              )}
            </div>

            <div className="p-6 border-t border-gray-100 dark:border-gray-800">
              <div className="flex justify-between mb-4">
                <span className="font-bold text-lg">Total:</span>
                <span className="font-bold text-lg text-accent">${total.toFixed(2)}</span>
              </div>
              
              {checkoutStep === 'cart' && cart.length > 0 && (
                <button onClick={() => setCheckoutStep('shipping')} className="w-full py-4 bg-accent text-black font-bold uppercase rounded-sm">
                  Proceed to Checkout
                </button>
              )}
              {checkoutStep === 'shipping' && (
                <button onClick={handleCheckout} className="w-full py-4 bg-accent text-black font-bold uppercase rounded-sm">
                  Continue to Payment
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
