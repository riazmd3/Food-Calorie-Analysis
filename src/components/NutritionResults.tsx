import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Activity, Beef, Wheat, Share2, Camera, Volume2, Apple, Pizza, UtensilsCrossed, Coffee } from 'lucide-react';
import { useState, useEffect } from 'react';
import NutrientVisualization3D from './NutrientVisualization3D';
import { NutritionData, UserProfile } from '../types';
import { getHealthySuggestions } from '../utils/nutritionData';

interface NutritionResultsProps {
  data: NutritionData;
  profile: UserProfile;
  onScanAnother: () => void;
}

const foodIcons: Record<string, any> = {
  'Apple': Apple,
  'Banana': Apple,
  'Pizza': Pizza,
  'Burger': UtensilsCrossed,
  'Chicken Gravy': Beef,
  'Rice': Coffee,
  'Fries': UtensilsCrossed,
  'Idli': Coffee,
  'Chapathi': Coffee,
  'Vada': Coffee,
  'Soda': Coffee,
  'Tomato': Apple,
};

export default function NutritionResults({ data, profile, onScanAnother }: NutritionResultsProps) {
  const [show3D, setShow3D] = useState(false);
  const [selectedPart, setSelectedPart] = useState(0);

  useEffect(() => {
    setTimeout(() => setShow3D(true), 500);
    speakResult();
  }, []);

  const speakResult = () => {
    if ('speechSynthesis' in window && data.isMultiPart && data.parts) {
      const text = `Detected ${data.foodName}. ${data.parts[0].name} has ${data.parts[0].calories} calories per ${data.parts[0].per}.`;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  const currentData = data.isMultiPart && data.parts
    ? data.parts[selectedPart]
    : {
        name: data.foodName,
        calories: data.totalCalories || 0,
        protein: data.totalProtein || 0,
        fat: data.totalFat || 0,
        carbs: data.totalCarbs || 0,
        per: '100g',
      };

  const calorieColor =
    currentData.calories < 100
      ? 'from-green-500 to-emerald-500'
      : currentData.calories < 250
      ? 'from-yellow-500 to-orange-500'
      : 'from-orange-500 to-red-500';

  const suggestions = getHealthySuggestions(profile.goal, data.foodName);
  const FoodIcon = foodIcons[data.foodName] || UtensilsCrossed;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-pink-900 to-orange-950 py-8 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-5xl mx-auto"
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 shadow-2xl mb-4"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl">
                <FoodIcon className="w-8 h-8 text-purple-400" />
              </div>
              <div>
                <motion.h2
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  className="text-2xl font-bold text-white"
                >
                  {data.foodName}
                </motion.h2>
                <p className="text-purple-200/60 text-sm">Nutritional Information</p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={speakResult}
              className="p-2 bg-purple-600/20 hover:bg-purple-600/30 rounded-lg transition-colors"
            >
              <Volume2 className="w-5 h-5 text-purple-400" />
            </motion.button>
          </div>

          {data.isMultiPart && data.parts && (
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="mb-4"
            >
              <p className="text-purple-200/60 text-xs mb-2 font-medium">SELECT PART:</p>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {data.parts.map((part, index) => (
                  <motion.button
                    key={part.name}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedPart(index)}
                    className={`py-2 px-4 rounded-lg font-medium transition-all whitespace-nowrap text-sm ${
                      selectedPart === index
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                        : 'bg-white/5 text-white/60 hover:bg-white/10'
                    }`}
                  >
                    {part.name}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: 'spring' }}
              className={`p-6 rounded-xl bg-gradient-to-br ${calorieColor} relative overflow-hidden`}
            >
              <div className="relative z-10">
                <Flame className="w-8 h-8 text-white mb-2" />
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentData.calories}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <div className="text-4xl font-bold text-white mb-1">
                      {currentData.calories}
                    </div>
                    <div className="text-white/80 text-sm">
                      Calories / {currentData.per || '100g'}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent"></div>
            </motion.div>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="grid grid-cols-3 gap-2"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={`protein-${currentData.protein}`}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-gradient-to-br from-purple-600/20 to-purple-600/10 rounded-lg p-3 text-center border border-purple-500/20"
                >
                  <Beef className="w-6 h-6 text-purple-400 mx-auto mb-1" />
                  <div className="text-xl font-bold text-white">{currentData.protein}g</div>
                  <div className="text-purple-200/60 text-xs">Protein</div>
                </motion.div>
              </AnimatePresence>

              <AnimatePresence mode="wait">
                <motion.div
                  key={`fat-${currentData.fat}`}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.05 }}
                  className="bg-gradient-to-br from-orange-600/20 to-orange-600/10 rounded-lg p-3 text-center border border-orange-500/20"
                >
                  <Activity className="w-6 h-6 text-orange-400 mx-auto mb-1" />
                  <div className="text-xl font-bold text-white">{currentData.fat}g</div>
                  <div className="text-orange-200/60 text-xs">Fat</div>
                </motion.div>
              </AnimatePresence>

              <AnimatePresence mode="wait">
                <motion.div
                  key={`carbs-${currentData.carbs}`}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 }}
                  className="bg-gradient-to-br from-green-600/20 to-green-600/10 rounded-lg p-3 text-center border border-green-500/20"
                >
                  <Wheat className="w-6 h-6 text-green-400 mx-auto mb-1" />
                  <div className="text-xl font-bold text-white">{currentData.carbs}g</div>
                  <div className="text-green-200/60 text-xs">Carbs</div>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>
        </motion.div>

        {show3D && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 shadow-2xl mb-4"
          >
            <h3 className="text-white font-semibold mb-3 text-sm">3D NUTRIENT VISUALIZATION</h3>
            <NutrientVisualization3D
              protein={currentData.protein}
              fat={currentData.fat}
              carbs={currentData.carbs}
            />
            <div className="flex justify-center gap-4 mt-3">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                <span className="text-purple-200 text-xs">Protein</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                <span className="text-orange-200 text-xs">Fat</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-green-200 text-xs">Carbs</span>
              </div>
            </div>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 shadow-2xl mb-4"
        >
          <h3 className="text-sm font-semibold text-white mb-3">
            {profile.goal === 'lose' ? '🏃 BETTER ALTERNATIVES' : profile.goal === 'gain' ? '💪 HIGH-PROTEIN OPTIONS' : '⚖️ BALANCED MEALS'}
          </h3>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {suggestions.map((suggestion, index) => (
              <motion.div
                key={suggestion}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.7 + index * 0.05 }}
                className="bg-white/5 hover:bg-white/10 px-4 py-2 rounded-lg text-white/80 text-sm transition-all whitespace-nowrap"
              >
                {suggestion}
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="flex gap-3"
        >
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onScanAnother}
            className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl shadow-xl hover:shadow-purple-500/50 transition-all flex items-center justify-center gap-2 text-sm"
          >
            <Camera className="w-4 h-4" />
            Analyze Another
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="py-3 px-5 bg-white/5 hover:bg-white/10 text-white font-semibold rounded-xl border border-white/10 transition-all flex items-center justify-center gap-2"
          >
            <Share2 className="w-4 h-4" />
          </motion.button>
        </motion.div>
      </motion.div>
    </div>
  );
}
