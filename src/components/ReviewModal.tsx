import React, { useState } from 'react';
import { Star, X, CheckCircle2, ShieldCheck, Heart } from 'lucide-react';
import { Order } from '../types';

interface ReviewModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmitReview: (orderId: string, rating: number, comment: string) => void;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({
  order,
  isOpen,
  onClose,
  onSubmitReview
}) => {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!isOpen || !order) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitReview(order.id, rating, comment);
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      onClose();
    }, 1400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-amber-500 to-amber-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 fill-white" />
            <h3 className="text-sm font-bold">Ulasan Transaksi COD Selesai</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-white hover:bg-white/20 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSubmitted ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-base font-bold text-slate-900">
              Terima Kasih Atas Ulasan Anda!
            </h4>
            <p className="text-xs text-slate-500">
              Ulasan Anda membantu menjaga reputasi dan kepercayaan warga civitas Universitas Pamulang.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
            
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center gap-3">
              <img
                src={order.seller.avatar}
                alt={order.seller.name}
                className="w-10 h-10 rounded-xl object-cover ring-2 ring-amber-400/30"
              />
              <div className="min-w-0">
                <span className="text-[10px] text-slate-500 block">Penjual:</span>
                <span className="font-bold text-slate-900 truncate block">
                  {order.seller.name}
                </span>
                <span className="text-[10px] text-blue-700 font-mono">
                  {order.seller.faculty} • {order.seller.identifierNumber}
                </span>
              </div>
            </div>

            {/* Star Rating Input */}
            <div className="text-center space-y-2 py-2">
              <span className="font-bold text-slate-700 block">
                Berapa bintang untuk kelancaran COD dan kondisi barang?
              </span>
              <div className="flex justify-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                    className="p-1 text-amber-400 hover:scale-110 transition-transform cursor-pointer"
                  >
                    <Star
                      className={`w-8 h-8 ${
                        (hoverRating || rating) >= star
                          ? 'fill-amber-400 text-amber-500'
                          : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <span className="text-xs font-extrabold text-amber-600 block">
                {rating === 5 ? 'Sangat Memuaskan! ⭐⭐⭐⭐⭐' : rating === 4 ? 'Bagus & Sesuai ⭐⭐⭐⭐' : rating === 3 ? 'Cukup Baik ⭐⭐⭐' : 'Kurang Sesuai'}
              </span>
            </div>

            {/* Comment Area */}
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Kesan & Pengalaman COD di Kampus:
              </label>
              <textarea
                rows={3}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Contoh: Penjual ramah, tepat waktu di Lobi Viktor, dan kondisi barang masih sangat mulus seperti deskripsi!"
                className="w-full text-xs p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-slate-300 rounded-xl text-slate-700 font-semibold cursor-pointer"
              >
                Nanti Saja
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 text-slate-950 font-bold rounded-xl shadow-md cursor-pointer flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Kirim Ulasan Civitas</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
