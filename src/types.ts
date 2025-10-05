export interface UserProfile {
  name: string;
  gender: 'Male' | 'Female' | 'Other';
  weight: number;
  goal: 'lose' | 'maintain' | 'gain';
}

export interface FoodPart {
  name: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  per: string;
}

export interface NutritionData {
  foodName: string;
  isMultiPart: boolean;
  parts?: FoodPart[];
  totalCalories?: number;
  totalProtein?: number;
  totalFat?: number;
  totalCarbs?: number;
}
