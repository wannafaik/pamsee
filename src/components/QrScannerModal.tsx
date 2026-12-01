import React, { useState, useEffect } from 'react';
import { Camera, X, CheckCircle2, Scan, Sparkles } from 'lucide-react';

interface QrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  expectedOtp: string;
  onScanSuccess: (otp: string) => void;
}

export const QrScannerModal: React.FC<QrScannerModalProps> = ({
  isOpen,
  onClose,
  expectedOtp,
  onScanSuccess
}) => {
  const [isScanning, setIsScanning] = useState(true);
  const [scannedCode, setScannedCode] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setIsScanning(true);
      setScannedCode(null);

      // Simulate camera scanning delay
      const timer = setTimeout(() => {
        setScannedCode(expectedOtp);
        setIsScanning(false);
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [isOpen, expectedOtp]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="bg-slate-900 w-full max-w-sm rounded-3xl border border-slate-700 shadow-2xl overflow-hidden flex flex-col text-white">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold text-white">
              Scanner QR Serah Terima COD
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Viewfinder Area */}
        <div className="p-6 flex flex-col items-center justify-center space-y-4">
          <div className="relative w-64 h-64 bg-slate-950 rounded-2xl border-2 border-slate-700 overflow-hidden flex items-center justify-center">
            
            {/* Camera View Overlay */}
            <div className="absolute inset-0 bg-radial from-transparent via-slate-950/40 to-slate-950/90 pointer-events-none" />

            {/* Corner guide markers */}
            <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-amber-400" />
            <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-amber-400" />
            <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-amber-400" />
            <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-amber-400" />

            {/* Scanning line animation */}
            {isScanning ? (
              <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 h-0.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent shadow-lg shadow-amber-400 animate-pulse" />
            ) : (
              <div className="flex flex-col items-center gap-2 z-10 animate-scale-in">
                <div className="w-14 h-14 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-emerald-400">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <span className="text-xs font-bold text-emerald-400">QR Tervalidasi!</span>
                <span className="font-mono text-lg font-black tracking-widest text-white">
                  OTP: {scannedCode}
                </span>
              </div>
            )}

            <div className="text-[11px] text-slate-400 text-center px-4 z-10">
              {isScanning ? 'Arahkan kamera ke layar HP pembeli...' : 'Memproses pencairan escrow...'}
            </div>
          </div>

          <p className="text-[11px] text-slate-400 text-center max-w-xs leading-relaxed">
            Kamera otomatis mendeteksi QR serah terima pembeli untuk memvalidasi fisik barang yang sesuai di kampus.
          </p>

          {!isScanning && (
            <button
              onClick={() => {
                if (scannedCode) {
                  onScanSuccess(scannedCode);
                  onClose();
                }
              }}
              className="w-full py-2.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 fill-slate-950" />
              <span>Lepaskan Saldo Escrow Sekarang</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
