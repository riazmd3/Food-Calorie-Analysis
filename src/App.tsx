import { useState } from 'react';
import LandingPage from './components/LandingPage';
import ProfileSetup from './components/ProfileSetup';
import FoodScanner from './components/FoodScanner';
import NutritionResults from './components/NutritionResults';
import { UserProfile, NutritionData } from './types';

type AppState = 'landing' | 'profile' | 'scanner' | 'results';

function App() {
  const [state, setState] = useState<AppState>('landing');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [nutritionData, setNutritionData] = useState<NutritionData | null>(null);

  const handleStart = () => {
    setState('profile');
  };

  const handleProfileComplete = (userProfile: UserProfile) => {
    setProfile(userProfile);
    setState('scanner');
  };

  const handleResult = (data: NutritionData) => {
    setNutritionData(data);
    setState('results');
  };

  const handleScanAnother = () => {
    setState('scanner');
    setNutritionData(null);
  };

  return (
    <>
      {state === 'landing' && <LandingPage onStart={handleStart} />}
      {state === 'profile' && <ProfileSetup onComplete={handleProfileComplete} />}
      {state === 'scanner' && <FoodScanner onResult={handleResult} />}
      {state === 'results' && profile && nutritionData && (
        <NutritionResults
          data={nutritionData}
          profile={profile}
          onScanAnother={handleScanAnother}
        />
      )}
    </>
  );
}

export default App;
