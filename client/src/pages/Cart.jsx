import { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';
import { ShoppingBag, CreditCard, Truck } from 'lucide-react';

export default function Cart() {
  const { items, subtotal, itemCount, removeFromCart, setQuantity, clearCart } = useCart();

  return (
    <section className="py-12">
      <div className="container-custom">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold tracking-tighter mb-1">Tu Carrito · Cart</h2>
            <p className="text-gray-500 text-sm uppercase tracking-wider">
              {itemCount} item{itemCount !== 1 ? 's' : ''} in your cart
            </p>
          </div>
          {itemCount > 0 && (
            <button
              onClick={clearCart}
              className="text-sm font-bold text-red-600 hover:text-red-800 transition-colors"
            >
              Clear cart
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="text-center py-20 border border-black/10 rounded-none">
            <ShoppingBag size={48} className="mx-auto mb-4 text-gray-300" />
            <h3 className="text-xl font-bold mb-2">Tu carrito está vacío · Your cart is empty</h3>
            <p className="text-gray-500 text-sm mb-6">Looks like you haven't added anything yet.</p>
            <Link to="/" className="btn-primary inline-block text-center">Start Shopping</Link>
          </div>
        ) : (
          <>
            <div className="grid lg:grid-cols-4 gap-8">
              <div className="lg:col-span-3 space-y-6">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-6 items-start border-b border-black/10 pb-6">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-24 h-24 object-cover border border-black/10 shrink-0"
                    />
                    <div className="flex-1">
                      <div className="flex justify-between items-baseline mb-2">
                        <h4 className="text-sm font-bold">{item.title}</h4>
                        <span className="text-sm font-bold">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                      <p className="text-xs text-gray-500 mb-3">{item.subtitle}</p>
                      <div className="flex items-center gap-4 max-w-xs">
                        <div className="flex items-center border border-black/30">
                          <button
                            onClick={() => setQuantity(item.id, Math.max(1, item.quantity - 1))}
                            className="w-8 h-8 flex items-center justify-center text-xs hover:bg-black hover:text-white transition-colors"
                          >
                            â€“
                          </button>
                          <span className="w-8 text-center text-xs font-medium border-x border-black/30">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => setQuantity(item.id, item.quantity + 1)}
                            className="w-8 h-8 flex items-center justify-center text-xs hover:bg-black hover:text-white transition-colors"
                          >
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="ml-2 text-xs text-red-600 hover:text-red-800 underline decoration-red-200 decoration-1 underline-offset-2"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-1 bg-black/5 p-6 rounded-none border border-black/10 sticky top-24">
                <h3 className="text-lg font-bold mb-6">Resumen · Order Summary</h3>
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal ({itemCount} items)</span>
                    <span className="font-bold">${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Shipping</span>
                    <span className="font-bold">Free</span>
                  </div>
                  <div className="flex justify-between text-sm border-t border-black/20 pt-2">
                    <span className="text-gray-600">Total</span>
                    <span className="font-bold text-lg">${subtotal.toFixed(2)}</span>
                  </div>
                </div>
                <button className="w-full py-4 btn-primary text-center">Finalizar Compra · Checkout</button>
                <p className="mt-4 text-xs text-gray-500 text-center">
                  <CreditCard size={14} className="mr-1" /> Secure payment
                </p>
                <p className="text-xs text-gray-500 text-center">
                  <Truck size={14} className="mr-1" /> Free shipping on all orders
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
