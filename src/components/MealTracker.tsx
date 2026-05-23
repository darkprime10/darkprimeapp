import React, { useState, useEffect } from 'react';
import { UtensilsCrossed, Trash2 } from 'lucide-react';

interface MealEntry {
  id: string;
  food: string;
  calories: number;
}

interface MealsData {
  [key: string]: MealEntry[];
}

const MEAL_TYPES = ['Café da Manhã', 'Almoço', 'Lanche', 'Janta', 'Pré-Treino', 'Pós-Treino'];

export const MealTracker: React.FC = () => {
  const [meals, setMeals] = useState<MealsData>({});
  const [inputs, setInputs] = useState<{ [key: string]: { food: string; calories: string } }>({});

  useEffect(() => {
    MEAL_TYPES.forEach(type => {
      setInputs(prev => ({ ...prev, [type]: { food: '', calories: '' } }));
    });
    
    const today = new Date().toISOString().split('T')[0];
    const stored = localStorage.getItem(`meals_${today}`);
    if (stored) setMeals(JSON.parse(stored));
  }, []);

  const addMeal = (mealType: string) => {
    const input = inputs[mealType];
    if (!input.food.trim() || !input.calories.trim()) return;

    const newMeal: MealEntry = {
      id: Date.now().toString(),
      food: input.food,
      calories: parseInt(input.calories) || 0
    };

    const updated = {
      ...meals,
      [mealType]: [...(meals[mealType] || []), newMeal]
    };
    setMeals(updated);
    const today = new Date().toISOString().split('T')[0];
    localStorage.setItem(`meals_${today}`, JSON.stringify(updated));
    
    setInputs(prev => ({
      ...prev,
      [mealType]: { food: '', calories: '' }
    }));
  };

  const removeMeal = (mealType: string, id: string) => {
    const updated = {
      ...meals,
      [mealType]: meals[mealType].filter(m => m.id !== id)
    };
    setMeals(updated);
    const today = new Date().toISOString().split('T')[0];
    localStorage.setItem(`meals_${today}`, JSON.stringify(updated));
  };

  const totalCalories = Object.values(meals).reduce((sum, mealList) => {
    return sum + mealList.reduce((mealSum, meal) => mealSum + meal.calories, 0);
  }, 0);

  return (
    <div className="glass-panel rounded-2xl p-5 border-white/5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <UtensilsCrossed size={20} className="text-purple-500" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-white font-syne">Alimentação</h3>
        </div>
        <div className="text-right">
          <p className="text-xs text-neutral-400">Total</p>
          <p className="text-lg font-black text-purple-500">{totalCalories} kcal</p>
        </div>
      </div>

      <div className="space-y-4 max-h-96 overflow-y-auto">
        {MEAL_TYPES.map(mealType => (
          <div key={mealType} className="bg-neutral-900/20 border border-white/5 rounded-lg p-3 space-y-2">
            <p className="text-xs font-bold text-neutral-300 uppercase">{mealType}</p>
            
            {/* Inputs para nova refeição */}
            <div className="flex gap-2">
              <input
                type="text"
                value={inputs[mealType]?.food || ''}
                onChange={(e) => setInputs(prev => ({
                  ...prev,
                  [mealType]: { ...prev[mealType], food: e.target.value }
                }))}
                placeholder="Ex: Frango e arroz"
                className="flex-1 h-7 bg-neutral-900/40 border border-white/5 text-white rounded px-2 text-xs focus:outline-none focus:border-purple-500/50"
              />
              <input
                type="number"
                value={inputs[mealType]?.calories || ''}
                onChange={(e) => setInputs(prev => ({
                  ...prev,
                  [mealType]: { ...prev[mealType], calories: e.target.value }
                }))}
                placeholder="kcal"
                className="w-16 h-7 bg-neutral-900/40 border border-white/5 text-white rounded px-2 text-xs focus:outline-none focus:border-purple-500/50"
              />
              <button
                onClick={() => addMeal(mealType)}
                className="h-7 px-2 bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-500 font-bold rounded text-xs transition-all"
              >
                +
              </button>
            </div>

            {/* Lista de refeições adicionadas */}
            {meals[mealType] && meals[mealType].length > 0 && (
              <div className="space-y-1 pt-2 border-t border-white/10">
                {meals[mealType].map(meal => (
                  <div key={meal.id} className="flex items-center justify-between text-xs">
                    <div>
                      <p className="text-neutral-300">{meal.food}</p>
                      <p className="text-purple-500 text-[9px]">{meal.calories} kcal</p>
                    </div>
                    <button
                      onClick={() => removeMeal(mealType, meal.id)}
                      className="text-neutral-500 hover:text-red-500 transition-colors p-1"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
