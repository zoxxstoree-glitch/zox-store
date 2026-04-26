"use client";
import React, { useState, useEffect } from 'react';
import { db } from '../../../lib/firebase';
import { 
  collection, addDoc, serverTimestamp, onSnapshot, 
  query, orderBy, deleteDoc, doc 
} from 'firebase/firestore';
import { toast } from 'react-hot-toast';
import { 
  Plus, Image as ImageIcon, Loader2, Trash2, 
  Link as LinkIcon, User, MessageSquare, Settings  
} from 'lucide-react';

export default function AdminProofs() {
  const [uploading, setUploading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [type, setType] = useState('feedback'); 
  const [name, setName] = useState('');
  const [link, setLink] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [preview, setPreview] = useState(null);
  const [allProofs, setAllProofs] = useState([]);

  useEffect(() => {
    const q = query(collection(db, "proofs"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setAllProofs(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoadingData(false);
    }, (error) => {
      console.error("Firestore Error:", error);
      setLoadingData(false);
    });
    return () => unsub();
  }, []);

  const handleImageSelect = async (e) => {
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
      if (data.secure_url) {
        setImageUrl(data.secure_url);
        toast.success("تم تجهيز الصورة بنجاح ✅");
      }
    } catch (err) {
      toast.error("فشل رفع الصورة للموقع");
    } finally {
      setUploading(false);
    }
  };

  const handlePublish = async () => {
    if (!imageUrl) return toast.error("يرجى اختيار صورة أولاً");
    if (type === 'partner' && !name) return toast.error("يرجى كتابة اسم شريك النجاح");

    setUploading(true);
    try {
      await addDoc(collection(db, "proofs"), {
        image: imageUrl,
        type: type,
        name: type === 'partner' ? name : '',
        link: type === 'partner' ? link : '',
        createdAt: serverTimestamp()
      });
      
      toast.success("تم النشر في صفحة الإثباتات! 🔥");
      
      setName('');
      setLink('');
      setPreview(null);
      setImageUrl('');
    } catch (err) {
      toast.error("حدث خطأ أثناء النشر");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("هل أنت متأكد من حذف هذا المنشور نهائياً؟")) return;
    try {
      await deleteDoc(doc(db, "proofs", id));
      toast.success("تم الحذف بنجاح ✅");
    } catch (e) {
      toast.error("فشل الحذف");
    }
  };

  return (
    <div className="min-h-screen bg-[#08080a] text-white p-6 md:p-12 font-sans pt-24" dir="rtl">
      <div className="max-w-4xl mx-auto space-y-12">
        
        <header className="text-right space-y-2">
          <h1 className="text-4xl font-black italic uppercase tracking-tighter">إدارة <span className="text-purple-600">الإثباتات</span></h1>
          <p className="text-gray-500 font-bold italic text-sm">أضف صور المشاهير وسكرينات الثقة لزيادة مبيعات ZOX</p>
        </header>

        <div className="bg-[#101012] p-8 rounded-[3rem] border border-white/5 space-y-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-32 h-32 bg-purple-600/10 blur-[80px] pointer-events-none"></div>
          
          <div className="flex gap-4 p-2 bg-black/40 rounded-[2rem] border border-white/5 relative z-10">
            <button onClick={() => setType('partner')} className={`flex-1 py-4 rounded-[1.5rem] font-black italic transition-all flex items-center justify-center gap-2 ${type === 'partner' ? 'bg-purple-600 text-white shadow-lg scale-[1.02]' : 'text-gray-500 hover:text-white'}`}>
              <User size={18}/> شريك نجاح
            </button>
            <button onClick={() => setType('feedback')} className={`flex-1 py-4 rounded-[1.5rem] font-black italic transition-all flex items-center justify-center gap-2 ${type === 'feedback' ? 'bg-purple-600 text-white shadow-lg scale-[1.02]' : 'text-gray-500 hover:text-white'}`}>
              <MessageSquare size={18}/> تجربة عميل
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start relative z-10">
            <label className="relative flex flex-col items-center justify-center border-2 border-dashed border-white/10 aspect-video rounded-[2.5rem] cursor-pointer hover:border-purple-600/50 transition-all bg-black/20 overflow-hidden group">
              {preview ? (
                <>
                  <img src={preview} className="w-full h-full object-cover opacity-60 group-hover:opacity-40 transition-opacity" />
                  <div className="absolute inset-0 flex items-center justify-center font-black italic text-xs uppercase tracking-widest text-white opacity-0 group-hover:opacity-100 transition-opacity">تغيير الصورة</div>
                </>
              ) : (
                <div className="text-center">
                  <ImageIcon size={48} className="text-gray-800 mx-auto mb-2" />
                  <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest">اضغط لاختيار صورة</span>
                </div>
              )}
              <input type="file" className="hidden" onChange={handleImageSelect} disabled={uploading} />
              {uploading && <div className="absolute inset-0 bg-black/60 flex items-center justify-center"><Loader2 className="animate-spin text-purple-500" /></div>}
            </label>

            <div className="space-y-4">
              {type === 'partner' && (
                <>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-gray-600 uppercase mr-2 tracking-widest">اسم شريك النجاح</label>
                    <input placeholder="" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-black/40 border border-white/5 p-4 rounded-2xl outline-none focus:border-purple-600 transition font-bold" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-gray-600 uppercase mr-2 tracking-widest italic">رابط الحساب (تيك توك / انستا)</label>
                    <div className="relative">
                      <input dir="ltr" placeholder="https://..." value={link} onChange={(e) => setLink(e.target.value)} className="w-full bg-black/40 border border-white/5 p-4 pl-12 rounded-2xl outline-none focus:border-purple-600 transition font-bold text-xs" />
                      <LinkIcon size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-700" />
                    </div>
                  </div>
                </>
              )}
              


              <button 
                type="button"
                onClick={handlePublish}
                disabled={uploading || !imageUrl}
                className="w-full py-5 bg-white text-black rounded-2xl font-black text-lg hover:bg-purple-600 hover:text-white transition-all shadow-[0_20px_50px_rgba(255,255,255,0.1)] disabled:opacity-50 active:scale-95 flex items-center justify-center gap-3 italic"
              >
                {uploading ? <Loader2 className="animate-spin" /> : <><Plus size={20}/> انشر الآن</>}
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6 pt-10">
          <h2 className="text-xl font-black italic uppercase flex items-center gap-3">
             <Settings className="text-purple-500" size={24} /> التحكم في المنشورات
          </h2>

          {loadingData ? (
            <div className="flex flex-col items-center py-20 gap-4">
              <Loader2 className="animate-spin text-purple-600" size={32} />
              <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest">جاري جلب البيانات من السيرفر...</p>
            </div>
          ) : allProofs.length === 0 ? (
            <div className="text-center py-20 bg-[#101012] rounded-[3rem] border border-white/5">
               <p className="text-gray-600 font-bold italic uppercase text-xs">لا يوجد منشورات حالياً</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {allProofs.map((proof) => (
                <div key={proof.id} className="bg-[#101012] border border-white/5 rounded-[2.5rem] overflow-hidden group relative hover:border-purple-600/30 transition-all shadow-xl">
                  <img src={proof.image} className="w-full h-44 object-cover opacity-70 group-hover:opacity-100 transition-opacity" alt="proof" />
                  
                  <div className="p-5 flex justify-between items-center bg-black/20">
                    <div>
                      <p className="text-[9px] font-black text-purple-500 uppercase italic tracking-widest mb-1">
                        {proof.type === 'partner' ? 'شريك نجاح' : 'تجربة عميل'}
                      </p>
                      {proof.name && <h4 className="text-xs font-black italic truncate max-w-[140px] uppercase tracking-tighter">{proof.name}</h4>}
                    </div>
                    
                    <button 
                      onClick={() => handleDelete(proof.id)} 
                      className="bg-red-500/10 text-red-500 p-2.5 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-lg active:scale-90"
                      title="حذف نهائي"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
