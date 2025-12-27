import React, { useState, createContext, useContext, useRef, useEffect, useMemo } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ShoppingBag, Heart, Search, Menu, X, Star, Instagram, Mail, ArrowRight, Globe, MessageCircle, CheckCircle2, SlidersHorizontal, Quote, Sparkles, Feather, MapPin, Trash2, Plus, Minus, CreditCard, Package, Check, CloudSync } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { Category, Product, CartItem } from './types';
import { MOCK_PRODUCTS } from './constants';

// --- CONFIGURATION ---
// Updated to your latest Deployment ID: AKfycbywNx5nfbV7JyPaFFBCYkVgIm0yHDNqmNGvE4eUbET3g8uvGbpOgsa52_w6jxUePBmR
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbywNx5nfbV7JyPaFFBCYkVgIm0yHDNqmNGvE4eUbET3g8uvGbpOgsa52_w6jxUePBmR/exec'; 

/**
 * Sends order data to Google Apps Script.
 * This automatically updates the owner's Excel sheet and sends them an email notification.
 */
const syncToGoogleSheetsAndNotifyOwner = async (orderData: any) => {
  try {
    // Sending as a text/plain blob to avoid CORS preflight issues with Google Apps Script
    const blob = new Blob([JSON.stringify(orderData)], { type: 'text/plain' });
    
    await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors', 
      body: blob
    });
    console.log('✅ Studio sync request sent. Check your Google Sheet "System Logs" tab for status.');
  } catch (error) {
    console.error('❌ Sync Error:', error);
  }
};

// --- Contexts ---
interface StoreContextType {
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  updateQuantity: (index: number, delta: number) => void;
  removeFromCart: (index: number) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWishlist: (id: string) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within a StoreProvider');
  return context;
};

// --- Components ---

const ScrollProgress = () => {
  useEffect(() => {
    const handleScroll = () => {
      const bar = document.getElementById('scroll-progress');
      if (bar) {
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        bar.style.width = scrolled + '%';
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  return <div id="scroll-progress" className="fixed top-0 left-0 h-1 bg-[#EAB308] z-[100] transition-all duration-150"></div>;
};

const WhatsAppLogo = ({ size = 32 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path fillRule="evenodd" clipRule="evenodd" d="M12.0314 2C6.44606 2 1.96875 6.47731 1.96875 12.0627C1.96875 13.9802 2.50206 15.8322 3.49325 17.3881L2 22L6.77494 20.7468C8.25413 21.5546 9.93338 22.0253 11.7113 22.0253C17.2966 22.0253 21.7739 17.548 21.7739 11.9627C21.7739 6.47731 17.2966 2 12.0314 2ZM11.7113 20.4253C10.1911 20.4253 8.7615 20.0216 7.50225 19.3146L7.143 19.1128L4.36875 20.0385L5.109 17.3117L4.8885 16.9609C4.08863 15.6882 3.56875 13.9142 3.56875 12.0627C3.56875 7.42063 7.28925 3.7 11.9314 3.7C16.5735 3.7 20.294 7.42063 20.294 12.0627C20.294 16.7047 16.5735 20.4253 11.9314 20.4253H11.7113ZM15.8239 14.1554C15.6139 14.0554 14.5839 13.5454 14.3939 13.4754C14.2039 13.4054 14.0639 13.3754 13.9239 13.5854C13.7839 13.7954 13.3839 14.2654 13.2639 14.4054C13.1439 14.5454 13.0239 14.5654 12.8139 14.4554C12.6039 14.3454 11.9239 14.1254 11.1239 13.4054C10.4939 12.8454 10.0739 12.1554 9.95388 11.9454C9.83388 11.7354 9.94388 11.6154 10.0539 11.5154C10.1539 11.4154 10.2739 11.2654 10.3839 11.1454C10.4939 11.0254 10.5239 10.9454 10.5939 10.8054C10.6639 10.6654 10.6239 10.5454 10.5739 10.4454C10.5239 10.3454 10.1239 13.313 9.87388 8.71536C9.62388 8.11536 9.44388 8.21536 9.31388 8.20536C9.18388 8.19536 9.04388 8.19536 8.90388 8.19536C8.76388 8.19536 8.53388 8.24536 8.34388 8.45536C8.15388 8.66536 7.61388 9.17536 7.61388 10.2054C7.61388 11.2354 8.36388 12.2354 8.46388 12.3754C8.56388 12.5154 9.93388 14.6354 12.0339 15.5454C12.5339 15.7654 12.9239 15.8954 13.2239 15.9954C13.7239 16.1554 14.1839 16.1354 14.5439 16.0854C14.9439 16.0254 15.7839 15.5754 15.9539 15.0854C16.1239 14.5954 16.1239 14.1754 16.0739 14.0854C16.0239 14.0054 15.8839 13.9554 15.6739 13.8554" fill="white"/>
  </svg>
);

const CrossedMarquee = () => (
  <section className="relative py-56 bg-black overflow-hidden min-h-[500px] flex items-center justify-center">
    <div className="absolute w-[180%] h-24 bg-[#EAB308] flex items-center shadow-[0_20px_50px_rgba(0,0,0,0.4)] z-20 overflow-hidden transform rotate-[7deg]">
      <div className="flex animate-marquee whitespace-nowrap items-center">
        {[...Array(10)].map((_, i) => (
          <div key={i} className="flex items-center gap-16 text-[28px] font-black tracking-[0.1em] text-black uppercase px-12">
            <span>BOUTIQUE LUXURY</span>
            <Star size={24} fill="black" />
            <span>HAND-FINISHED IN SURAT</span>
            <Star size={24} fill="black" />
            <span>CRAFTED WITH PASSION</span>
            <Star size={24} fill="black" />
          </div>
        ))}
      </div>
    </div>

    <div className="absolute w-[180%] h-24 bg-[#111111] flex items-center shadow-[0_20px_60px_rgba(0,0,0,0.6)] z-10 overflow-hidden transform rotate-[-5deg]">
      <div className="flex animate-marquee-reverse whitespace-nowrap items-center">
        {[...Array(10)].map((_, i) => (
          <div key={i} className="flex items-center gap-16 text-[28px] font-black tracking-[0.1em] text-[#EAB308] uppercase px-12">
            <span>EST. 2022</span>
            <Star size={24} fill="#EAB308" />
            <span>WORLDWIDE SHIPPING</span>
            <Star size={24} fill="#EAB308" />
            <span>DESIGNED BY ADARSH SHARMA</span>
            <Star size={24} fill="#EAB308" />
          </div>
        ))}
      </div>
    </div>

    <style>{`
      @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
      @keyframes marquee-reverse { 0% { transform: translateX(-50%); } 100% { transform: translateX(0); } }
      .animate-marquee { animation: marquee 35s linear infinite; }
      .animate-marquee-reverse { animation: marquee-reverse 45s linear infinite; }
    `}</style>
  </section>
);

const Navbar = () => {
  const { cart, wishlist } = useStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const totalWishlist = wishlist.length;
  const location = useLocation();
  const navigate = useNavigate();

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/shop?q=${encodeURIComponent(searchTerm.trim())}`);
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <header className="w-full bg-white relative z-50">
      <div className="py-8 px-10 border-b border-[#F0F0EE]">
        <div className="max-w-[1700px] mx-auto flex items-center justify-between gap-12 text-center md:text-left">
          <Link to="/" className="flex flex-col items-center shrink-0 group">
            <div className="w-16 h-16 rounded-full border-2 border-black flex items-center justify-center text-black font-serif text-2xl font-bold group-hover:bg-[#EAB308] group-hover:border-[#EAB308] transition-all duration-700">
               P&D
            </div>
            <span className="text-[10px] font-black tracking-[0.5em] text-black uppercase mt-3">PRINT & DESIGN</span>
          </Link>

          <form onSubmit={handleSearch} className="flex-1 max-w-lg hidden md:flex items-stretch h-11 bg-[#F8F8F6] border border-[#EBEBE8] overflow-hidden group focus-within:ring-2 focus-within:ring-[#EAB308]/20 transition-all rounded-full px-1">
            <div className="flex items-center pl-5 pr-2 text-gray-400">
              <Search size={16} />
            </div>
            <input 
              type="text" 
              placeholder="Search boutique prints..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-2 bg-transparent focus:outline-none text-[13px] text-black"
            />
            <button type="submit" className="bg-black text-white px-8 rounded-full my-1 text-[10px] font-bold uppercase tracking-widest hover:bg-[#EAB308] hover:text-black transition-all">
              SEARCH
            </button>
          </form>

          <div className="flex items-center gap-10 text-black">
            <Link to="/wishlist" className="hover:text-[#EAB308] transition-all hover:scale-110 relative group">
               <Heart size={22} strokeWidth={1.5} className="group-hover:fill-[#EAB308]/10 transition-colors" />
               {totalWishlist > 0 && <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-[#EAB308] text-black text-[9px] flex items-center justify-center rounded-full font-bold animate-pulse">{totalWishlist}</span>}
            </Link>
            <Link to="/cart" className="flex items-center gap-3 hover:text-[#EAB308] transition-colors group">
              <div className="relative">
                <ShoppingBag size={22} strokeWidth={1.5} className="group-hover:translate-y-[-2px] transition-transform" />
                {totalItems > 0 && <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-[#EAB308] text-black text-[9px] flex items-center justify-center rounded-full font-bold">{totalItems}</span>}
              </div>
              <span className="text-[11px] font-black tracking-widest uppercase hidden lg:block">Bag</span>
            </Link>
          </div>
        </div>
      </div>

      <nav className="bg-white/95 backdrop-blur-md border-b border-[#F0F0EE] py-5 px-6 sticky top-0 z-40">
        <div className="max-w-[1700px] mx-auto flex justify-center items-center gap-12 text-[10px] font-black uppercase tracking-[0.4em] text-[#4A4A48]">
          <Link to="/" className={`nav-link-hover ${location.pathname === '/' ? 'text-[#EAB308]' : ''}`}>Home</Link>
          <Link to="/shop" className={`nav-link-hover ${location.pathname === '/shop' ? 'text-[#EAB308]' : ''}`}>Collections</Link>
          <Link to="/about" className={`nav-link-hover ${location.pathname === '/about' ? 'text-[#EAB308]' : ''}`}>Our Story</Link>
          <Link to="/contact" className={`nav-link-hover ${location.pathname === '/contact' ? 'text-[#EAB308]' : ''}`}>Contact</Link>
        </div>
      </nav>

      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-[60] bg-white flex flex-col p-10 animate-fade-in">
           <button onClick={() => setIsMobileMenuOpen(false)} className="self-end mb-10 text-gray-400 hover:text-black transition-colors"><X size={32} /></button>
           <form onSubmit={handleSearch} className="mb-10 relative">
              <input 
                type="text" 
                placeholder="Search..." 
                className="w-full py-4 px-6 rounded-full bg-gray-100 focus:outline-none focus:ring-2 focus:ring-[#EAB308]/20"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button type="submit" className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"><Search size={20} /></button>
           </form>
           <div className="flex flex-col gap-8 text-3xl font-serif text-black text-center md:text-left">
             <Link onClick={() => setIsMobileMenuOpen(false)} to="/">Home</Link>
             <Link onClick={() => setIsMobileMenuOpen(false)} to="/shop">Collections</Link>
             <Link onClick={() => setIsMobileMenuOpen(false)} to="/about">Our Story</Link>
             <Link onClick={() => setIsMobileMenuOpen(false)} to="/contact">Contact</Link>
           </div>
        </div>
      )}

      <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="md:hidden absolute top-[100px] right-6 p-2 text-black transition-transform hover:scale-110"><Menu size={24} /></button>
    </header>
  );
};

const CartPage = () => {
  const { cart, updateQuantity, removeFromCart } = useStore();
  const navigate = useNavigate();
  const subtotal = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-8 bg-[#FCFCFB]">
        <div className="w-24 h-24 rounded-full bg-gray-50 flex items-center justify-center text-gray-200 border border-gray-100">
          <ShoppingBag size={40} />
        </div>
        <h2 className="text-4xl font-serif text-black">Your bag is empty</h2>
        <p className="text-gray-400 font-light italic">Start curating your boutique collection.</p>
        <Link to="/shop" className="bg-black text-white px-12 py-5 rounded-full text-[10px] font-black uppercase tracking-[0.4em] hover:bg-[#EAB308] hover:text-black transition-all">Explore Shop</Link>
      </div>
    );
  }

  return (
    <div className="bg-[#FCFCFB] min-h-screen pt-20 pb-40">
      <div className="max-w-[1200px] mx-auto px-10">
        <h1 className="text-6xl font-serif text-black mb-20 tracking-tighter text-center md:text-left">Your Bag</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-24">
          <div className="lg:col-span-8 space-y-12">
            {cart.map((item, idx) => (
              <div key={idx} className="flex gap-8 items-center border-b border-[#F0F0EE] pb-12 last:border-0 group animate-fade-in">
                <div className="w-32 h-40 bg-[#F7F7F5] rounded-3xl overflow-hidden shrink-0 boutique-3d-card shadow-sm">
                  <img src={item.product.images[0]} className="w-full h-full object-cover" alt={item.product.name} />
                </div>
                <div className="flex-1 space-y-4 text-center md:text-left">
                  <div className="flex justify-between items-center md:items-start">
                    <h3 className="text-[14px] font-black text-black tracking-widest uppercase">{item.product.name}</h3>
                    <button onClick={() => removeFromCart(idx)} className="text-gray-300 hover:text-red-500 transition-colors"><Trash2 size={18} /></button>
                  </div>
                  <p className="text-sm text-gray-400 italic font-light">{item.product.category}</p>
                  <div className="flex flex-col md:flex-row items-center justify-between mt-6 gap-4">
                    <div className="flex items-center border border-[#F0F0EE] rounded-full px-4 py-2 gap-6 bg-white shadow-sm">
                      <button onClick={() => updateQuantity(idx, -1)} className="text-gray-400 hover:text-[#EAB308] transition-colors"><Minus size={14} /></button>
                      <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                      <button onClick={() => updateQuantity(idx, 1)} className="text-gray-400 hover:text-[#EAB308] transition-colors"><Plus size={14} /></button>
                    </div>
                    <span className="text-[16px] font-serif italic text-gray-500">₹{(item.product.price * item.quantity).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="lg:col-span-4">
            <div className="bg-white p-12 rounded-[3rem] border border-[#F0F0EE] shadow-sm sticky top-32 space-y-10">
              <h4 className="text-[12px] font-black tracking-widest uppercase text-gray-300">Order Summary</h4>
              <div className="space-y-6">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Subtotal</span>
                  <span className="font-bold">₹{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Boutique Shipping</span>
                  <span className="text-[#EAB308] font-bold uppercase tracking-widest">Complimentary</span>
                </div>
                <div className="pt-6 border-t border-[#F0F0EE] flex justify-between items-baseline">
                  <span className="text-lg font-serif">Total</span>
                  <span className="text-2xl font-bold">₹{subtotal.toLocaleString()}</span>
                </div>
              </div>
              <button 
                onClick={() => navigate('/checkout')}
                className="w-full bg-black text-white py-6 rounded-full text-[11px] font-black uppercase tracking-[0.4em] hover:bg-[#EAB308] hover:text-black transition-all shadow-xl"
              >
                PROCEED TO CHECKOUT
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const CheckoutPage = () => {
  const { cart, clearCart } = useStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    pincode: '',
    notes: ''
  });

  const subtotal = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    
    const orderLog = {
      orderId: 'PD-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
      timestamp: new Date().toLocaleString(),
      customer: formData,
      items: cart.map(i => ({ name: i.product.name, qty: i.quantity, price: i.product.price })),
      total: subtotal
    };
    
    // Background sync to owner's endpoint (Auto-logs to Excel and Sends Email)
    await syncToGoogleSheetsAndNotifyOwner(orderLog); 

    setTimeout(() => {
      setIsProcessing(false);
      clearCart();
      setStep(3);
    }, 2500);
  };

  if (step === 3) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-10 text-center animate-fade-in">
        <div className="w-32 h-32 rounded-full bg-[#EAB308] flex items-center justify-center text-black mb-12 shadow-[0_20px_60px_rgba(234,179,8,0.4)] animate-float">
          <Check size={64} strokeWidth={3} />
        </div>
        <h1 className="text-6xl md:text-8xl font-serif text-black mb-8 tracking-tighter text-center">Studio Logged.</h1>
        <p className="text-xl text-gray-400 italic font-light max-w-lg leading-relaxed mb-12 text-center">
          Your order has been logged in our studio and the director has been notified. Adarsh Sharma will reach out via WhatsApp shortly to begin your curation.
        </p>
        <div className="flex flex-col md:flex-row gap-6">
           <Link to="/" className="bg-black text-white px-16 py-6 rounded-full text-[10px] font-black uppercase tracking-[0.4em] hover:bg-[#EAB308] hover:text-black transition-all shadow-xl">BACK TO HOME</Link>
           <Link to="/shop" className="border-2 border-black text-black px-16 py-6 rounded-full text-[10px] font-black uppercase tracking-[0.4em] hover:bg-black hover:text-white transition-all">SHOP COLLECTIONS</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FCFCFB] min-h-screen pt-20 pb-40">
      <div className="max-w-[1000px] mx-auto px-10">
        <div className="flex justify-between items-center mb-20 border-b border-[#F0F0EE] pb-12">
          <h1 className="text-5xl font-serif tracking-tighter text-black">Checkout</h1>
          <div className="flex gap-4">
             <div className={`w-3 h-3 rounded-full transition-colors ${step === 1 ? 'bg-[#EAB308]' : 'bg-gray-200'}`}></div>
             <div className={`w-3 h-3 rounded-full transition-colors ${step === 2 ? 'bg-[#EAB308]' : 'bg-gray-200'}`}></div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-24">
          <div className="lg:col-span-7">
            {step === 1 ? (
              <form onSubmit={(e) => { e.preventDefault(); setStep(2); }} className="space-y-12 animate-fade-in">
                <div className="space-y-8">
                  <h3 className="text-[12px] font-black tracking-widest uppercase text-gray-300">Concierge Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Full Name</label>
                       <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} type="text" className="w-full bg-white border border-[#F0F0EE] px-6 py-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#EAB308]/20 transition-all" />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Phone Number</label>
                       <input required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} type="tel" className="w-full bg-white border border-[#F0F0EE] px-6 py-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#EAB308]/20 transition-all" />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                       <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Email Address</label>
                       <input required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} type="email" className="w-full bg-white border border-[#F0F0EE] px-6 py-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#EAB308]/20 transition-all" />
                    </div>
                  </div>
                </div>

                <div className="space-y-8">
                  <h3 className="text-[12px] font-black tracking-widest uppercase text-gray-300">Shipping Destination</h3>
                  <div className="grid grid-cols-1 gap-8">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Street Address</label>
                       <textarea required value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} rows={3} className="w-full bg-white border border-[#F0F0EE] px-6 py-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#EAB308]/20 transition-all resize-none" />
                    </div>
                    <div className="grid grid-cols-2 gap-8">
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">City</label>
                         <input required value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} type="text" className="w-full bg-white border border-[#F0F0EE] px-6 py-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#EAB308]/20 transition-all" />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Pincode</label>
                         <input required value={formData.pincode} onChange={e => setFormData({...formData, pincode: e.target.value})} type="text" className="w-full bg-white border border-[#F0F0EE] px-6 py-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#EAB308]/20 transition-all" />
                      </div>
                    </div>
                  </div>
                </div>

                <button type="submit" className="w-full bg-black text-white py-6 rounded-full text-[11px] font-black uppercase tracking-[0.5em] hover:bg-[#EAB308] hover:text-black transition-all shadow-xl">REVIEW ORDER</button>
              </form>
            ) : (
              <div className="space-y-12 animate-fade-in">
                <div className="bg-white p-12 rounded-[3rem] border border-[#F0F0EE] space-y-8">
                   <div className="flex justify-between items-center">
                      <h3 className="text-[12px] font-black tracking-widest uppercase text-gray-300">Final Verification</h3>
                      <button onClick={() => setStep(1)} className="text-[10px] font-black text-[#EAB308] underline tracking-widest">EDIT DETAILS</button>
                   </div>
                   <div className="grid grid-cols-2 gap-12 text-sm">
                      <div className="space-y-2">
                         <p className="text-gray-400 text-[10px] font-black tracking-widest uppercase">Concierge Info</p>
                         <p className="font-bold text-black">{formData.name}</p>
                         <p className="text-gray-500">{formData.phone}</p>
                      </div>
                      <div className="space-y-2">
                         <p className="text-gray-400 text-[10px] font-black tracking-widest uppercase">Shipping To</p>
                         <p className="font-bold text-black">{formData.city}, {formData.pincode}</p>
                         <p className="text-gray-500 line-clamp-2">{formData.address}</p>
                      </div>
                   </div>
                </div>
                <div className="space-y-6">
                   <div className="flex items-center gap-4 text-gray-400">
                      <div className="w-10 h-10 rounded-full border border-gray-100 flex items-center justify-center text-[#EAB308]"><CloudSync size={18} /></div>
                      <p className="text-sm italic text-left">Your order will be synced to the master sheet and the studio director will be notified immediately.</p>
                   </div>
                   <button 
                     onClick={handleSubmit}
                     disabled={isProcessing}
                     className="w-full bg-black text-white py-6 rounded-full text-[11px] font-black uppercase tracking-[0.5em] hover:bg-[#EAB308] hover:text-black transition-all shadow-xl disabled:opacity-50 flex items-center justify-center gap-4"
                   >
                     {isProcessing ? (
                       <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                     ) : 'PLACE BOUTIQUE ORDER'}
                   </button>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
             <div className="bg-black text-white p-12 rounded-[4rem] sticky top-32 space-y-12 shadow-2xl overflow-hidden relative border border-white/10">
                <div className="absolute top-0 right-0 w-40 h-40 bg-[#EAB308]/10 rounded-full blur-3xl"></div>
                <h4 className="text-[11px] font-black tracking-[0.5em] uppercase text-gray-500">Order Manifest</h4>
                <div className="space-y-8">
                   {cart.map((item, i) => (
                     <div key={i} className="flex justify-between items-center text-sm">
                        <div className="flex gap-4 items-center">
                           <span className="text-[#EAB308] font-black">x{item.quantity}</span>
                           <span className="font-light tracking-wide">{item.product.name}</span>
                        </div>
                        <span className="text-gray-500">₹{(item.product.price * item.quantity).toLocaleString()}</span>
                     </div>
                   ))}
                </div>
                <div className="pt-12 border-t border-white/10 space-y-8">
                   <div className="flex justify-between items-baseline">
                      <span className="text-3xl font-serif italic text-[#EAB308]">Total</span>
                      <span className="text-4xl font-black">₹{subtotal.toLocaleString()}</span>
                   </div>
                   <div className="flex gap-4 items-center">
                      <CheckCircle2 size={16} className="text-[#EAB308]" />
                      <span className="text-[10px] font-black tracking-widest text-gray-500 uppercase">Complimentary Bespoke Packaging</span>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const WishlistPage = () => {
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const products = useMemo(() => MOCK_PRODUCTS.filter(p => wishlist.includes(p.id)), [wishlist]);

  return (
    <div className="bg-[#FCFCFB] min-h-screen pt-20 pb-40">
      <div className="max-w-[1700px] mx-auto px-10">
        <div className="flex flex-col items-center text-center mb-24 space-y-6">
           <div className="flex items-center justify-center gap-4 mb-4">
              <div className="w-12 h-px bg-[#EAB308]"></div>
              <Heart size={20} className="text-[#EAB308]" fill="#EAB308" />
              <div className="w-12 h-px bg-[#EAB308]"></div>
           </div>
           <h1 className="text-7xl font-serif text-black tracking-tighter">My Selection</h1>
           <p className="text-[11px] font-black uppercase tracking-[0.4em] text-gray-400">Personal artifacts saved for your collection</p>
        </div>

        {products.length === 0 ? (
          <div className="flex flex-col items-center py-40 space-y-10">
             <div className="w-24 h-24 rounded-full bg-gray-50 flex items-center justify-center text-gray-200 border border-gray-100">
                <Heart size={40} />
             </div>
             <p className="text-2xl font-serif italic text-gray-400">Your selection is currently empty.</p>
             <Link to="/shop" className="bg-black text-white px-12 py-5 rounded-full text-[10px] font-black uppercase tracking-[0.4em] hover:bg-[#EAB308] hover:text-black transition-all shadow-xl">
                Browse Collections
             </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-12 gap-y-24">
            {products.map((p) => (
              <div key={p.id} className="group flex flex-col animate-fade-in">
                <div className="aspect-[4/5] overflow-hidden mb-8 relative boutique-3d-card rounded-[2.5rem] bg-[#F7F7F5] shadow-sm">
                  <img src={p.images[0]} className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-110" alt={p.name} />
                  <button 
                    onClick={() => toggleWishlist(p.id)}
                    className="absolute top-6 right-6 w-12 h-12 bg-white/95 backdrop-blur-md rounded-full flex items-center justify-center text-red-500 shadow-xl hover:scale-110 transition-transform"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                <div className="space-y-3 text-center">
                  <h3 className="text-[12px] font-black text-black tracking-widest uppercase truncate px-4">{p.name}</h3>
                  <p className="text-[18px] font-serif italic text-gray-400">₹{p.price.toLocaleString()}</p>
                </div>
                <button 
                  onClick={() => addToCart({ product: p, quantity: 1 })}
                  disabled={!p.inStock}
                  className={`mt-10 px-10 py-5 text-[10px] font-black uppercase tracking-[0.3em] rounded-full transition-all shadow-lg ${p.inStock ? 'bg-black text-white hover:bg-[#EAB308] hover:text-black' : 'bg-gray-100 text-gray-300'}`}
                >
                  {p.inStock ? 'ADD TO BAG' : 'NOT AVAILABLE'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const OurStoryPage = () => (
  <div className="bg-white">
    <section className="relative h-screen overflow-hidden flex items-center justify-center">
      <img 
        src="https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&q=80&w=2000" 
        className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-multiply grayscale" 
        alt="Inspiration" 
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-white"></div>
      
      <div className="relative z-10 text-center max-w-5xl px-10">
        <div className="flex items-center justify-center gap-6 mb-16 animate-pulse">
          <div className="w-16 h-px bg-[#EAB308]"></div>
          <span className="text-[14px] font-black uppercase tracking-[1em] text-[#EAB308]">THE ORIGIN</span>
          <div className="w-16 h-px bg-[#EAB308]"></div>
        </div>
        <h1 className="text-7xl md:text-[12rem] font-serif text-black tracking-tighter leading-[0.75] mb-12">Beyond <br/> the Ink</h1>
        <p className="text-2xl md:text-3xl font-light italic text-gray-400 max-w-3xl mx-auto leading-relaxed text-center">
          "A journey of a thousand impressions, starting from a single creative spark in Jamshedpur."
        </p>
      </div>
    </section>

    <section className="py-56 bg-black text-white relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-[#EAB308]/5 rounded-full blur-[150px] pointer-events-none"></div>
      
      <div className="max-w-[1700px] mx-auto px-10 grid grid-cols-1 lg:grid-cols-12 gap-32 items-center">
        <div className="lg:col-span-5 relative">
          <div className="aspect-[3/4] rounded-[4rem] overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.8)] border border-white/5 relative group">
            <img 
              src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=1200" 
              className="w-full h-full object-cover grayscale brightness-90 transition-all duration-[4s] group-hover:scale-105" 
              alt="Adarsh Sharma" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60"></div>
          </div>
          <div className="absolute -bottom-16 -right-16 bg-[#EAB308] p-16 rounded-[3rem] border-8 border-black shadow-2xl animate-float">
             <div className="space-y-2">
                <span className="text-[10px] font-black tracking-[0.4em] uppercase text-black/70">Founder & Director</span>
                <h4 className="text-3xl font-serif text-black">Adarsh Sharma</h4>
             </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-20">
          <div className="space-y-8">
             <div className="flex items-center gap-4">
               <Sparkles size={24} className="text-[#EAB308]" fill="#EAB308" />
               <h4 className="text-[13px] font-black uppercase tracking-[0.8em] text-[#EAB308]">MY INSPIRATION</h4>
             </div>
             <h2 className="text-6xl md:text-9xl font-bold tracking-tighter leading-[0.85]">Crafting My <br/> True Calling</h2>
          </div>
          
          <div className="space-y-12 text-2xl font-light text-gray-400 leading-relaxed italic max-w-4xl">
            <p className="relative">
              <span className="absolute -left-12 -top-4 text-8xl text-[#EAB308] opacity-20 font-serif">"</span>
              I remember the first time I held a piece of hand-pressed paper in Jamshedpur. It wasn't just paper; it was a story waiting to be told. That tactile vibration stayed with me when I moved to Surat.
            </p>
            <p>
              'Print & Design' was born out of this frustration and love. Every wax seal we melt, every gold leaf we apply, is a rebellion against the temporary. We aren't just printing; we are building heritage.
            </p>
          </div>

          <div className="pt-16 grid grid-cols-2 md:grid-cols-3 gap-16 border-t border-white/10">
             <div className="flex flex-col gap-3">
                <MapPin size={24} className="text-[#EAB308]" />
                <span className="text-sm font-black text-gray-300 uppercase tracking-widest text-center">Jamshedpur to Surat</span>
             </div>
             <div className="flex flex-col gap-3">
                <Feather size={24} className="text-[#EAB308]" />
                <span className="text-sm font-black text-gray-300 uppercase tracking-widest text-center">Hand-finished Soul</span>
             </div>
             <div className="flex flex-col gap-3">
                <Globe size={24} className="text-[#EAB308]" />
                <span className="text-sm font-black text-gray-300 uppercase tracking-widest text-center">Global Craft</span>
             </div>
          </div>
        </div>
      </div>
    </section>

    <section className="py-56 bg-white relative">
      <div className="max-w-[1700px] mx-auto px-10">
        <div className="flex flex-col items-center text-center mb-32 space-y-8">
           <h4 className="text-[12px] font-black uppercase tracking-[1em] text-gray-300">CORE BELIEFS</h4>
           <h2 className="text-5xl md:text-8xl font-serif text-black tracking-tighter">Why We Create</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-32">
          {[
            { 
              title: "Tactile Memory", 
              desc: "The scent of high-grade ink and the weight of 400gsm cotton paper create memories that digital screens simply cannot replicate.",
              icon: <Sparkles size={32} />
            },
            { 
              title: "Artisanal Precision", 
              desc: "My journey across India taught me that luxury is heritage. We blend Jamshedpur's raw honesty with Surat's precision.",
              icon: <Globe size={32} />
            },
            { 
              title: "Human Connection", 
              desc: "At the end of the day, it's about the joy in a client's eyes when they see their legacy for the first time.",
              icon: <Heart size={32} />
            }
          ].map((item, idx) => (
            <div key={idx} className="space-y-12 p-16 bg-[#F9F9F8] rounded-[4rem] group hover:bg-black transition-all duration-1000 transform hover:-translate-y-4">
               <div className="w-20 h-20 rounded-3xl bg-[#EAB308] flex items-center justify-center text-black group-hover:scale-110 transition-transform">
                  {item.icon}
               </div>
               <div className="space-y-6">
                 <h3 className="text-4xl font-serif text-black group-hover:text-white transition-colors">{item.title}</h3>
                 <p className="text-xl text-gray-500 font-light leading-relaxed group-hover:text-gray-400 transition-colors">
                   {item.desc}
                 </p>
               </div>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section className="h-screen relative overflow-hidden flex items-center justify-center">
       <img 
         src="https://images.unsplash.com/photo-1510076857177-7470076d4098?auto=format&fit=crop&q=80&w=2000" 
         className="w-full h-full object-cover fixed top-0 left-0 -z-10 brightness-[0.2]" 
         alt="Final Story" 
       />
       <div className="max-w-5xl text-center px-10 space-y-16">
          <Quote size={80} className="mx-auto text-[#EAB308] opacity-60" />
          <h2 className="text-5xl md:text-8xl font-serif text-white italic tracking-tighter leading-tight text-center">
            "Your story deserves to be felt, not just seen. Let's make something that lasts forever."
          </h2>
          <div className="flex flex-col items-center space-y-4">
             <div className="w-12 h-12 rounded-full border border-[#EAB308] p-1">
                <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100" className="w-full h-full object-cover rounded-full" alt="Signature" />
             </div>
             <span className="text-[12px] font-black uppercase tracking-[0.5em] text-[#EAB308]">ADARSH SHARMA</span>
          </div>
       </div>
    </section>
  </div>
);

const HeroSlider = () => {
  const [current, setCurrent] = useState(0);
  const slides = [
    {
      title: "Tactile Luxury",
      subtitle: "Bespoke Stationery & Branding",
      image: "https://images.unsplash.com/photo-1510076857177-7470076d4098?auto=format&fit=crop&q=80&w=2000",
    },
    {
      title: "Hand-finished",
      subtitle: "Crafted in the heart of Surat",
      image: "https://images.unsplash.com/photo-1544377193-33dcf4d68fb5?auto=format&fit=crop&q=80&w=2000",
    },
    {
      title: "Legacy Prints",
      subtitle: "Heritage for Your Special Moments",
      image: "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&q=80&w=1200",
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <section className="relative h-[90vh] overflow-hidden bg-black">
      {slides.map((slide, idx) => (
        <div 
          key={idx}
          className={`absolute inset-0 transition-all duration-[3s] ease-out ${idx === current ? 'opacity-100 scale-100' : 'opacity-0 scale-110 pointer-events-none'}`}
        >
          <img src={slide.image} className="w-full h-full object-cover brightness-[0.5]" alt={slide.title} />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-10">
            <div className="overflow-hidden mb-8">
               <span className={`block text-[14px] font-black uppercase tracking-[1em] text-[#EAB308] transition-all duration-1000 delay-500 ${idx === current ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'}`}>
                 {slide.subtitle}
               </span>
            </div>
            <h2 className={`text-7xl md:text-[12rem] font-serif text-white tracking-tighter leading-[0.8] mb-12 transition-all duration-1000 delay-700 ${idx === current ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'}`}>
              {slide.title}
            </h2>
            <Link 
              to="/shop" 
              className={`bg-white text-black px-16 py-6 rounded-full text-[10px] font-black uppercase tracking-[0.5em] hover:bg-[#EAB308] hover:text-black transition-all duration-700 delay-1000 ${idx === current ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
            >
              EXPLORE COLLECTIONS
            </Link>
          </div>
        </div>
      ))}
      
      <div className="absolute bottom-16 left-1/2 -translate-x-1/2 flex gap-4 z-20">
        {slides.map((_, idx) => (
          <button 
            key={idx}
            onClick={() => setCurrent(idx)}
            className={`w-20 h-1 transition-all duration-700 ${idx === current ? 'bg-[#EAB308]' : 'bg-white/20'}`}
          />
        ))}
      </div>
    </section>
  );
};

const Home = () => (
  <div className="relative">
    <ScrollProgress />
    <HeroSlider />
    
    <section className="py-40 bg-white relative overflow-hidden">
      <div className="max-w-[1700px] mx-auto px-10">
        <div className="flex flex-col md:flex-row justify-between items-end mb-24 gap-12 text-center md:text-left">
          <div className="space-y-6">
            <div className="flex items-center gap-4 justify-center md:justify-start">
               <span className="text-[12px] font-black uppercase tracking-[0.5em] text-[#EAB308]">BOUTIQUE</span>
               <div className="w-12 h-px bg-gray-200"></div>
               <span className="text-[12px] font-black uppercase tracking-[0.5em] text-gray-300">CRAFT</span>
            </div>
            <h3 className="text-6xl md:text-7xl font-serif text-black tracking-tighter leading-none">Artisanal <br/> Impressions</h3>
          </div>
          <Link to="/shop" className="text-[11px] font-black uppercase tracking-[0.4em] border-b-2 border-black pb-2 hover:text-[#EAB308] hover:border-[#EAB308] transition-all">
             View All Works
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {[
            { n: 'WAX SEALS', i: 'https://images.unsplash.com/photo-1541604193435-2258a93e0973?auto=format&fit=crop&q=80&w=600' },
            { n: 'WEDDING LOGO', i: 'https://images.unsplash.com/photo-1510076857177-7470076d4098?auto=format&fit=crop&q=80&w=1200' },
            { n: 'WELCOME BOARDS', i: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=600' },
            { n: 'ITINERARY', i: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=600' }
          ].map((item, idx) => (
            <Link key={idx} to="/shop" className="group boutique-3d-card relative aspect-[3/4] overflow-hidden rounded-[2.5rem] bg-[#F7F7F5] shadow-sm">
              <img src={item.i} className="w-full h-full object-cover transition-transform duration-[2.5s] group-hover:scale-110" alt={item.n} />
              <div className="absolute inset-0 bg-black/10 group-hover:bg-black/40 transition-colors"></div>
              <div className="absolute bottom-10 left-10 right-10 flex items-center justify-between text-white">
                 <span className="text-[11px] font-black tracking-[0.4em] uppercase">{item.n}</span>
                 <ArrowRight size={20} className="translate-x-[-10px] opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-700" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>

    <section className="py-40 bg-black text-white relative">
      <div className="max-w-[1700px] mx-auto px-10 flex flex-col lg:flex-row items-center gap-32">
        <div className="lg:w-1/2">
           <div className="aspect-[4/5] rounded-[3rem] overflow-hidden shadow-2xl animate-drift border border-white/5">
              <img src="https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&q=80&w=1200" className="w-full h-full object-cover" alt="Detail" />
           </div>
        </div>
        <div className="lg:w-1/2 space-y-16">
          <div className="space-y-6">
             <div className="flex items-center gap-4">
               <Star size={24} fill="#EAB308" className="text-[#EAB308]" />
               <h4 className="text-[12px] font-black uppercase tracking-[0.6em] text-[#EAB308]">The Studio Ethos</h4>
             </div>
             <h2 className="text-6xl md:text-8xl font-bold tracking-tighter leading-[0.9]">Crafting for <br/> Pure Emotion</h2>
          </div>
          <p className="text-xl text-gray-400 leading-relaxed font-light italic max-w-lg">
            "Based in the heart of Surat, we prioritize the tactile over the digital. Our work is meant to be felt—the weight of the paper, the texture of the wax, the soul of the print."
          </p>
          <Link to="/contact" className="inline-flex items-center gap-6 bg-[#EAB308] text-black px-14 py-6 text-[11px] font-black uppercase tracking-[0.4em] hover:bg-white transition-all rounded-full shadow-lg group">
             BOOK A CONCIERGE <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform" />
          </Link>
        </div>
      </div>
    </section>

    <CrossedMarquee />
  </div>
);

const Shop = () => {
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const [searchParams] = useSearchParams();
  const [priceRange, setPriceRange] = useState(40000);
  const [sortBy, setSortBy] = useState('Newest');
  
  const query = searchParams.get('q')?.toLowerCase() || '';

  const filteredProducts = useMemo(() => {
    let result = MOCK_PRODUCTS.filter(p => {
      const matchesPrice = p.price <= priceRange;
      const matchesSearch = !query || 
        p.name.toLowerCase().includes(query) || 
        p.category.toLowerCase().includes(query) || 
        p.description.toLowerCase().includes(query);
      return matchesPrice && matchesSearch;
    });

    if (sortBy === 'Price: Low to High') result.sort((a, b) => a.price - b.price);
    else if (sortBy === 'Price: High to Low') result.sort((a, b) => b.price - a.price);
    
    return result;
  }, [priceRange, sortBy, query]);

  return (
    <div className="bg-[#FCFCFB] min-h-screen pt-20 pb-40">
      <div className="max-w-[1700px] mx-auto px-10">
        <div className="flex flex-col lg:flex-row gap-24">
          <aside className="w-full lg:w-72 shrink-0 space-y-16 lg:sticky lg:top-32 h-fit">
            <div className="border-b border-[#F0F0EE] pb-8 flex items-center justify-between">
              <h4 className="text-[12px] font-black uppercase tracking-[0.5em] flex items-center gap-3 text-black">
                <SlidersHorizontal size={16} /> REFINEMENTS
              </h4>
            </div>
            <div className="space-y-8">
              <div className="flex justify-between items-baseline">
                <h5 className="text-[11px] font-black tracking-widest text-gray-400 uppercase">Budget</h5>
                <span className="text-[12px] font-black text-[#EAB308]">₹{priceRange.toLocaleString()}</span>
              </div>
              <input 
                type="range" min="0" max="40000" step="500" value={priceRange}
                onChange={(e) => setPriceRange(parseInt(e.target.value))}
                className="w-full h-1.5 bg-[#F0F0EE] rounded-full appearance-none cursor-pointer accent-[#EAB308]"
              />
            </div>
          </aside>

          <main className="flex-1">
            <div className="flex flex-col md:flex-row items-baseline justify-between mb-24 border-b border-[#F0F0EE] pb-12 text-center md:text-left">
              <div className="space-y-3">
                 <h1 className="text-7xl font-serif text-black tracking-tighter">
                   {query ? `Searching: "${query}"` : 'Collections'}
                 </h1>
                 <p className="text-[11px] font-black uppercase tracking-[0.3em] text-gray-400">
                   {query ? `${filteredProducts.length} artifacts found` : 'Hand-finished artifacts for refined spaces'}
                 </p>
              </div>
              <select 
                className="bg-transparent text-[11px] font-black uppercase tracking-[0.2em] focus:outline-none py-3 cursor-pointer hover:text-[#EAB308] transition-colors mt-8 md:mt-0"
                value={sortBy} onChange={(e) => setSortBy(e.target.value)}
              >
                <option>Newest</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-24">
              {filteredProducts.map((p) => (
                <div key={p.id} className="group flex flex-col">
                  <div className="aspect-[4/5] overflow-hidden mb-8 relative boutique-3d-card rounded-[2.5rem] bg-[#F7F7F5] shadow-sm">
                    <img src={p.images[0]} className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-110" alt={p.name} />
                    {!p.inStock && (
                      <div className="absolute inset-0 bg-white/70 backdrop-blur-[2px] flex items-center justify-center">
                        <span className="text-[10px] font-black uppercase tracking-[0.4em] bg-black text-white px-8 py-4 rounded-full shadow-2xl">LIMITED STOCK</span>
                      </div>
                    )}
                  </div>
                  <div className="space-y-3 text-center">
                    <h3 className="text-[12px] font-black text-black tracking-widest uppercase truncate px-4 group-hover:text-[#EAB308] transition-colors">{p.name}</h3>
                    <p className="text-[18px] font-serif italic text-gray-400">₹{p.price.toLocaleString()}</p>
                  </div>
                  <div className="mt-12 flex items-center gap-4 opacity-0 group-hover:opacity-100 transition-all translate-y-6 group-hover:translate-y-0 duration-700">
                    <button 
                      onClick={() => addToCart({ product: p, quantity: 1 })}
                      disabled={!p.inStock}
                      className={`px-10 py-5 text-[10px] font-black uppercase tracking-[0.3em] flex-1 rounded-full transition-all shadow-lg ${p.inStock ? 'bg-black text-white hover:bg-[#EAB308] hover:text-black' : 'bg-gray-100 text-gray-300'}`}
                    >
                      {p.inStock ? 'ADD TO BAG' : 'RESERVED'}
                    </button>
                    <button 
                      onClick={() => toggleWishlist(p.id)}
                      className={`w-14 h-14 border-2 flex items-center justify-center transition-all rounded-full ${wishlist.includes(p.id) ? 'bg-red-50 text-red-500 border-red-100' : 'text-gray-200 border-gray-100 hover:text-black hover:border-black'}`}
                    >
                      <Heart size={20} fill={wishlist.includes(p.id) ? "currentColor" : "none"} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

const DesignAssistant = () => {
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);

  const handleConsult = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const res = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `You are a luxury print consultant for "Print & Design Studio" by Adarsh Sharma. A client is asking for design advice: "${prompt}". Provide 3 unique, high-end, tactile design suggestions that emphasize luxury materials like gold leaf or premium heavy cardstock. Keep it professional and concise.`,
      });
      setResponse(res.text || 'Our artisans are pondering your request.');
    } catch (error) {
      console.error(error);
      setResponse('Consultation unavailable. Please contact our boutique via WhatsApp.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-20 p-12 bg-white rounded-[3rem] border border-[#F0F0EE] shadow-sm space-y-8">
      <div className="flex items-center gap-4">
        <Star size={24} className="text-[#EAB308]" fill="#EAB308" />
        <h3 className="text-2xl font-serif text-black">AI Design Assistant</h3>
      </div>
      <p className="text-sm text-gray-400 italic">Describe your project for high-end artisanal suggestions.</p>
      <div className="space-y-4">
        <input 
          type="text" 
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g. A heritage wedding in Surat"
          className="w-full bg-gray-50 border border-gray-100 px-6 py-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#EAB308]/30 transition-all text-sm"
        />
        <button 
          onClick={handleConsult}
          disabled={loading}
          className="w-full bg-[#EAB308] text-black py-4 rounded-full text-[10px] font-black uppercase tracking-[0.3em] hover:bg-black hover:text-white transition-all disabled:opacity-50"
        >
          {loading ? 'CONSULTING STUDIO...' : 'GET INSPIRATION'}
        </button>
      </div>
      {response && (
        <div className="mt-8 p-8 bg-[#F9F9F8] rounded-2xl border-l-4 border-[#EAB308] animate-fade-in shadow-inner">
          <p className="text-sm leading-relaxed text-gray-600 whitespace-pre-wrap">{response}</p>
        </div>
      )}
    </div>
  );
};

const ContactPage = () => (
  <div className="bg-white min-h-screen pt-20 pb-40 relative">
    <div className="max-w-[1400px] mx-auto px-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-32 items-center">
        <div className="lg:col-span-5 space-y-16">
          <div className="space-y-6">
            <h1 className="text-7xl font-serif tracking-tighter text-black">Concierge</h1>
            <p className="text-lg text-gray-400 italic leading-relaxed max-w-xs text-left">Our studio offers direct curation for bespoke graphic requirements.</p>
          </div>
          <div className="space-y-10">
            {[
              { l: 'EMAIL', v: 'creative.ideajsr@gmail.com', i: <Mail size={24} /> },
              { l: 'WHATSAPP', v: '+91 85077 56877', i: <MessageCircle size={24} /> },
              { l: 'INSTAGRAM', v: '@creativeideaindia', i: <Instagram size={24} /> }
            ].map((c, i) => (
              <div key={i} className="flex gap-8 items-center group">
                 <div className="w-16 h-16 rounded-full bg-white border-2 border-[#F0F0EE] flex items-center justify-center text-[#EAB308] shadow-sm group-hover:bg-[#EAB308] group-hover:text-black group-hover:border-[#EAB308] transition-all">{c.i}</div>
                 <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-300">{c.l}</p>
                    <p className="text-[16px] font-bold text-black">{c.v}</p>
                 </div>
              </div>
            ))}
          </div>
          <DesignAssistant />
        </div>
        <div className="lg:col-span-7 bg-[#F9F9F8] p-16 md:p-24 rounded-[4rem] border border-[#F0F0EE] shadow-sm">
           <h3 className="text-4xl font-serif mb-12 text-black text-center md:text-left">Studio Inquiry</h3>
           <form className="space-y-12" onSubmit={e => e.preventDefault()}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                 <input type="text" placeholder="FULL NAME" className="w-full bg-transparent border-b-2 border-gray-100 py-4 focus:outline-none focus:border-[#EAB308] transition-all text-[11px] font-black uppercase tracking-widest" />
                 <input type="email" placeholder="EMAIL ADDRESS" className="w-full bg-transparent border-b-2 border-gray-100 py-4 focus:outline-none focus:border-[#EAB308] transition-all text-[11px] font-black uppercase tracking-widest" />
              </div>
              <textarea rows={3} placeholder="TELL US ABOUT YOUR PROJECT..." className="w-full bg-transparent border-b-2 border-gray-100 py-4 focus:outline-none focus:border-[#EAB308] transition-all text-[11px] font-black uppercase tracking-widest resize-none"></textarea>
              <button className="bg-black text-white w-full py-6 rounded-full text-[11px] font-black uppercase tracking-[0.5em] hover:bg-[#EAB308] hover:text-black transition-all shadow-xl">SEND MESSAGE</button>
           </form>
        </div>
      </div>
    </div>
  </div>
);

const Footer = () => {
  return (
    <footer className="bg-black text-white pt-40 pb-20 relative overflow-hidden">
      <div className="max-w-[1700px] mx-auto px-10">
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-12 gap-24 pb-32 border-b border-white/10">
          <div className="lg:col-span-5 space-y-12 text-center md:text-left">
            <div className="flex items-center gap-6 justify-center md:justify-start">
              <div className="w-16 h-16 rounded-full border-2 border-[#EAB308] flex items-center justify-center font-serif text-2xl font-bold text-[#EAB308]">P&D</div>
              <span className="text-[16px] font-black tracking-[0.6em] uppercase">PRINT & DESIGN</span>
            </div>
            <p className="text-gray-400 text-lg leading-relaxed italic max-w-sm mx-auto md:mx-0">"Curating tactile luxury and artisanal print artifacts since 2022. Every piece is hand-finished with dedication."</p>
          </div>
          <div className="lg:col-span-3 space-y-10 text-center md:text-left">
            <h4 className="text-[12px] font-black text-[#EAB308] uppercase tracking-[0.6em]">LINKS</h4>
            <div className="flex flex-col gap-6 text-[12px] font-black text-gray-500 uppercase tracking-widest">
               <Link to="/shop" className="hover:text-white transition-colors">Collections</Link>
               <Link to="/about" className="hover:text-white transition-colors">Our Story</Link>
               <Link to="/contact" className="hover:text-white transition-colors">Contact</Link>
            </div>
          </div>
          <div className="lg:col-span-4 space-y-10 text-center md:text-left">
            <h4 className="text-[12px] font-black text-[#EAB308] uppercase tracking-[0.6em]">STUDIO</h4>
            <p className="text-gray-400 text-lg">Heart of Artisanal Design,<br/> Surat, Gujarat, India</p>
            <div className="flex gap-10 justify-center md:justify-start">
               <Instagram size={24} className="text-gray-500 hover:text-[#EAB308] cursor-pointer transition-colors" />
               <Mail size={24} className="text-gray-500 hover:text-[#EAB308] cursor-pointer transition-colors" />
            </div>
          </div>
        </div>
        <div className="pt-20 flex flex-col md:flex-row justify-between items-center text-[10px] font-black text-gray-600 uppercase tracking-[0.6em] gap-10 text-center">
            <p>© 2022 PRINT & DESIGN STUDIO. HAND-FINISHED BY ADARSH SHARMA.</p>
            <div className="flex gap-12">
               <Globe size={14} />
               <span>WORLDWIDE BOUTIQUE SHIPPING</span>
            </div>
        </div>
      </div>
    </footer>
  );
};

const StoreProvider = ({ children }: { children?: React.ReactNode }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  
  const addToCart = (item: CartItem) => {
    setCart(prev => {
      const existing = prev.findIndex(i => i.product.id === item.product.id);
      if (existing >= 0) {
        const next = [...prev];
        next[existing].quantity += 1;
        return next;
      }
      return [...prev, item];
    });
  };

  const updateQuantity = (index: number, delta: number) => {
    setCart(prev => {
      const next = [...prev];
      next[index].quantity = Math.max(1, next[index].quantity + delta);
      return next;
    });
  };

  const removeFromCart = (index: number) => setCart(prev => prev.filter((_, i) => i !== index));
  const clearCart = () => setCart([]);
  const toggleWishlist = (id: string) => setWishlist(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  
  return <StoreContext.Provider value={{ cart, addToCart, updateQuantity, removeFromCart, clearCart, wishlist, toggleWishlist }}>{children}</StoreContext.Provider>;
};

const App = () => (
  <StoreProvider>
    <Router>
      <div className="min-h-screen relative bg-white selection:bg-black selection:text-[#EAB308] flex flex-col">
        <ScrollProgress />
        <Navbar />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/about" element={<OurStoryPage />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </main>
        <Footer />
        
        <a href="https://wa.me/918507756877" target="_blank" rel="noopener noreferrer" className="fixed bottom-12 right-12 z-[100] group">
          <div className="w-20 h-20 rounded-full bg-[#25D366] shadow-[0_20px_50px_rgba(37,211,102,0.4)] border-4 border-white flex items-center justify-center text-white hover:scale-110 transition-transform active:scale-95">
             <WhatsAppLogo size={36} />
          </div>
        </a>
      </div>
    </Router>
  </StoreProvider>
);

export default App;