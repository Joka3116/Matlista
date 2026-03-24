<script setup>
import { ref, computed } from 'vue'
import recipeData from '../assets/recipe.json'
const selectedTag = ref('Vegetariskt') // Standardval

const emit = defineEmits(['back', 'createList'])

const recipeCount = ref(3) // Standard är 3 recept
const selectedRecipes = ref([])

// 1. Funktion för att slumpa recept
const generateRandomRecipes = () => {
  // 1. Filtrera först baserat på vald tagg
  let filtered = [...recipeData];
  
  if (selectedTag.value !== 'Alla') {
    filtered = recipeData.filter(r => 
      r.tags.includes(selectedTag.value.toLowerCase())
    );
  }

  // 2. Slumpa den filtrerade listan
  const shuffled = filtered.sort(() => 0.5 - Math.random());
  selectedRecipes.value = shuffled.slice(0, recipeCount.value);
  
  if (selectedRecipes.value.length === 0) {
    alert("Hittade inga recept i den kategorin!");
  }
}

// 2. Funktion för att byta ut ett specifikt recept
const replaceRecipe = (index) => {
  const currentIds = selectedRecipes.value.map(r => r.id);
  
  let available = recipeData;
  if (selectedTag.value !== 'Alla') {
    available = recipeData.filter(r => r.tags.includes(selectedTag.value.toLowerCase()));
  }
  
  available = available.filter(r => !currentIds.includes(r.id));
  
  if (available.length > 0) {
    const randomIndex = Math.floor(Math.random() * available.length);
    selectedRecipes.value[index] = available[randomIndex];
  }
}

// 3. Den "smarta" funktionen som slår ihop ingredienser
const combineAndCreateList = () => {
  const masterIngredients = [];

  selectedRecipes.value.forEach(recipe => {
    recipe.ingredients.forEach(ing => {
      // Vi letar om ingrediensen redan finns (matchar på namn och enhet)
      const existing = masterIngredients.find(
        item => item.item.toLowerCase() === ing.item.toLowerCase() && item.unit === ing.unit
      );

      if (existing) {
        existing.amount += ing.amount; // Addera mängden
      } else {
        // Skapa en kopia så vi inte ändrar i original-JSON
        masterIngredients.push({ ...ing });
      }
    });
  });

  emit('createList', {
    title: `Veckolista (${selectedRecipes.value.length} recept)`,
    items: masterIngredients
  });
}
</script>

<template>
  <div class="generator-wrapper">
    <div class="generator-card">
      <button class="back-link" @click="emit('back')">← Tillbaka</button>
      
      <header class="gen-header">
        <h1>Veckoplaneraren</h1>
        <p>Hur många recept vill du ha den här veckan?</p>
      </header>

      <div class="count-selector">
        <button v-for="n in [1, 2, 3, 4, 5]" 
                :key="n" 
                :class="{ active: recipeCount === n }"
                @click="recipeCount = n">
          {{ n }}
        </button>
      </div>


<header class="gen-header">
  <p>Vilken sorts recept föredrar du?</p>
</header>

<div class="tag-selector">
  <button 
    v-for="tag in ['Vegetariskt','Allt', 'Veganskt', 'Kött']" 
    :key="tag" 
    :class="{ active: selectedTag === tag }"
    @click="selectedTag = tag"
  >
    {{ tag }}
  </button>
</div>

      
      

      <button class="generate-btn" @click="generateRandomRecipes">
        Slumpa fram veckans recept
      </button>

      <div v-if="selectedRecipes.length > 0" class="results-section">
        <h3>Dina valda recept:</h3>
        <div class="recipe-list">
          <div v-for="(recipe, index) in selectedRecipes" :key="recipe.id" class="recipe-row">
            <span class="recipe-name">{{ recipe.title }}</span>
            <button class="refresh-btn" @click="replaceRecipe(index)"> Byt ut recept</button>
          </div>
        </div>

        <button class="finalize-btn" @click="combineAndCreateList">
          🛒 Skapa samlad inköpslista
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.generator-wrapper {
  min-height: 100vh;
  padding: 40px 20px;
  background: linear-gradient(135deg, #f0f4f8 0%, #ffffff 100%);
  display: flex;
  justify-content: center;
}

.generator-card {
  max-width: 600px;
  width: 100%;
  background: white;
  padding: 40px;
  border-radius: 24px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.05);
}

.back-link { background: none; border: none; color: #888; cursor: pointer; margin-bottom: 20px; }

.gen-header { text-align: center; margin-bottom: 30px; }
.gen-header h1 { font-weight: 800; margin-bottom: 10px; }

.count-selector {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-bottom: 30px;
}

.count-selector button {
  width: 50px; height: 50px;
  border-radius: 12px;
  border: 2px solid #eee;
  background: white;
  font-weight: 800;
  cursor: pointer;
  touch-action: manipulation;
}

.count-selector button.active {
  background: #1a1a1a;
  color: white;
  border-color: #1a1a1a;
}

.generate-btn {
  width: 100%;
  padding: 18px;
  background: #42b883;
  color: white;
  border: none;
  border-radius: 15px;
  font-weight: 800;
  font-size: 1.1rem;
  cursor: pointer;
  margin-bottom: 40px;
  touch-action: manipulation;
}

.results-section {
  border-top: 2px dashed #f0f0f0;
  padding-top: 30px;
}

.recipe-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: #f9f9f9;
  border-radius: 12px;
  margin-bottom: 10px;
}

.recipe-name { font-weight: 600; }

.refresh-btn {
  background: white;
  border: 1px solid #ddd;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
}

.finalize-btn {
  width: 100%;
  margin-top: 20px;
  padding: 18px;
  background: #1a1a1a;
  color: white;
  border: none;
  border-radius: 15px;
  font-weight: 800;
  cursor: pointer;
}

.tag-selector {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-bottom: 30px;
  flex-wrap: wrap; /* Bra för mobilen */
}

.tag-selector button {
  padding: 10px 18px;
  border-radius: 20px;
  border: 2px solid #eee;
  background: white;
  font-weight: 700;
  font-size: 0.85rem;
  cursor: pointer;
  transition: 0.2s;
}

.tag-selector button.active {
  background: #42b883; /* Grön för att visa aktivt val */
  color: white;
  border-color: #42b883;
}
</style>