"use client";
import React, { useEffect, useState } from 'react';
import { db } from '../../lib/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { CheckCircle2, Loader2, Sparkles, Link as LinkIcon } from 'lucide-react';

export default function ProofsPage() {
  const [partners, setPartners] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "proofs"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      const allData = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPartners(allData.filter(i => i.type === 'partner'));
      setFeedbacks(allData.filter(i => i.type === 'feedback'));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  if (loading) return (
    <div className="min-h-screen bg-[#08080a] flex items-center justify-center">
      <Loader2 className="animate-spin text-purple-500" size={50} />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#08080a] text-white font-sans pb-20 pt-32 relative overflow-hidden" dir="rtl">
      
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-purple-600/10 blur-[150px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-purple-900/10 blur-[150px] rounded-full pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
       <section className="flex flex-col items-center justify-center text-center mb-32 w-full">
  <div className="flex items-center justify-center gap-3 mb-6 w-full">
    <Sparkles className="text-purple-500 animate-pulse hidden md:block" size={28} />
    <h1 className="text-5xl md:text-8xl font-black italic uppercase tracking-tighter leading-none flex items-center gap-3">
      شركاء <span className="text-purple-500 drop-shadow-[0_0_30px_rgba(168,85,247,0.5)]">النجاح</span>
    </h1>
  </div>

  <p className="text-gray-500 font-bold italic mb-20 tracking-widest uppercase text-[10px] md:text-xs max-w-2xl mx-auto">
    نفتخر بثقة أكبر صناع المحتوى والمشاهير في خدمات ZOX
  </p>
          
          <div className="flex flex-wrap justify-center gap-12 md:gap-20">
            {partners.map(p => (
              <div 
                key={p.id} 
                onClick={() => p.link && window.open(p.link, '_blank')}
                className={`group flex flex-col items-center gap-5 transition-all duration-500 ${p.link ? 'cursor-pointer hover:scale-110' : ''}`}
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-purple-600 rounded-full blur-2xl opacity-0 group-hover:opacity-40 transition-all duration-500"></div>
                  
                  <div className="relative w-32 h-32 md:w-44 md:h-44 rounded-full p-1.5 bg-gradient-to-b from-purple-500/50 to-transparent shadow-2xl">
                    <div className="w-full h-full rounded-full overflow-hidden border-[6px] border-[#08080a] bg-[#101012]">
                      <img src={p.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={p.name} />
                    </div>
                    
                    <div className="absolute bottom-2 right-2 md:bottom-3 md:right-3 z-30">
                      <div className="bg-[#0095f6] text-white p-1.5 md:p-2 rounded-full border-[4px] border-[#08080a] shadow-xl flex items-center justify-center animate-in zoom-in duration-500">
                        <CheckCircle2 size={18} fill="white" className="text-[#0095f6]" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="text-center">
                  <h3 className="font-black italic text-lg md:text-2xl tracking-tighter group-hover:text-purple-400 transition-colors uppercase flex items-center justify-center gap-2">
                    {p.name}
                  </h3>
                  {p.link && (
                    <div className="flex items-center justify-center gap-1.5 mt-2 text-[9px] text-purple-500 font-black tracking-[0.2em] uppercase opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
                      <LinkIcon size={10} /> Visit Profile
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="text-center">
          <div className="inline-block px-8 py-3 bg-purple-600/10 border border-purple-500/20 rounded-full mb-8">
            <span className="text-purple-500 font-black italic text-[11px] uppercase tracking-[0.4em]">Success Stories</span>
          </div>
          <h2 className="text-4xl md:text-7xl font-black italic uppercase tracking-tighter mb-20">
            خلي عملاءنا <span className="text-purple-500">يحكولك</span>
          </h2>
          
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-8 space-y-8 px-2 md:px-0">
            {feedbacks.map(f => (
              <div 
                key={f.id} 
                className="break-inside-avoid relative bg-[#101012] border border-white/5 rounded-[3rem] overflow-hidden shadow-[0_30px_60px_rgba(0,0,0,0.6)] hover:border-purple-600/50 hover:shadow-purple-600/20 transition-all duration-700 group"
              >
                <div className="absolute inset-0 bg-gradient-to-t from-purple-900/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
                
                <img 
                  src={f.image} 
                  className="w-full h-auto object-cover transition-all duration-1000 group-hover:scale-110 group-hover:rotate-1" 
                  alt="Zox Store Feedback" 
                />
                
                <div className="absolute top-6 left-6 p-2.5 bg-black/60 backdrop-blur-xl rounded-2xl opacity-0 group-hover:opacity-100 transition-all border border-white/10 transform -translate-x-4 group-hover:translate-x-0">
                  <CheckCircle2 size={16} className="text-purple-500" />
                </div>
              </div>
            ))}
          </div>
        </section>

        <footer className="mt-40 text-center relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-[2px] bg-gradient-to-r from-transparent via-purple-600 to-transparent"></div>
          <p className="pt-10 text-gray-700 font-black italic text-[10px] md:text-xs uppercase tracking-[0.6em]">
            ZOX STORE &copy; 2026 &bull; SECURED & VERIFIED
          </p>
        </footer>

      </div>
    </div>
  );
}
