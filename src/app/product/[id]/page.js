"use client";
import React, { useState, useEffect } from 'react';
import { db } from '../../../lib/firebase';
import { 
  doc, onSnapshot, setDoc, updateDoc, increment, 
  serverTimestamp, collection, query, orderBy, addDoc, 
  arrayUnion, arrayRemove, deleteDoc 
} from 'firebase/firestore';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import { useCart } from '../../../context/CartContext';
import { 
  Loader2, ShoppingCart, CheckCircle2, 
  ArrowRight, ShieldCheck, AlertTriangle, Phone, Star, 
  ThumbsUp, ThumbsDown, Send, Trash2, Tag, AlignLeft 
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const countryLimits = {
  "+20": 11,  // مصر
  "+213": 9,  // الجزائر
  "+966": 9,  // السعودية
  "+971": 9,  // الإمارات
  "+965": 8,  // الكويت
  "+974": 8,  // قطر
  "+30": 10,  // اليونان
  "+52": 10,  // المكسيك
  "+1": 10,   // أمريكا
  "+44": 10,  // بريطانيا
};

export default function ProductDetails() {
  const { id } = useParams();
  const router = useRouter();
  const { user, role } = useAuth();
  const { addToCart } = useCart();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [orderLoading, setOrderLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [coupon, setCoupon] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  
  const [guestPhone, setGuestPhone] = useState("");
  const [countryCode, setCountryCode] = useState("+20"); 

  const [reviews, setReviews] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [newRating, setNewRating] = useState(5);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant'
    });
  }, [id]);

  useEffect(() => {
    if (!id) return;
    const unsubProduct = onSnapshot(doc(db, "products", id), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setProduct({ id: docSnap.id, ...data });
        if (data.plans?.length > 0 && !selectedPlan) setSelectedPlan(data.plans[0]);
      }
      setLoading(false);
    });

    const qReviews = query(collection(db, "products", id, "reviews"), orderBy("createdAt", "desc"));
    const unsubReviews = onSnapshot(qReviews, (snap) => {
      setReviews(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => { unsubProduct(); unsubReviews(); };
  }, [id]);

  const handlePhoneChange = (e) => {
    const value = e.target.value.replace(/\D/g, ""); 
    const limit = countryLimits[countryCode] || 15;
    if (value.length <= limit) setGuestPhone(value);
  };

  const isPhoneValid = guestPhone.length === (countryLimits[countryCode] || 10);

  const handleDeleteReview = async (reviewId) => {
    if (!confirm("هل أنت متأكد من حذف هذا التعليق؟")) return;
    try {
      await deleteDoc(doc(db, "products", id, "reviews", reviewId));
      toast.success("تم حذف التعليق بنجاح ✅");
    } catch (e) { toast.error("فشل الحذف"); }
  };

  const handleApplyCoupon = () => {
    if (!coupon.trim() || !selectedPlan || role === 'merchant') return;
    const found = product?.coupons?.find(c => {
      const isCodeMatch = c.code?.toUpperCase() === coupon.trim().toUpperCase();
      const isTargetMatch = (c.targetPlan === 'all' || !c.targetPlan || c.targetPlan === selectedPlan.name);
      return isCodeMatch && isTargetMatch;
    });
    if (found) {
      setAppliedDiscount(Number(found.percent));
      toast.success(`تم تطبيق خصم ${found.percent}% ✨`);
    } else {
      setAppliedDiscount(0);
      toast.error("الكود غير صالح");
    }
  };

  const handleOrder = async () => {
    if (product?.inStock === false) return;
    if (!selectedPlan) return toast.error("برجاء اختيار الباقة");
    if (!user && !isPhoneValid) return toast.error(`يرجى إدخال ${countryLimits[countryCode]} أرقام صحيحة 📱`);

    setOrderLoading(true);
    const orderId = `ZOX-${Math.floor(1000 + Math.random() * 9000)}`;
    const basePrice = role === 'merchant' ? selectedPlan.merchantPrice : selectedPlan.price;
    const finalPrice = Math.round(basePrice * (1 - appliedDiscount / 100));
    const fullPhone = countryCode + guestPhone;

    try {
      await setDoc(doc(db, "orders", orderId), {
        orderId, userId: user ? user.uid : "guest",
        userName: user ? (user.displayName || user.email) : "زائر",
        guestPhone: !user ? fullPhone : "مسجل بالحساب",
        productName: product.name, planName: selectedPlan.name,
        totalPrice: finalPrice, status: "pending", createdAt: serverTimestamp(),
      });
      const message = `🚀 طلب جديد من ZOX:\n📦 المنتج: ${product.name}\n💎 الباقة: ${selectedPlan.name}\n💰 السعر: ${finalPrice} ج.م\n📱 الهاتف: ${user ? "مسجل" : fullPhone}\n📌 رقم الطلب: ${orderId}`;
      window.open(`https://wa.me/201096523953?text=${encodeURIComponent(message)}`, '_blank');
      toast.success("تم تسجيل طلبك! ✅");
    } catch (e) { toast.error("خطأ في الطلب"); }
    finally { setOrderLoading(false); }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) return toast.error("سجل دخولك أولاً للتقييم");
    if (!newComment.trim()) return toast.error("اكتب تعليقك");
    setIsSubmittingReview(true);
    try {
      await addDoc(collection(db, "products", id, "reviews"), {
        userId: user.uid, userName: user.displayName || user.email.split('@')[0],
        comment: newComment, rating: newRating, likes: [], dislikes: [], createdAt: serverTimestamp(),
      });
      setNewComment(""); setNewRating(5);
      toast.success("شكراً لتقييمك! ❤️");
    } catch (e) { toast.error("فشل النشر"); }
    finally { setIsSubmittingReview(false); }
  };

  const handleLikeAction = async (reviewId, type) => {
    if (!user) return toast.error("سجل دخولك للتفاعل");
    const reviewRef = doc(db, "products", id, "reviews", reviewId);
    const review = reviews.find(r => r.id === reviewId);
    try {
      if (type === 'like') {
        if (review.likes?.includes(user.uid)) { await updateDoc(reviewRef, { likes: arrayRemove(user.uid) }); }
        else { await updateDoc(reviewRef, { likes: arrayUnion(user.uid), dislikes: arrayRemove(user.uid) }); }
      } else {
        if (review.dislikes?.includes(user.uid)) { await updateDoc(reviewRef, { dislikes: arrayRemove(user.uid) }); }
        else { await updateDoc(reviewRef, { dislikes: arrayUnion(user.uid), likes: arrayRemove(user.uid) }); }
      }
    } catch (e) { console.error(e); }
  };

  if (loading) return <div className="min-h-screen bg-[#08080a] flex items-center justify-center"><Loader2 className="animate-spin text-purple-600" size={40} /></div>;

  return (
    <div className="min-h-screen bg-[#08080a] text-white font-sans pb-20" dir="rtl">
      <nav className="p-6 max-w-7xl mx-auto">
        <button onClick={() => router.back()} className="flex items-center gap-2 text-gray-500 hover:text-white font-black italic transition-all">
          <ArrowRight size={20}/> رجوع
        </button>
      </nav>

      <main className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        
        <div className="relative aspect-square bg-[#101012] rounded-[3rem] border border-white/5 flex items-center justify-center p-10 shadow-2xl lg:sticky lg:top-24">
          <img src={product?.image} alt="" className={`w-full h-full object-contain ${product?.inStock === false ? 'grayscale opacity-40' : ''}`} />
          {selectedPlan?.oldPrice > selectedPlan?.price && role !== 'merchant' && (
            <div className="absolute top-8 right-8 bg-yellow-500 text-black px-4 py-2 rounded-2xl font-black italic animate-bounce shadow-xl">SALE -{Math.round(((selectedPlan.oldPrice - selectedPlan.price) / selectedPlan.oldPrice) * 100)}%</div>
          )}
        </div>

        <div className="flex flex-col gap-8 w-full">
          <h1 className="text-4xl md:text-7xl font-black italic uppercase tracking-tighter text-right">
            {product?.name}
          </h1>
          
          {product?.description && (
            <div className="bg-[#101012] p-6 rounded-[2rem] border border-white/5 space-y-3 w-full">
              <label className="text-[10px] font-black text-purple-500 uppercase tracking-widest flex items-center gap-2 italic">
                <AlignLeft size={14}/> وصف الخدمة
              </label>
              <p className="text-gray-400 text-sm leading-relaxed italic pr-2 whitespace-pre-wrap font-medium text-right">
                {product.description}
              </p>
            </div>
          )}

          <div className="flex flex-col gap-4 w-full">
            {product?.plans?.map((plan, i) => {
              const isSelected = selectedPlan?.name === plan.name;
              return (
                <button 
                  key={i} 
                  onClick={() => {setSelectedPlan(plan); setAppliedDiscount(0);}} 
                  className={`w-full flex items-center justify-between p-6 rounded-3xl border-2 transition-all duration-300 ${
                    isSelected 
                    ? "border-purple-600 bg-purple-600/10 shadow-[0_0_30px_rgba(168,85,247,0.1)] scale-[1.01]" 
                    : "border-white/5 bg-[#101012] hover:border-white/20"
                  }`}
                >
                  <div className="text-left font-black italic">
                     {plan.oldPrice > plan.price && role !== 'merchant' && (
                       <span className="block text-[11px] text-red-500 line-through opacity-70">
                         {plan.oldPrice} ج.م
                       </span>
                     )}
                     <span className={`text-2xl transition-colors ${isSelected ? "text-white" : "text-gray-400"}`}>
                       {role === 'merchant' ? plan.merchantPrice : plan.price} ج.م
                     </span>
                  </div>
                  <span className={`font-black italic text-lg transition-colors ${isSelected ? "text-purple-500" : "text-gray-500"}`}>
                    {plan.name}
                  </span>
                </button>
              );
            })}
          </div>

          {!user && product?.inStock !== false && (
            <div className="bg-[#101012] p-6 rounded-[2rem] border border-white/5 space-y-4 shadow-xl w-full">
              <label className="text-[10px] font-black text-purple-500 uppercase tracking-widest flex items-center gap-2"><Phone size={14}/> رقم هاتفك لإتمام الطلب</label>
              <div className="flex flex-col sm:flex-row gap-3" dir="ltr">
                <select value={countryCode} onChange={(e) => { setCountryCode(e.target.value); setGuestPhone(""); }} className="w-full sm:w-auto bg-black/60 border border-white/5 p-4 rounded-2xl outline-none text-white appearance-none cursor-pointer hover:bg-black/80 transition-all max-h-[250px]" style={{ scrollbarWidth: 'thin', scrollbarColor: '#a855f7 #101012' }}>
                  <optgroup label="الأكثر استخداماً" className="bg-[#101012]"><option value="+20">🇪🇬 مصر (+20)</option><option value="+213">🇩🇿 الجزائر (+213)</option><option value="+966">🇸🇦 السعودية (+966)</option></optgroup>
                  <optgroup label="باقي العالم" className="bg-[#101012]"><option value="+30">🇬🇷 اليونان (+30)</option><option value="+52">🇲🇽 المكسيك (+52)</option><option value="+971">🇦🇪 الإمارات (+971)</option><option value="+1">🇺🇸 أمريكا (+1)</option></optgroup>
                </select>
                <input type="tel" onChange={handlePhoneChange} className={`flex-1 bg-black/40 border ${isPhoneValid ? 'border-green-500/50' : 'border-white/5'} p-4 rounded-2xl outline-none focus:border-purple-600 transition font-black text-center text-lg tracking-widest text-white`} />
              </div>
              {guestPhone.length > 0 && !isPhoneValid && (
                <p className="text-[10px] text-red-500 font-bold italic text-center animate-pulse">مطلوب {countryLimits[countryCode] || 10} أرقام (كتبت {guestPhone.length})</p>
              )}
            </div>
          )}

          {role !== 'merchant' && product?.inStock !== false && (
            <div className="flex gap-2 w-full">
              <div className="relative flex-1">
                <input type="text" placeholder="كود خصم..." value={coupon} onChange={(e) => setCoupon(e.target.value)} className="w-full bg-[#101012] border border-white/5 rounded-2xl p-4 pr-12 font-bold outline-none focus:border-purple-600 transition" />
                <Tag className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600" size={18} />
              </div>
              <button onClick={handleApplyCoupon} className="bg-white text-black px-8 py-4 rounded-2xl font-black hover:bg-purple-600 hover:text-white transition-all shadow-lg active:scale-95">تطبيق</button>
            </div>
          )}

          <div className="pt-6 border-t border-white/5 w-full">
            <div className="flex justify-between items-end mb-6 px-2 text-left">
              <span className="text-xs font-black text-gray-500 uppercase italic">المجموع الإجمالي</span>
              <div className="text-4xl md:text-5xl font-black italic text-purple-500">{selectedPlan ? Math.round((role === 'merchant' ? selectedPlan.merchantPrice : selectedPlan.price) * (1 - appliedDiscount/100)) : 0} ج.م</div>
            </div>
            <div className="flex gap-4">
              <button disabled={product?.inStock === false} onClick={() => {addToCart(product, selectedPlan); toast.success("تمت الإضافة للسلة 🛒")}} className={`flex-1 py-6 border rounded-[2rem] font-black transition flex items-center justify-center gap-2 ${product?.inStock === false ? 'bg-transparent border-white/5 text-gray-700 cursor-not-allowed opacity-50' : 'bg-white/5 border-white/5 text-white hover:bg-white/10'}`}><ShoppingCart size={20}/> السلة</button>
              <button onClick={handleOrder} disabled={product?.inStock === false || orderLoading} className={`flex-[2] py-7 rounded-[2.5rem] font-black text-xl flex items-center justify-center gap-4 transition-all shadow-2xl active:scale-95 ${product?.inStock === false ? 'bg-red-600/10 text-red-600 cursor-not-allowed border border-red-600/20' : 'bg-white text-black hover:bg-purple-600 hover:text-white'}`}>{orderLoading ? <Loader2 className="animate-spin"/> : product?.inStock === false ? <><AlertTriangle size={24}/> نفذت الكمية</> : <><ShoppingCart size={24}/> اطلب الآن</>}</button>
            </div>
          </div>
        </div>
      </main>

      <section className="max-w-7xl mx-auto px-6 mt-32 border-t border-white/5 pt-16">
        <h2 className="text-4xl font-black italic mb-12 uppercase tracking-tighter">أراء <span className="text-purple-500">العملاء</span></h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="bg-[#101012] p-8 rounded-[3rem] border border-white/5 h-fit space-y-6 sticky top-24 shadow-2xl text-center">
            <h3 className="font-black italic uppercase text-sm">أضف تقييمك</h3>
            <div className="flex gap-2 bg-black/30 p-3 rounded-2xl w-fit mx-auto">
              {[1, 2, 3, 4, 5].map(s => (<Star key={s} size={28} fill={s <= newRating ? "#a855f7" : "none"} className={`cursor-pointer ${s <= newRating ? "text-purple-500" : "text-gray-700"}`} onClick={() => setNewRating(s)} />))}
            </div>
            <textarea placeholder="احكِ لنا عن تجربتك..." value={newComment} onChange={(e) => setNewComment(e.target.value)} className="w-full bg-[#08080a] border border-white/5 p-5 rounded-2xl outline-none focus:border-purple-600 min-h-[120px] text-sm italic" />
            <button onClick={handleSubmitReview} disabled={isSubmittingReview} className="w-full py-4 bg-purple-600 rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-white hover:text-black transition-all">{isSubmittingReview ? <Loader2 className="animate-spin" /> : <><Send size={18}/> نشر التقييم</>}</button>
          </div>

          <div className="lg:col-span-2 space-y-6">
            {reviews.length === 0 ? (
              <div className="bg-[#101012] p-20 rounded-[3rem] border border-white/5 text-center text-gray-500 font-black italic uppercase text-xs tracking-widest">لا توجد مراجعات لهذا المنتج بعد..</div>
            ) : (
              reviews.map((rev) => (
                <div key={rev.id} className="bg-[#101012] p-8 rounded-[2.5rem] border border-white/5 space-y-4 shadow-xl">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-full flex items-center justify-center font-black text-white">{rev.userName ? rev.userName[0].toUpperCase() : 'Z'}</div>
                      <h4 className="font-black italic">{rev.userName}</h4>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex text-yellow-500 gap-0.5 bg-black/20 px-3 py-1 rounded-xl">
                        {[...Array(5)].map((_, i) => <Star key={i} size={10} fill={i < rev.rating ? "currentColor" : "none"} className={i < rev.rating ? "" : "text-gray-800"} />)}
                      </div>
                      {(role === 'admin' || user?.uid === rev.userId) && (
                        <button onClick={() => handleDeleteReview(rev.id)} className="text-red-500 hover:bg-red-500/10 p-2 rounded-lg transition-all"><Trash2 size={16} /></button>
                      )}
                    </div>
                  </div>
                  <p className="text-gray-400 italic text-sm pr-2 leading-relaxed">{rev.comment}</p>
                  <div className="flex gap-4 pt-4 border-t border-white/5">
                    <button onClick={() => handleLikeAction(rev.id, 'like')} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all ${rev.likes?.includes(user?.uid) ? 'bg-purple-600 text-white' : 'bg-white/5 text-gray-500 hover:text-white'}`}><ThumbsUp size={14}/> {rev.likes?.length || 0}</button>
                    <button onClick={() => handleLikeAction(rev.id, 'dislike')} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all ${rev.dislikes?.includes(user?.uid) ? 'bg-red-600 text-white' : 'bg-white/5 text-gray-500 hover:text-white'}`}><ThumbsDown size={14}/> {rev.dislikes?.length || 0}</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
