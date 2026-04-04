<script setup>
import { computed, ref } from 'vue'
import recipeData from '../assets/recipe.json'

const props = defineProps({
  recipeId: { type: Number, required: true }
})

const emit = defineEmits(['back', 'createList'])

// --- DATA ---
const recipe = computed(() => {
  return recipeData.find(r => r.id === props.recipeId)
})

const multiplier = ref(1)
const checkedIngredients = ref([])
const checkedSteps = ref([])

// --- GRUPPERINGSLOGIK ---

// Grupperar ingredienser och multiplicerar mängden samtidigt
const groupedIngredients = computed(() => {
  if (!recipe.value) return {}
  
  return recipe.value.ingredients.reduce((acc, ing, index) => {
    const sectionName = ing.section || '' // Tom sträng om ingen sektion finns
    if (!acc[sectionName]) acc[sectionName] = []
    
    acc[sectionName].push({
      ...ing,
      originalIndex: index, // Sparar index för att checkboxen ska funka rätt
      calculatedAmount: ing.amount * multiplier.value
    })
    return acc
  }, {})
})

// Grupperar instruktioner
const groupedInstructions = computed(() => {
  if (!recipe.value) return {}
  
  return recipe.value.instructions.reduce((acc, step, index) => {
    // Om instruktionen är ett objekt med 'section', använd den, annars kolla 'section' sträng
    const sectionName = (typeof step === 'object' ? step.section : null) || ''
    if (!acc[sectionName]) acc[sectionName] = []
    
    acc[sectionName].push({
      text: typeof step === 'object' ? step.text : step,
      originalIndex: index
    })
    return acc
  }, {})
})

// --- TEMA & BAKGRUND ---
const themeColors = {
  "mellanöstern": "#f5e6d3",
  "asiatiskt": "#d4e8d4",
  "sommar": "#fff4d1",
  "höst": "#e8d5cc",
  "vego": "#d1e8e2"
}

const dynamicGradient = computed(() => {
  if (!recipe.value || !recipe.value.tags) return "linear-gradient(135deg, #f4f4f4 0%, #ffffff 100%)"
  const tag = recipe.value.tags.find(t => themeColors[t.toLowerCase()])
  const baseColor = tag ? themeColors[tag.toLowerCase()] : "#f4f4f4"
  return `linear-gradient(135deg, ${baseColor} 0%, #ffffff 100%)`
})

// --- INTERAKTIONER ---
const toggleIngredient = (idx) => {
  checkedIngredients.value.includes(idx) 
    ? checkedIngredients.value = checkedIngredients.value.filter(i => i !== idx)
    : checkedIngredients.value.push(idx)
}

const toggleStep = (idx) => {
  checkedSteps.value.includes(idx)
    ? checkedSteps.value = checkedSteps.value.filter(i => i !== idx)
    : checkedSteps.value.push(idx)
}

const startShopping = () => {
  // Filtrera ut de ingredienser som inte är bockade
  const toBuy = recipe.value.ingredients
    .map(ing => ({ ...ing, amount: ing.amount * multiplier.value }))
    .filter((_, idx) => !checkedIngredients.value.includes(idx))

  // Vi skickar med receptet i en array så att ShoppingListView 
  // kan loopa igenom "källrecepten" på samma sätt som för veckoplaneraren
  emit('createList', {
    title: `${recipe.value.title}`,
    subtitle: multiplier.value === 1 ? '2-4 personer' : '6-8 personer',
    items: toBuy,
    recipes: [recipe.value] // Skickar med detta recept som källa
  })
}
</script>
<template>
  <div class="page-container" :style="{ background: dynamicGradient }">
    <div v-if="recipe" class="recipe-card-container">
      <button class="back-btn" @click="$emit('back')">← Tillbaka</button>

      <header class="recipe-header">
        <h1>{{ recipe.title }}</h1>
        <p class="description">{{ recipe.description }}</p>
        <div class="tag-row">
          <span v-for="tag in recipe.tags" :key="tag" class="tag">#{{ tag }}</span>
        </div>
      </header>

      <div class="recipe-grid">
        <section class="white-section">
          <div class="section-header">
            <h2>Ingredienser</h2>
            <div class="portion-selector">
              <button :class="{ active: multiplier === 1 }" @click="multiplier = 1">2-4p</button>
              <button :class="{ active: multiplier === 2 }" @click="multiplier = 2">6-8p</button>
            </div>
          </div>
          
          <div class="shopping-action-area">
            <button @click="startShopping" class="create-list-btn full-width">
              🛒 Skapa inköpslista
            </button>
            <p class="shopping-hint">Ingredienser du bockar i här under lämnas utanför listan.</p>
          </div>
          
          <div v-for="(items, section) in groupedIngredients" :key="section" class="sub-group">
            <h3 v-if="section" class="sub-title">{{ section }}</h3>
            <ul class="clean-list">
<li v-for="ing in items" 
    :key="ing.originalIndex"
    @click="toggleIngredient(ing.originalIndex)"
    class="ingredient-item">
  
  <span class="checkbox" :class="{ checked: checkedIngredients.includes(ing.originalIndex) }"></span>
  
  <div class="ingredient-text">
    <template v-if="ing.calculatedAmount && ing.calculatedAmount !== 0">
      <span class="amount">{{ ing.calculatedAmount }} {{ ing.unit }}</span>
      <span class="item">{{ ing.item }}</span>
    </template>

    <template v-else>
      <span class="item">{{ ing.item }}</span>
      <span class="unit-hint">({{ ing.unit }})</span>
    </template>
  </div>
</li>
            </ul>
          </div>
        </section>

        <section class="white-section">
          <h2>Gör så här</h2>
          <div v-for="(steps, section) in groupedInstructions" :key="section" class="sub-group">
            <h3 v-if="section" class="sub-title">{{ section }}</h3>
            <ol class="instruction-list">
              <li v-for="step in steps" 
                  :key="step.originalIndex"
                  @click="toggleStep(step.originalIndex)">
                <span class="step-number" :class="{ 'step-done': checkedSteps.includes(step.originalIndex) }">
                  {{ step.originalIndex + 1 }}
                </span>
                <p>{{ step.text }}</p>
              </li>
            </ol>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>


<style scoped>
/* --- LAYOUT --- */
.page-container {
  min-height: 100vh;
  width: 100%;
  display: flex;
  justify-content: center;
  padding: 40px 20px;
  background-attachment: fixed;
  transition: background 0.6s ease;
}

.recipe-card-container {
  max-width: 1000px;
  width: 100%;
}

.recipe-grid {
  display: grid;
  grid-template-columns: 1fr 1.6fr;
  gap: 30px;
}

@media (max-width: 850px) {
  .recipe-grid { grid-template-columns: 1fr; }
}

/* --- HEADER & TEXT --- */
.recipe-header {
  text-align: center;
  margin-bottom: 40px;
}

.recipe-header h1 {
  font-size: 3rem;
  font-weight: 800;
  margin-bottom: 10px;
  color: #1a1a1a;
}

.description {
  font-style: italic;
  color: #444;
  font-size: 1.1rem;
  margin-bottom: 20px;
}

.tag-row {
  display: flex;
  justify-content: center;
  gap: 8px;
}

.tag {
  background: rgba(255, 255, 255, 0.6);
  padding: 5px 12px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  color: #444;
  border: 1px solid rgba(0,0,0,0.05);
}

/* --- SEKTIONER & KORT --- */
.white-section {
  background: white;
  padding: 35px;
  border-radius: 24px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.05);
  margin-bottom: 20px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.sub-group { margin-bottom: 25px; }

.sub-title {
  font-size: 0.85rem;
  font-weight: 800;
  text-transform: uppercase;
  color: #42b883;
  letter-spacing: 1.5px;
  margin-bottom: 15px;
  padding-bottom: 5px;
  border-bottom: 1px solid #f0f0f0;
}

/* --- KONTROLLER & KNAPPAR --- */
.portion-selector {
  display: flex;
  background: #f0f0f0;
  padding: 4px;
  border-radius: 12px;
}

.portion-selector button {
  border: none;
  background: transparent;
  padding: 8px 14px;
  border-radius: 10px;
  font-size: 0.85rem;
  font-weight: 700;
  color: #666;
  cursor: pointer;
}

.portion-selector button.active {
  background: white;
  color: #1a1a1a;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.shopping-action-area {
  margin-bottom: 25px;
  padding-bottom: 15px;
  border-bottom: 2px dashed #f0f0f0;
}

.create-list-btn {
  width: 100%;
  background: #1a1a1a;
  color: white;
  border: none;
  padding: 16px;
  border-radius: 16px;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.2s ease;
}

.create-list-btn:hover {
  background: #42b883;
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(66, 184, 131, 0.3);
}

.shopping-hint {
  font-size: 0.75rem;
  color: #999;
  text-align: center;
  margin-top: 8px;
  line-height: 1.3;
}

/* --- LISTOR & RADER --- */
.clean-list { list-style: none; padding: 0; }

.ingredient-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
}

.ingredient-text {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.checkbox {
  width: 22px;
  height: 22px;
  border: 2px solid #ddd;
  border-radius: 7px;
  margin-right: 15px;
  flex-shrink: 0;
}

.checkbox.checked {
  background: #42b883;
  border-color: #42b883;
}

.amount {
  font-weight: 800;
  color: #1a1a1a;
  white-space: nowrap;
}

.item {
  font-weight: 400;
  color: #333;
}

.unit-hint {
  font-size: 0.85rem;
  color: #888;
  font-style: italic;
}

.instruction-list { list-style: none; padding: 0; margin-top: 10px; }

.instruction-list li {
  display: flex;
  gap: 20px;
  margin-bottom: 25px;
  cursor: pointer;
}

.step-number {
  background: #1a1a1a;
  color: white;
  min-width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 0.9rem;
  flex-shrink: 0;
}

.step-number.step-done { background: #42b883; }

/* --- NAVIGATION --- */
.back-btn {
  background: none;
  border: none;
  color: #444;
  font-weight: 700;
  margin-bottom: 20px;
  cursor: pointer;
}
</style>