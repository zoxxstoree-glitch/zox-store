"use client";
import React, { useEffect, useState } from 'react';
import { db } from '../../../../lib/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { useRouter, useParams } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { 
  Loader2, ArrowRight, Trash2, 
  TicketPercent, Package, Image as ImageIcon, ChevronDown, AlignLeft
} from 'lucide-react';

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id;

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, "products", id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setProduct({
            ...data,
            description: data.description || "",       
            inStock: data.inStock !== undefined ? data.inStock : true,
            coupons: data.coupons || [],
            plans: data.plans || []
          });
          setPreview(data.image);
        } else {
          toast.error("المنتج غير موجود");
          router.push('/admin/products');
        }
      } catch (error) { toast.error("خطأ في التحميل"); }
      finally { setLoading(false); }
    };
    fetchProduct();
  }, [id, router]);

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'ww0rhnny'); 
    try {
      const res = await fetch('https://api.cloudinary.com/v1_1/demadbepy/image/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.secure_url) setProduct(prev => ({ ...prev, image: data.secure_url }));
    } catch (err) { toast.error("فشل رفع الصورة"); }
    finally { setUploading(false); }
  };

  const addPlan = () => setProduct({...product, plans: [...product.plans, { name: '', price: '', oldPrice: '', merchantPrice: '' }]});
  const updatePlan = (index, field, value) => {
    const newPlans = [...product.plans];
    newPlans[index][field] = value;
    setProduct({ ...product, plans: newPlans });
  };

  const addCoupon = () => setProduct({...product, coupons: [...product.coupons, { code: '', percent: '', applyTo: 'all', targetPlan: '' }]});
  const updateCoupon = (index, field, value) => {
    const newCoupons = [...product.coupons];
    newCoupons[index][field] = value;
    setProduct({ ...product, coupons: newCoupons });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaveLoading(true);
    try {
      await updateDoc(doc(db, "products", id), product);
      toast.success("تم تحديث كافة البيانات بنجاح! 🔥");
      router.push('/admin/products');
    } catch (error) { toast.error("فشل الحفظ"); }
    finally { setSaveLoading(false); }
  };

  if (loading) return <div className="min-h-screen bg-[#08080a] flex items-center justify-center"><Loader2 className="animate-spin text-purple-600" size={40} /></div>;

  return (
    <div className="min-h-screen bg-[#08080a] text-white p-6 md:p-12 text-right font-sans pb-32" dir="rtl">
      <form onSubmit={handleUpdate} className="max-w-5xl mx-auto space-y-10">
        
        <div className="flex justify-between items-center">
           <h1 className="text-3xl font-black italic uppercase tracking-tighter">تعديل <span className="text-purple-600">المنتج والخصومات</span></h1>
           <button type="button" onClick={() => router.back()} className="text-gray-500 hover:text-white flex items-center gap-2 font-bold italic transition-all"><ArrowRight size={18}/> رجوع</button>
        </div>

        <div className="bg-[#101012] p-8 rounded-[3rem] border border-white/5 space-y-8 shadow-2xl relative overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="flex flex-col items-center group">
                  <div className="relative w-36 h-36 bg-black/40 rounded-[2rem] border-2 border-dashed border-white/10 flex items-center justify-center overflow-hidden mb-4 group-hover:border-purple-600/50 transition-all">
                    <img src={preview} className="w-full h-full object-contain p-3" alt="product" />
                    {uploading && <div className="absolute inset-0 bg-black/60 flex items-center justify-center"><Loader2 className="animate-spin text-purple-500" /></div>}
                  </div>
                  <label className="cursor-pointer text-[10px] font-black text-purple-500 uppercase tracking-widest hover:text-white transition-colors bg-white/5 px-4 py-2 rounded-xl">
                    تغيير الصورة
                    <input type="file" className="hidden" onChange={handleImageChange}/>
                  </label>
              </div>
              <div className="md:col-span-2 space-y-6">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-500 mr-2 uppercase italic tracking-widest flex items-center gap-2">اسم المنتج</label>
                    <input required value={product.name} onChange={(e)=>setProduct({...product, name: e.target.value})} className="w-full bg-black/40 p-4 rounded-2xl border border-white/5 font-bold outline-none focus:border-purple-600 transition-all text-lg"/>
                  </div>
                  
                  <div className="bg-black/20 p-5 rounded-2xl border border-white/5 flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${product.inStock ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}`}>
                          <Package size={20} />
                        </div>
                        <span className="text-xs font-black uppercase tracking-widest text-gray-400">توفر المنتج بالمخزن</span>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" className="sr-only peer" checked={product.inStock} onChange={(e) => setProduct({...product, inStock: e.target.checked})} />
                          <div className="w-11 h-6 bg-gray-700 rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-purple-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all shadow-inner"></div>
                      </label>
                  </div>
              </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-white/5 mt-4">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mr-2 flex items-center gap-2 italic">
              <AlignLeft size={14} className="text-purple-500" /> وصف المنتج ومميزاته
            </label>
            <textarea 
              required 
              rows={5}
              placeholder="اكتب وصفاً مفصلياً للخدمة أو الاشتراك هنا..." 
              value={product.description} 
              onChange={(e)=>setProduct({...product, description: e.target.value})} 
              className="w-full bg-black/40 border border-white/5 p-5 rounded-[2rem] outline-none focus:border-purple-600 transition text-sm leading-relaxed italic font-medium shadow-inner"
            />
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xs font-black text-gray-600 uppercase tracking-[4px] px-2 italic">الباقات المتوفرة (Plans)</h2>
          <div className="grid gap-4">
            {product.plans.map((plan, i) => (
              <div key={i} className="bg-[#101012] p-6 rounded-[2.5rem] border border-white/5 grid grid-cols-1 md:grid-cols-4 gap-4 relative group shadow-xl">
                <button type="button" onClick={()=>setProduct({...product, plans: product.plans.filter((_, idx)=>idx!==i)})} className="absolute top-5 left-5 text-gray-800 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"><Trash2 size={16}/></button>
                <div className="space-y-1"><label className="text-[9px] font-black text-gray-600 uppercase mr-1 italic tracking-widest">اسم الباقة</label><input value={plan.name} onChange={(e)=>updatePlan(i, 'name', e.target.value)} className="w-full bg-black/40 p-4 rounded-2xl border border-white/5 text-sm font-bold outline-none focus:border-purple-600 transition-all"/></div>
                <div className="space-y-1"><label className="text-[9px] font-black text-purple-500 uppercase mr-1 italic tracking-widest">سعر العميل</label><input type="number" value={plan.price} onChange={(e)=>updatePlan(i, 'price', e.target.value)} className="w-full bg-black/40 p-4 rounded-2xl border border-purple-500/20 text-purple-500 font-black outline-none focus:border-purple-600 transition-all"/></div>
                <div className="space-y-1"><label className="text-[9px] font-black text-gray-600 uppercase mr-1 italic tracking-widest">السعر الأصلي</label><input type="number" value={plan.oldPrice} onChange={(e)=>updatePlan(i, 'oldPrice', e.target.value)} className="w-full bg-black/40 p-4 rounded-2xl border border-white/5 text-gray-600 font-bold outline-none focus:border-purple-600 transition-all"/></div>
                <div className="space-y-1"><label className="text-[9px] font-black text-blue-500 uppercase mr-1 italic tracking-widest">سعر التاجر</label><input type="number" value={plan.merchantPrice} onChange={(e)=>updatePlan(i, 'merchantPrice', e.target.value)} className="w-full bg-black/40 p-4 rounded-2xl border border-blue-500/20 text-blue-400 font-black outline-none focus:border-purple-600 transition-all"/></div>
              </div>
            ))}
            <button type="button" onClick={addPlan} className="w-full py-6 border-2 border-dashed border-white/5 rounded-[2.5rem] text-gray-600 font-black text-[10px] hover:border-purple-600 hover:text-purple-600 transition-all uppercase tracking-[2px]">+ إضافة باقة جديدة للمنتج</button>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xs font-black text-gray-600 uppercase tracking-[4px] px-2 italic">أكواد الخصم (Coupons)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {product.coupons.map((coupon, i) => (
              <div key={i} className="bg-[#101012] p-8 rounded-[3rem] border border-white/5 space-y-5 shadow-2xl relative">
                <button type="button" onClick={() => setProduct({...product, coupons: product.coupons.filter((_, idx)=>idx!==i)})} className="absolute top-6 left-6 text-gray-800 hover:text-red-500 transition-all"><Trash2 size={18}/></button>

                <div className="flex gap-4">
                    <div className="flex-1 space-y-1">
                        <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest mr-1">كود الخصم</label>
                        <input placeholder="ZOX20" value={coupon.code} onChange={(e)=>updateCoupon(i, 'code', e.target.value.toUpperCase())} className="w-full bg-black/40 p-4 rounded-2xl border border-white/5 uppercase font-mono text-base tracking-[0.3em] shadow-inner text-center outline-none focus:border-purple-600"/>
                    </div>
                    <div className="w-28 space-y-1">
                        <label className="text-[9px] font-black text-purple-500 uppercase tracking-widest mr-1">الخصم %</label>
                        <input type="number" placeholder="20" value={coupon.percent} onChange={(e)=>updateCoupon(i, 'percent', e.target.value)} className="w-full bg-black/40 p-4 rounded-2xl border border-purple-500/20 text-center font-black text-purple-500 text-xl outline-none"/>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest mr-1 italic">يعمل الكود على:</label>
                    <select 
                        value={coupon.applyTo || 'all'} 
                        onChange={(e) => updateCoupon(i, 'applyTo', e.target.value)}
                        className="w-full bg-[#08080a] border border-white/5 p-4 rounded-2xl text-xs font-black text-white outline-none focus:border-purple-600 transition-all cursor-pointer appearance-none text-center"
                    >
                        <option value="all">كل الباقات المتاحة</option>
                        <option value="specific">باقة محددة فقط</option>
                    </select>
                </div>

                {coupon.applyTo === 'specific' && (
                    <div className="space-y-1 animate-in fade-in slide-in-from-top-2">
                        <label className="text-[9px] font-black text-purple-500 uppercase tracking-widest mr-1 italic tracking-widest">حدد الباقة المستهدفة:</label>
                        <div className="relative">
                          <select 
                              value={coupon.targetPlan || ''} 
                              onChange={(e) => updateCoupon(i, 'targetPlan', e.target.value)}
                              className="w-full bg-[#08080a] border border-purple-600/30 p-4 rounded-2xl text-xs font-black text-white outline-none appearance-none cursor-pointer text-center"
                          >
                              <option value="">-- اختر من القائمة --</option>
                              {product.plans.map((p, idx) => (
                                  <option key={idx} value={p.name}>{p.name}</option>
                              ))}
                          </select>
                          <ChevronDown size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-500 pointer-events-none" />
                        </div>
                    </div>
                )}
              </div>
            ))}
            <button type="button" onClick={addCoupon} className="py-14 border-2 border-dashed border-white/5 rounded-[3.5rem] text-gray-600 font-black text-[10px] hover:border-purple-600 hover:text-purple-600 transition-all uppercase tracking-[4px] shadow-inner">+ إضافة كوبون جديد لهذا المنتج</button>
          </div>
        </div>

        <button type="submit" disabled={saveLoading || uploading} className="w-full bg-white text-black py-8 rounded-[3.5rem] font-black text-2xl hover:bg-purple-600 hover:text-white transition-all shadow-2xl active:scale-95 disabled:opacity-50">
          {saveLoading ? <Loader2 className="animate-spin mx-auto text-black" /> : "حفظ التغييرات ونشر المنتج "}
        </button>

      </form>
    </div>
  );
}
