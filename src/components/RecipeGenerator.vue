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
      const existing = masterIngredients.find(
        item => item.item.toLowerCase() === ing.item.toLowerCase() && item.unit === ing.unit
      );
      if (existing) { existing.amount += ing.amount; } 
      else { masterIngredients.push({ ...ing }); }
    });
  });

  // Skicka med både ingredienserna OCH de valda recepten så RecipeFull kan visa dem
  emit('createList', {
    title: `Veckolista`,
    items: masterIngredients,
    recipes: [...selectedRecipes.value] // Skicka med recept-objekten!
  });
}
</script>

<template>
  <div class="generator-card-modal">
    <button class="back-link" @click="emit('back')">← Avbryt</button>
    
    <header class="gen-header">
      <h1>Veckoplaneraren</h1>
      <p>Hur många recept vill du ha?</p>
    </header>

    <div class="count-selector">
      <button v-for="n in [1, 2, 3, 4, 5]" 
              :key="n" 
              :class="{ active: recipeCount === n }"
              @click="recipeCount = n">
        {{ n }}
      </button>
    </div>

    <div class="tag-selector">
      <button v-for="tag in ['Vegetariskt','Allt', 'Kött']" 
              :key="tag" 
              :class="{ active: selectedTag === tag }"
              @click="selectedTag = tag">
        {{ tag }}
      </button>
    </div>

    <button class="generate-btn" @click="generateRandomRecipes">
      Slumpa fram recept
    </button>

    <div v-if="selectedRecipes.length > 0" class="results-section">
      <h3>Dina valda recept:</h3>
      <div class="recipe-list">
        <div v-for="(recipe, index) in selectedRecipes" :key="recipe.id" class="recipe-row">
          <span class="recipe-name">{{ recipe.title }}</span>
          <button class="refresh-btn" @click="replaceRecipe(index)">Byt ut</button>
        </div>
      </div>

      <button class="finalize-btn" @click="combineAndCreateList">
        🛒 Skapa samlad inköpslista
      </button>
    </div>
  </div>
</template>

<style scoped>
/* RENSAD CSS FÖR MODAL-ANPASSNING */
.generator-card-modal {
  width: 100%;
  text-align: center;
}

.back-link { background: none; border: none; color: #aaa; cursor: pointer; margin-bottom: 10px; font-size: 0.9rem; }
.gen-header h1 { font-size: 1.5rem; margin-bottom: 5px; }
.gen-header p { font-size: 0.9rem; color: #666; margin-bottom: 20px; }

.count-selector, .tag-selector {
  display: flex; justify-content: center; gap: 8px; margin-bottom: 20px;
}

.count-selector button, .tag-selector button {
  padding: 8px 15px; border-radius: 10px; border: 2px solid #eee;
  background: white; font-weight: bold; cursor: pointer;
}

.count-selector button.active, .tag-selector button.active {
  background: #1a1a1a; color: white; border-color: #1a1a1a;
}

.tag-selector button.active { background: #42b883; border-color: #42b883; }

.generate-btn {
  width: 100%; padding: 15px; background: #42b883; color: white;
  border: none; border-radius: 12px; font-weight: 800; cursor: pointer;
}

.results-section {
  margin-top: 20px; padding-top: 20px; border-top: 1px dashed #ddd;
}

.recipe-row {
  display: flex; justify-content: space-between; align-items: center;
  padding: 10px 15px; background: #f9f9f9; border-radius: 10px; margin-bottom: 8px;
  font-size: 0.9rem;
}

.finalize-btn {
  width: 100%; margin-top: 15px; padding: 15px; background: #1a1a1a;
  color: white; border: none; border-radius: 12px; font-weight: 800; cursor: pointer;
}
</style>