"use client";
import React, { useState } from 'react';
import { db } from '../../../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { 
  Loader2, Plus, Trash2, Save, 
  ArrowRight, Image as ImageIcon, Tag, Edit3, AlignLeft 
} from 'lucide-react';

export default function AddProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [isCustomCategory, setIsCustomCategory] = useState(false);

  const [product, setProduct] = useState({
    name: '', 
    image: '', 
    description: '',
    category: 'تصميم',
    coupons: [{ code: '', percent: '', targetPlan: 'all' }],
    plans: [{ name: '', price: '', oldPrice: '', merchantPrice: '' }]
  });

  const defaultCategories = ["تصميم", "مكتبة", "ذكاء اصطناعي", "حماية", "فيديو"];

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'ww0rhnny'); 
    try {
      const res = await fetch('https://api.cloudinary.com/v1_1/demadbepy/image/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.secure_url) {
        setProduct(prev => ({ ...prev, image: data.secure_url }));
        toast.success("تم رفع الصورة بنجاح ✅");
      }
    } catch (err) { toast.error("فشل الرفع"); }
    finally { setUploading(false); }
  };

  const addPlan = () => setProduct({...product, plans: [...product.plans, { name: '', price: '', oldPrice: '', merchantPrice: '' }]});
  const removePlan = (i) => setProduct({...product, plans: product.plans.filter((_, idx) => idx !== i)});
  const updatePlan = (i, f, v) => {
    const newPlans = [...product.plans];
    newPlans[i][f] = v;
    setProduct({...product, plans: newPlans});
  };

  const addCoupon = () => setProduct({...product, coupons: [...product.coupons, { code: '', percent: '', targetPlan: 'all' }]});
  const removeCoupon = (i) => setProduct({...product, coupons: product.coupons.filter((_, idx) => idx !== i)});
  const updateCoupon = (i, f, v) => {
    const newCoupons = [...product.coupons];
    newCoupons[i][f] = v;
    setProduct({...product, coupons: newCoupons});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!product.image) return toast.error("ارفع صورة أولاً");
    if (!product.description.trim()) return toast.error("يرجى إضافة وصف للمنتج");
    if (product.plans.some(p => !p.name)) return toast.error("تأكد من كتابة أسماء كل الباقات");
    
    setLoading(true);
    try {
      await addDoc(collection(db, "products"), { ...product, createdAt: serverTimestamp() });
      toast.success("تم النشر بنجاح! 🚀");
      router.push('/admin/products');
    } catch (err) { toast.error("خطأ في الحفظ"); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-[#08080a] text-white p-6 md:p-12 text-right font-sans" dir="rtl">
      <form onSubmit={handleSubmit} className="max-w-5xl mx-auto space-y-10">
        <h1 className="text-4xl font-black italic uppercase tracking-tighter">إضافة <span className="text-purple-600">منتج جديد</span></h1>

        <div className="bg-[#101012] p-8 rounded-[2.5rem] border border-white/5 space-y-8 shadow-2xl">
          <div className="flex flex-col items-center border-2 border-dashed border-white/10 p-10 rounded-[2rem] bg-black/20 group hover:border-purple-600/50 transition-all duration-500">
            {preview ? <img src={preview} className="max-h-48 rounded-xl mb-4 shadow-2xl" /> : <ImageIcon size={48} className="text-gray-800 mb-4" />}
            <label className="cursor-pointer bg-white text-black px-8 py-3 rounded-2xl font-black text-sm hover:bg-purple-600 hover:text-white transition-all shadow-xl">
              {uploading ? "جاري الرفع..." : "ارفع صورة المنتج"}
              <input type="file" className="hidden" onChange={handleImageUpload} />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
               <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mr-2">اسم المنتج</label>
               <input required placeholder="اكتب اسم المنتج هنا" value={product.name} onChange={(e)=>setProduct({...product, name: e.target.value})} className="w-full bg-black/40 border border-white/5 p-4 rounded-2xl outline-none focus:border-purple-600 transition font-bold" />
            </div>

            <div className="space-y-2">
               <div className="flex justify-between items-center px-2">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">تصنيف المنتج</label>
                  <button type="button" onClick={() => { setIsCustomCategory(!isCustomCategory); setProduct({...product, category: ''}); }} className="text-[9px] font-black text-purple-500 underline uppercase">
                    {isCustomCategory ? "اختر من القائمة" : "إضافة تصنيف جديد +"}
                  </button>
               </div>
               {isCustomCategory ? (
                 <input required placeholder="اكتب التصنيف الجديد هنا" value={product.category} onChange={(e)=>setProduct({...product, category: e.target.value})} className="w-full bg-black/40 border border-purple-600/30 p-4 rounded-2xl outline-none focus:border-purple-600 transition animate-in fade-in zoom-in-95" />
               ) : (
                 <select value={product.category} onChange={(e)=>setProduct({...product, category: e.target.value})} className="w-full bg-black/40 border border-white/5 p-4 rounded-2xl outline-none focus:border-purple-600 transition text-white">
                   {defaultCategories.map(cat => <option key={cat} value={cat} className="bg-[#101012]">{cat}</option>)}
                 </select>
               )}
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mr-2 flex items-center gap-2">
              <AlignLeft size={12} className="text-purple-500" /> وصف المنتج
            </label>
            <textarea 
              required 
              rows={4}
              placeholder="اكتب وصفاً تفصيلياً للمنتج ومميزاته هنا..." 
              value={product.description} 
              onChange={(e)=>setProduct({...product, description: e.target.value})} 
              className="w-full bg-black/40 border border-white/5 p-5 rounded-[2rem] outline-none focus:border-purple-600 transition text-sm leading-relaxed italic font-medium"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center px-4">
            <h2 className="text-sm font-black text-gray-400 tracking-widest uppercase">أكواد الخصم (Coupons)</h2>
            <button type="button" onClick={addCoupon} className="text-xs bg-purple-600/10 text-purple-500 px-4 py-2 rounded-xl border border-purple-500/20 hover:bg-purple-600 hover:text-white transition-all">+ إضافة كود</button>
          </div>
          {product.coupons.map((c, i) => (
            <div key={i} className="bg-[#101012] p-6 rounded-3xl border border-white/5 grid grid-cols-1 md:grid-cols-4 gap-4 items-center shadow-lg relative">
              <input placeholder="الكود (ZOX10)" value={c.code} onChange={(e)=>updateCoupon(i, 'code', e.target.value.toUpperCase())} className="bg-black/20 p-4 rounded-xl border border-white/5 outline-none font-mono text-center" />
              <input type="number" placeholder="الخصم %" value={c.percent} onChange={(e)=>updateCoupon(i, 'percent', e.target.value)} className="bg-black/20 p-4 rounded-xl border border-white/5 outline-none text-center font-bold text-purple-500" />
              
              <select 
                value={c.targetPlan} 
                onChange={(e) => updateCoupon(i, 'targetPlan', e.target.value)}
                className="bg-black/20 p-4 rounded-xl border border-white/5 outline-none text-xs font-bold text-gray-400"
              >
                <option value="all">كل الباقات</option>
                {product.plans.map((p, idx) => (
                  p.name && <option key={idx} value={p.name}>باقة: {p.name}</option>
                ))}
              </select>

              <button type="button" onClick={()=>removeCoupon(i)} className="text-red-500 flex justify-center hover:bg-red-500/10 p-2 rounded-lg"><Trash2 size={20}/></button>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center px-4">
            <h2 className="text-sm font-black text-gray-400 tracking-widest uppercase italic">الباقات والأسعار (Plans)</h2>
            <button type="button" onClick={addPlan} className="text-xs bg-white/5 text-white px-4 py-2 rounded-xl border border-white/5 hover:bg-white/10 transition-all">+ إضافة باقة</button>
          </div>
          {product.plans.map((plan, i) => (
            <div key={i} className="bg-[#101012] p-6 rounded-[2.5rem] border border-white/5 grid grid-cols-1 md:grid-cols-4 gap-4 relative shadow-2xl group">
              <button type="button" onClick={()=>removePlan(i)} className="absolute top-4 left-4 text-gray-700 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={16}/></button>
              
              <div className="space-y-1">
                <label className="text-[9px] font-black text-gray-600 uppercase mr-1 italic">اسم الباقة</label>
                <input placeholder="مثلاً: شهر" value={plan.name} onChange={(e)=>updatePlan(i, 'name', e.target.value)} className="w-full bg-black/20 p-3 rounded-xl border border-white/5 outline-none font-bold" />
              </div>
              
              <div className="space-y-1">
                <label className="text-[9px] font-black text-purple-500 uppercase mr-1 italic">سعر العميل</label>
                <input type="number" placeholder="100" value={plan.price} onChange={(e)=>updatePlan(i, 'price', e.target.value)} className="w-full bg-black/20 p-3 rounded-xl border border-purple-500/20 text-purple-500 font-black outline-none" />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-black text-yellow-500 uppercase mr-1 italic">قبل الخصم</label>
                <input type="number" placeholder="150" value={plan.oldPrice} onChange={(e)=>updatePlan(i, 'oldPrice', e.target.value)} className="w-full bg-black/20 p-3 rounded-xl border border-yellow-500/20 text-yellow-500 font-bold outline-none" />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-black text-blue-500 uppercase mr-1 italic">سعر التاجر</label>
                <input type="number" placeholder="80" value={plan.merchantPrice} onChange={(e)=>updatePlan(i, 'merchantPrice', e.target.value)} className="w-full bg-black/20 p-3 rounded-xl border border-blue-500/20 text-blue-400 font-black outline-none" />
              </div>
            </div>
          ))}
        </div>

        <button type="submit" disabled={loading || uploading} className="w-full bg-white text-black py-7 rounded-[3rem] font-black text-2xl hover:bg-purple-600 hover:text-white transition-all shadow-[0_20px_50px_rgba(139,92,246,0.15)] active:scale-95 disabled:opacity-50">
          {loading ? <Loader2 className="animate-spin mx-auto text-black" /> : "نشر المنتج في المتجر "}
        </button>
      </form>
    </div>
  );
}
