<script setup>
import { ref } from 'vue'
import recipeData from '../assets/recipe.json'

const emit = defineEmits(['back', 'createList'])

// --- STATE ---
const selectedTag = ref('Vegetariskt')
const recipeCount = ref(3)
const selectedRecipes = ref([])

// --- LOGIK ---
const generateRandomRecipes = () => {
  let filtered = [...recipeData];
  if (selectedTag.value !== 'Allt') {
    filtered = recipeData.filter(r => 
      r.tags.includes(selectedTag.value.toLowerCase())
    );
  }

  const shuffled = filtered.sort(() => 0.5 - Math.random());
  selectedRecipes.value = shuffled.slice(0, recipeCount.value);
  
  if (selectedRecipes.value.length === 0) {
    alert("Hittade inga recept i den kategorin!");
  }
}

const replaceRecipe = (index) => {
  const currentIds = selectedRecipes.value.map(r => r.id);
  let available = recipeData;
  
  if (selectedTag.value !== 'Allt') {
    available = recipeData.filter(r => r.tags.includes(selectedTag.value.toLowerCase()));
  }
  
  available = available.filter(r => !currentIds.includes(r.id));
  
  if (available.length > 0) {
    const randomIndex = Math.floor(Math.random() * available.length);
    selectedRecipes.value[index] = available[randomIndex];
  }
}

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

  emit('createList', {
    title: `Veckolista`,
    items: masterIngredients,
    recipes: [...selectedRecipes.value]
  });
}
</script>

<template>
  <div class="planner-container">
    <button class="back-link" @click="emit('back')">← Avbryt</button>
    
    <header class="gen-header">
      <h2>Veckoplaneraren</h2>
      <p>Hur många recept vill du ha?</p>
    </header>

    <div class="selector-group">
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
    </div>

    <button class="btn-primary full-width" @click="generateRandomRecipes">
      Slumpa fram recept
    </button>

    <div v-if="selectedRecipes.length > 0" class="results-section">
      <div class="recipe-list">
        <div v-for="(recipe, index) in selectedRecipes" :key="recipe.id" class="recipe-row">
          <span class="recipe-name">{{ recipe.title }}</span>
          <button class="refresh-btn" @click="replaceRecipe(index)">Byt ut</button>
        </div>
      </div>

      <button class="btn-primary dark-btn full-width" @click="combineAndCreateList">
        🛒 Skapa samlad inköpslista
      </button>
    </div>
  </div>
</template>

<style scoped>
.planner-container {
  width: 100%;
  text-align: center;
}

.back-link { 
  background: none; 
  border: none; 
  color: var(--muted-text); 
  cursor: pointer; 
  margin-bottom: 10px; 
  font-size: 0.9rem;
  font-weight: 600;
}

.gen-header h2 { font-size: 1.8rem; margin-bottom: 5px; color: var(--dark-text); }
.gen-header p { font-size: 0.95rem; color: var(--medium-text); margin-bottom: 25px; }

.selector-group { margin-bottom: 25px; }

.count-selector, .tag-selector {
  display: flex; 
  justify-content: center; 
  gap: 10px; 
  margin-bottom: 15px;
}

.count-selector button, .tag-selector button {
  padding: 10px 18px; 
  border-radius: var(--radius-sm); 
  border: 2px solid #eee;
  background: white; 
  font-weight: 700; 
  cursor: pointer;
  transition: all 0.2s ease;
}

/* Aktiva lägen - återanvänder dina färger men mer strukturerat */
.count-selector button.active {
  background: var(--dark-text);
  color: white;
  border-color: var(--dark-text);
}

.tag-selector button.active { 
  background: var(--primary-green); 
  color: white; 
  border-color: var(--primary-green); 
}

.full-width { width: 100%; }

.results-section {
  margin-top: 30px; 
  padding-top: 20px; 
  border-top: 2px dashed #eee;
}

.recipe-list { margin-bottom: 20px; }

.recipe-row {
  display: flex; 
  justify-content: space-between; 
  align-items: center;
  padding: 12px 18px; 
  background: #fcfcfc; 
  border: 1px solid #f0f0f0;
  border-radius: var(--radius-sm); 
  margin-bottom: 10px;
  text-align: left;
}

.recipe-name { font-weight: 600; font-size: 0.95rem; color: var(--dark-text); }

.recipe-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 15px; /* Lite mindre padding när knappen blir större */
  background: #fcfcfc;
  border: 1px solid #f0f0f0;
  border-radius: var(--radius-sm);
  margin-bottom: 8px;
  text-align: left;
}

.recipe-name {
  font-weight: 600;
  font-size: 0.9rem; /* Justerat ner lite för att ge plats åt knappen */
  color: var(--dark-text);
  margin-right: 15px; /* Mellanslag till knappen */
}

/* --- NY STIL FÖR "BYT UT"-KNAPPEN --- */
.refresh-btn {
  background: #f0f0f0; /* Diskret grå */
  border: none;
  color: var(--medium-text);
  padding: 8px 16px;
  border-radius: 50px; /* Runda hörn för en modern känsla */
  font-size: 0.8rem; /* Lite mindre text */
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap; /* Hindrar att texten delas på två rader */
  transition: all 0.2s ease;
}

.refresh-btn:hover {
  background: #e0e0e0; /* Lite mörkare vid hover */
  transform: translateY(-1px); /* Liten lyft-effekt */
  color: var(--dark-text);
}

.refresh-btn:active {
  transform: translateY(1px); /* Klick-effekt */
}

.dark-btn {
  background: var(--dark-text);
}
.dark-btn:hover {
  background: #333;
}
</style>