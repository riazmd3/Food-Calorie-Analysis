import { motion } from 'framer-motion';
import { Camera, Upload, Loader2 } from 'lucide-react';
import { useState, useRef } from 'react';
import type { NutritionData } from '../types';

interface FoodScannerProps {
  onResult: (data: NutritionData) => void;
}

const availableFoods = [
  'Apple',
  'Chapathi',
  'Chicken Gravy',
  'Fries',
  'Idli',
  'Pizza',
  'Rice',
  'Soda',
  'Tomato',
  'Vada',
  'Banana',
  'Burger',
];

export default function FoodScanner({ onResult }: FoodScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
        void uploadAndPredict(file);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadAndPredict = async (file: File) => {
    setError(null);
    setIsScanning(true);
    try {
      const apiBase = import.meta.env.VITE_API_BASE_URL as string | undefined;
      if (!apiBase) {
        throw new Error('VITE_API_BASE_URL not set');
      }
      const form = new FormData();
      form.append('file', file);
      const res = await fetch(`${apiBase}/predict-image`, {
        method: 'POST',
        body: form,
      });
      if (!res.ok) {
        const payload = await res.json().catch(() => ({ detail: 'Prediction failed' }));
        throw new Error(payload.detail || 'Prediction failed');
      }
      const data = (await res.json()) as NutritionData;
      onResult(data);
    } catch (err: any) {
      setError(err?.message || 'Something went wrong');
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-pink-900 to-orange-950 flex items-center justify-center px-6 relative overflow-hidden">
      <div className="absolute inset-0">
        <motion.div
          animate={{
            y: [0, -30, 0],
            rotate: [0, 10, -10, 0],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute top-20 left-20"
        >
          <Camera className="w-16 h-16 text-purple-400/20" />
        </motion.div>
        <motion.div
          animate={{
            y: [0, 40, 0],
            rotate: [0, -10, 10, 0],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1,
          }}
          className="absolute bottom-32 right-32"
        >
          <Camera className="w-20 h-20 text-pink-400/20" />
        </motion.div>
        <motion.div
          animate={{
            y: [0, -20, 0],
            x: [0, 20, 0],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2,
          }}
          className="absolute top-1/2 right-20"
        >
          <Camera className="w-12 h-12 text-orange-400/20" />
        </motion.div>
      </div>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl"
      >
        <div className="text-center mb-8">
          <motion.h2
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-4xl font-bold text-white mb-2"
          >
            Scan Your Food
          </motion.h2>
          <motion.p
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-purple-200/60"
          >
            Upload or capture a photo
          </motion.p>
        </div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8 shadow-2xl"
        >
          {!preview ? (
            <div className="space-y-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-16 border-2 border-dashed border-purple-500/30 rounded-2xl hover:border-purple-500/60 transition-all group relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <Upload className="w-16 h-16 text-purple-400 mx-auto mb-4 group-hover:scale-110 transition-transform relative z-10" />
                <p className="text-white font-medium text-lg relative z-10">Upload Food Image</p>
                <p className="text-purple-200/40 text-sm mt-2 relative z-10">Click to browse</p>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-6 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl shadow-xl hover:shadow-purple-500/50 transition-all flex items-center justify-center gap-3"
              >
                <Camera className="w-6 h-6" />
                Capture Photo
              </motion.button>
            </div>
          ) : (
            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative rounded-2xl overflow-hidden"
              >
                <img src={preview} alt="Food preview" className="w-full h-80 object-cover" />
                {isScanning && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <div className="text-center">
                      <Loader2 className="w-12 h-12 text-purple-400 animate-spin mx-auto mb-4" />
                      <p className="text-white font-medium">Analyzing food...</p>
                      <div className="mt-4 w-48 h-1 bg-white/10 rounded-full overflow-hidden mx-auto">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: '100%' }}
                          transition={{ duration: 2 }}
                          className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
              {error && (
                <p className="text-red-300 text-sm text-center">{error}</p>
              )}
            </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
