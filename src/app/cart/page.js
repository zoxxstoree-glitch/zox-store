"use client";
import React, { useState } from 'react';
import { useCart } from '../../context/CartContext'; 
import { useAuth } from '../../context/AuthContext';
import { db } from '../../lib/firebase';
import { setDoc, doc, serverTimestamp, getDoc } from 'firebase/firestore';
import { Trash2, ShoppingBag, Phone, Loader2, Send, ArrowRight, Tag, Plus, Minus, Globe } from 'lucide-react';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

export default function CartPage() {
  const { cartItems = [], removeFromCart, clearCart, updateQuantity } = useCart();
  const { user, role } = useAuth();
  
  const [guestPhone, setGuestPhone] = useState("");
  const [countryCode, setCountryCode] = useState("+20");
  
  const [loading, setLoading] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [itemDiscounts, setItemDiscounts] = useState({}); 

  const isPhoneValid = guestPhone.length >= 8 && guestPhone.length <= 15;

  const handlePhoneChange = (e) => {
    const value = e.target.value.replace(/\D/g, "");
    if (value.length <= 15) setGuestPhone(value);
  };

  const subtotal = cartItems.reduce((acc, item) => {
    const basePrice = role === 'merchant' ? (item?.merchantPrice || 0) : (item?.price || 0);
    const itemQty = item?.quantity || 1;
    const discount = itemDiscounts[item.id] || 0;
    const priceAfterDiscount = basePrice * (1 - discount / 100);
    return acc + (priceAfterDiscount * itemQty);
  }, 0);

  const handleApplyCartCoupon = async () => {
    if (!couponCode.trim()) return;
    let foundAnyMatch = false;
    const newDiscounts = { ...itemDiscounts };

    for (const item of cartItems) {
      try {
        const productRef = doc(db, "products", item.id);
        const productSnap = await getDoc(productRef);
        
        if (productSnap.exists()) {
          const productData = productSnap.data();
          const foundCoupon = productData.coupons?.find(c => 
            c.code?.toUpperCase() === couponCode.trim().toUpperCase() &&
            (c.targetPlan === 'all' || c.targetPlan === item.planName)
          );

          if (foundCoupon) {
            newDiscounts[item.id] = Number(foundCoupon.percent);
            foundAnyMatch = true;
          }
        }
      } catch (e) { console.error(e); }
    }

    if (foundAnyMatch) {
      setItemDiscounts(newDiscounts);
      toast.success("تم تطبيق الخصم على المنتجات المؤهلة ✨");
    } else {
      toast.error("هذا الكود غير صالح لأي منتج في السلة");
    }
  };

  const finalTotal = Math.round(subtotal);

  const handleCheckout = async () => {
    if (!cartItems || cartItems.length === 0) return toast.error("السلة فارغة");
    if (!user && !isPhoneValid) return toast.error("أدخل رقم هاتف صحيح 📱");

    setLoading(true);
    const orderId = `ZOX-CART-${Math.floor(1000 + Math.random() * 9000)}`;
    const fullPhone = countryCode + guestPhone;

    try {
      await setDoc(doc(db, "orders", orderId), {
        orderId,
        userId: user ? user.uid : "guest",
        userName: user ? (user.displayName || user.email) : "زائر",
        guestPhone: !user ? fullPhone : "مسجل بالحساب",
        items: cartItems.map(item => ({
          ...item,
          appliedDiscount: itemDiscounts[item.id] || 0
        })),
        totalPrice: finalTotal,
        status: "pending",
        createdAt: serverTimestamp(),
      });

      const itemsList = cartItems.map(item => {
        const disc = itemDiscounts[item.id] ? ` (خصم ${itemDiscounts[item.id]}%)` : "";
        return `- ${item.name} (${item.planName}) | العدد: ${item.quantity || 1}${disc}`;
      }).join('\n');

      const message = `🚀 طلب مجمع من ZOX:\n${itemsList}\n------------------\n💰 المجموع النهائي: ${finalTotal} ج.م\n📱 الهاتف: ${user ? "مسجل" : fullPhone}\n📌 رقم الطلب: ${orderId}`;

      window.open(`https://wa.me/201096523953?text=${encodeURIComponent(message)}`, '_blank');
      toast.success("تم إرسال طلبك بنجاح! ✅");
      clearCart();
    } catch (error) { toast.error("خطأ في الطلب"); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-[#08080a] text-white p-6 md:p-12 font-sans" dir="rtl">
      <div className="max-w-4xl mx-auto mt-20">
        <div className="flex justify-between items-center mb-10">
           <h1 className="text-3xl md:text-4xl font-black italic flex items-center gap-4 uppercase tracking-tighter">
            <ShoppingBag className="text-purple-500" size={36} /> سلة التسوق
          </h1>
          <Link href="/" className="text-gray-500 hover:text-white font-bold italic flex items-center gap-2 transition-all text-sm md:text-base">
            متابعة التسوق <ArrowRight size={18}/>
          </Link>
        </div>

        {cartItems.length === 0 ? (
          <div className="text-center py-20 bg-[#101012] rounded-[3rem] border border-white/5 shadow-2xl">
            <p className="text-gray-500 font-bold italic mb-6 uppercase tracking-widest text-xs">سلتك فارغة تماماً..</p>
            <Link href="/" className="bg-purple-600 px-8 py-4 rounded-2xl font-black italic shadow-lg hover:scale-105 transition-all inline-block">اذهب للمتجر</Link>
          </div>
        ) : (
          <div className="space-y-6">
            {cartItems.map((item, i) => (
              <div key={`${item.id}-${i}`} className="bg-[#101012] p-6 rounded-[2.5rem] border border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl hover:border-purple-600/20 transition-all">
                <div className="flex items-center gap-5 w-full md:w-auto">
                  <img src={item?.image} alt="" className="w-20 h-20 object-contain bg-black/40 rounded-[1.5rem] p-2 border border-white/5 shadow-inner" />
                  <div>
                    <h3 className="font-black italic text-xl uppercase tracking-tighter leading-none mb-1">{item?.name}</h3>
                    <p className="text-purple-500 text-[10px] font-black uppercase italic tracking-widest">{item?.planName}</p>
                    {itemDiscounts[item.id] > 0 && (
                      <span className="text-green-500 text-[9px] font-bold italic block mt-1">خصم {itemDiscounts[item.id]}% مطبق ✅</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center bg-black/60 p-2 rounded-2xl border border-white/5 gap-4">
                  <button onClick={() => updateQuantity(item.id, item.planName, (item.quantity || 1) - 1)} className="w-10 h-10 flex items-center justify-center bg-white/5 hover:bg-red-500/20 rounded-xl transition-all font-black text-xl text-white"><Minus size={16}/></button>
                  <span className="w-8 text-center font-black italic text-purple-500 text-lg">{item.quantity || 1}</span>
                  <button onClick={() => updateQuantity(item.id, item.planName, (item.quantity || 1) + 1)} className="w-10 h-10 flex items-center justify-center bg-white/5 hover:bg-green-500/20 rounded-xl transition-all font-black text-xl text-white"><Plus size={16}/></button>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-8 w-full md:w-auto border-t md:border-none border-white/5 pt-4 md:pt-0">
                  <div className="text-left">
                    <p className="text-[9px] text-gray-600 font-black uppercase italic mb-1 text-right">الإجمالي</p>
                    <span className="font-black italic text-2xl text-white">
                      {Math.round((role === 'merchant' ? item?.merchantPrice : item?.price) * (item.quantity || 1) * (1 - (itemDiscounts[item.id] || 0) / 100))} ج.م
                    </span>
                  </div>
                  <button onClick={() => removeFromCart(item?.id, item?.planName)} className="bg-red-500/10 text-red-500 p-3 rounded-2xl hover:bg-red-500 hover:text-white transition-all shadow-lg"><Trash2 size={20} /></button>
                </div>
              </div>
            ))}

            <div className="mt-12 bg-[#101012] p-8 rounded-[3rem] border border-purple-500/20 space-y-8 shadow-2xl">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <input type="text" placeholder="أدخل كود الخصم للمنتجات..." value={couponCode} onChange={(e) => setCouponCode(e.target.value)} className="w-full bg-black/40 border border-white/5 p-4 pr-12 rounded-2xl outline-none focus:border-purple-600 transition font-bold text-sm text-white" />
                  <Tag className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-700" size={18} />
                </div>
                <button onClick={handleApplyCartCoupon} className="bg-white text-black px-8 py-4 sm:py-0 rounded-2xl font-black hover:bg-purple-600 hover:text-white transition-all shadow-lg active:scale-95 uppercase italic">تطبيق</button>
              </div>

              {!user && (
                <div className="bg-black/40 p-6 rounded-[2rem] border border-white/5 space-y-4">
                  <label className="text-[10px] font-black text-purple-500 uppercase flex items-center gap-2 tracking-widest"><Phone size={14} /> رقم هاتفك للتواصل</label>
                  <div className="flex flex-col sm:flex-row gap-3" dir="ltr">
                    <select 
  value={countryCode} 
  onChange={(e) => setCountryCode(e.target.value)}
  className="w-full sm:w-auto bg-black/60 border border-white/5 p-4 rounded-2xl outline-none focus:border-purple-600 font-black text-sm text-white appearance-none cursor-pointer hover:bg-black/80 transition-all max-h-[250px]"
  style={{ scrollbarWidth: 'thin', scrollbarColor: '#a855f7 #101012' }}
>
  <optgroup label="الدول الأكثر استخداماً" className="bg-[#101012] text-purple-500">
    <option value="+20">🇪🇬 مصر (+20)</option>
    <option value="+966">🇸🇦 السعودية (+966)</option>
    <option value="+971">🇦🇪 الإمارات (+971)</option>
    <option value="+965">🇰🇼 الكويت (+965)</option>
  </optgroup>

  <optgroup label="باقي دول العالم" className="bg-[#101012] text-gray-400">
    <option value="+30">🇬🇷 اليونان (+30)</option>
    <option value="+52">🇲🇽 المكسيك (+52)</option>
    
    <option value="+974">🇶🇦 قطر (+974)</option>
    <option value="+968">🇴🇲 عمان (+968)</option>
    <option value="+973">🇧🇭 البحرين (+973)</option>
    <option value="+962">🇯🇴 الأردن (+962)</option>
    <option value="+964">🇮🇶 العراق (+964)</option>
    <option value="+212">🇲🇦 المغرب (+212)</option>
    <option value="+213">🇩🇿 الجزائر (+213)</option>
    <option value="+216">🇹🇳 تونس (+216)</option>
    <option value="+218">🇱🇾 ليبيا (+218)</option>
    <option value="+970">🇵🇸 فلسطين (+970)</option>
    <option value="+1">🇺🇸 أمريكا (+1)</option>
    <option value="+44">🇬🇧 بريطانيا (+44)</option>
    <option value="+90">🇹🇷 تركيا (+90)</option>
    <option value="+49">🇩🇪 ألمانيا (+49)</option>
    <option value="+33">🇫🇷 فرنسا (+33)</option>
    <option value="+39">🇮🇹 إيطاليا (+39)</option>
    <option value="+34">🇪🇸 إسبانيا (+34)</option>
    <option value="+7">🇷🇺 روسيا (+7)</option>
    <option value="+86">🇨🇳 الصين (+86)</option>
    <option value="+81">🇯🇵 اليابان (+81)</option>
  </optgroup>
</select>
                    <input 
                      type="tel" 
                      placeholder="رقم الهاتف" 
                      value={guestPhone} 
                      onChange={handlePhoneChange} 
                      className={`flex-1 bg-[#08080a] border ${isPhoneValid ? 'border-green-500/50' : 'border-white/5'} p-4 rounded-2xl outline-none focus:border-purple-600 text-center font-black text-lg tracking-[0.2em] text-white`} 
                    />
                  </div>
                  {guestPhone.length > 0 && !isPhoneValid && (
                    <p className="text-[10px] text-red-500 font-bold italic text-center animate-pulse">الرقم غير مكتمل (مطلوب 8 أرقام على الأقل)</p>
                  )}
                </div>
              )}

              <div className="flex justify-between items-center px-4 border-t border-white/5 pt-6">
                <span className="text-gray-500 font-black italic uppercase text-xs tracking-widest">المجموع النهائي</span>
                <span className="text-4xl font-black italic text-purple-500">{finalTotal} ج.م</span>
              </div>

              <button onClick={handleCheckout} disabled={loading} className="w-full py-7 bg-white text-black rounded-[2.5rem] font-black text-xl hover:bg-purple-600 hover:text-white transition-all shadow-[0_20px_50px_rgba(255,255,255,0.05)] active:scale-95 flex items-center justify-center gap-4 italic uppercase">
                {loading ? <Loader2 className="animate-spin" /> : <><Send size={24}/> تأكيد وإرسال الطلب</>}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
