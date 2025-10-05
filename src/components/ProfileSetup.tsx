import { motion } from 'framer-motion';
import { User, Scale } from 'lucide-react';
import { useState } from 'react';
import { UserProfile } from '../types';

interface ProfileSetupProps {
  onComplete: (profile: UserProfile) => void;
}

export default function ProfileSetup({ onComplete }: ProfileSetupProps) {
  const [name, setName] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [weight, setWeight] = useState(70);
  const [goal, setGoal] = useState<'lose' | 'maintain' | 'gain'>('maintain');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name) {
      onComplete({
        name,
        gender,
        weight,
        goal,
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-pink-900 to-orange-950 flex items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl"
      >
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8 shadow-2xl">
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-center mb-8"
          >
            <div className="inline-block p-4 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl mb-4">
              <User className="w-12 h-12 text-purple-400" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">Your Profile</h2>
            <p className="text-purple-200/60">Tell us about yourself</p>
          </motion.div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <label className="block text-sm font-medium text-purple-200 mb-2">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                placeholder="Enter your name"
                required
              />
            </motion.div>

            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <label className="block text-sm font-medium text-purple-200 mb-2">Gender</label>
              <div className="flex gap-3">
                {(['Male', 'Female', 'Other'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`flex-1 py-3 rounded-xl font-medium transition-all ${
                      gender === g
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                        : 'bg-white/5 text-white/60 hover:bg-white/10'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <label className="block text-sm font-medium text-purple-200 mb-4 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Scale className="w-4 h-4" />
                  Weight
                </span>
                <span className="text-2xl font-bold text-white">{weight} kg</span>
              </label>
              <input
                type="range"
                value={weight}
                onChange={(e) => setWeight(parseInt(e.target.value))}
                className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
                min="30"
                max="200"
                step="1"
              />
              <div className="flex justify-between text-xs text-purple-200/40 mt-2">
                <span>30 kg</span>
                <span>200 kg</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              <label className="block text-sm font-medium text-purple-200 mb-3">Fitness Goal</label>
              <div className="flex gap-3">
                {[
                  { value: 'lose', label: '🏃 Lose Weight', color: 'from-green-600 to-emerald-600' },
                  { value: 'maintain', label: '⚖️ Maintain', color: 'from-purple-600 to-pink-600' },
                  { value: 'gain', label: '💪 Gain Weight', color: 'from-orange-600 to-red-600' },
                ].map((g) => (
                  <button
                    key={g.value}
                    type="button"
                    onClick={() => setGoal(g.value as typeof goal)}
                    className={`flex-1 py-4 rounded-xl font-medium transition-all ${
                      goal === g.value
                        ? `bg-gradient-to-r ${g.color} text-white shadow-lg`
                        : 'bg-white/5 text-white/60 hover:bg-white/10'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </motion.div>

            <motion.button
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.7 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl shadow-xl hover:shadow-purple-500/50 transition-all duration-300"
            >
              Continue
            </motion.button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
