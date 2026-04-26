"use client";
import { useState, useEffect } from 'react';
import { db } from '../../../lib/firebase'; 
import { collection, onSnapshot, query, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { useAuth } from '../../../context/AuthContext'; 
import Link from 'next/link';
import { 
  Plus, Edit3, Trash2, LayoutDashboard, 
  Package, Loader2 
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { role } = useAuth();

  useEffect(() => {
    const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setProducts(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm("هل أنت متأكد من حذف هذا المنتج نهائياً؟")) {
      try {
        await deleteDoc(doc(db, "products", id));
        toast.success("تم حذف المنتج بنجاح");
      } catch (err) {
        toast.error("حدث خطأ أثناء الحذف");
      }
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#08080a] flex items-center justify-center text-white">
      <Loader2 className="animate-spin text-purple-600" size={40} />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#08080a] text-white p-6 md:p-12 font-sans" dir="rtl">
      <div className="max-w-7xl mx-auto">
        
        <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-purple-600/10 rounded-[2rem] text-purple-500">
              <LayoutDashboard size={32} />
            </div>
            <div>
              <h1 className="text-4xl font-black italic uppercase tracking-tighter">Admin <span className="text-purple-600">Panel</span></h1>
              <p className="text-gray-600 text-[10px] font-black uppercase tracking-[0.3em]">التحكم في منتجات ZOX STORE</p>
            </div>
          </div>

          <Link 
            href="/admin/add-product"
            className="bg-white text-black px-8 py-4 rounded-2xl font-black flex items-center gap-2 hover:bg-purple-600 hover:text-white transition-all shadow-xl active:scale-95"
          >
            <Plus size={20} /> إضافة منتج جديد
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((product) => (
            <div key={product.id} className="bg-[#101012] border border-white/5 p-6 rounded-[2.5rem] relative overflow-hidden group shadow-2xl">
              
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-black rounded-2xl overflow-hidden border border-white/5 p-2">
                  <img src={product.image} alt="" className="w-full h-full object-contain" />
                </div>
                <div>
                  <h3 className="font-black text-xl italic uppercase truncate max-w-[150px]">{product.name}</h3>
                  <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">{product.category || 'بدون تصنيف'}</p>
                </div>
              </div>

              <div className="bg-black/30 rounded-3xl p-5 mb-6 border border-white/5 relative">
                <div className="flex justify-between items-center">
                   <span className="text-[10px] font-black text-gray-600 uppercase">السعر الأساسي</span>
                   <span className="text-2xl font-black italic text-white">
                      {product.plans?.[0]?.price || 0} 
                      <span className="text-[10px] text-purple-600 mr-1 italic uppercase font-sans">EGP</span>
                   </span>
                </div>
                {product.plans?.[0]?.oldPrice > product.plans?.[0]?.price && (
                  <div className="absolute -top-2 left-4 bg-yellow-500 text-black text-[8px] font-black px-2 py-0.5 rounded-full uppercase">
                    Sale Active
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Link 
                  href={`/admin/edit-product/${product.id}`}
                  className="flex flex-col items-center justify-center gap-2 bg-yellow-500/5 border border-yellow-500/10 p-4 rounded-[1.5rem] text-yellow-500 hover:bg-yellow-500 hover:text-black transition-all group"
                >
                  <Edit3 size={20} className="group-hover:scale-110 transition" />
                  <span className="text-[10px] font-black uppercase">تعديل</span>
                </Link>

                <button 
                  onClick={() => handleDelete(product.id)}
                  className="flex flex-col items-center justify-center gap-2 bg-red-500/5 border border-red-500/10 p-4 rounded-[1.5rem] text-red-500 hover:bg-red-500 hover:text-white transition-all group"
                >
                  <Trash2 size={20} className="group-hover:scale-110 transition" />
                  <span className="text-[10px] font-black uppercase">حذف</span>
                </button>
              </div>

            </div>
          ))}
        </div>

        {products.length === 0 && (
          <div className="text-center py-24 bg-[#101012] rounded-[3rem] border border-dashed border-white/5">
            <Package className="mx-auto text-gray-800 mb-4" size={48} />
            <p className="text-gray-500 font-bold">مفيش منتجات حالياً..</p>
          </div>
        )}

      </div>
    </div>
  );
}
