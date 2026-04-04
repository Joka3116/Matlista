<script setup>
import { ref } from 'vue'
import HelloWorld from './components/HelloWorld.vue' 
import RecipeFull from './components/RecipeFull.vue'
import ShoppingListView from './components/ShoppingListView.vue'
import RecipeGenerator from './components/RecipeGenerator.vue'

// --- NAVIGERING ---
const currentView = ref('home') // 'home', 'recipe', 'generator', 'shopping'
const selectedRecipeId = ref(null)

// --- DATA ---
const activeShoppingList = ref({
  title: '',
  items: []
})

// --- FUNKTIONER ---
const goToRecipe = (id) => {
  selectedRecipeId.value = id
  currentView.value = 'recipe'
  window.scrollTo(0, 0)
}

const handleNavigate = (target) => {
  if (target === 'Recept') {
    currentView.value = 'generator'
    window.scrollTo(0, 0)
  }
  // Här kan vi lägga till 'Inspiration' senare
}

const handleCreateList = (listData) => {
  activeShoppingList.value = listData
  currentView.value = 'shopping'
  window.scrollTo(0, 0)
}

const goBack = () => {
  currentView.value = 'home'
  selectedRecipeId.value = null
}
</script>

<template>
<HelloWorld 
  v-if="currentView === 'home'" 
  @selectRecipe="goToRecipe"
  @navigate="handleNavigate"
  @createList="handleCreateList" 
/>

  <RecipeFull 
    v-else-if="currentView === 'recipe'" 
    :recipeId="selectedRecipeId" 
    @back="goBack"
    @createList="handleCreateList"
  />

  <RecipeGenerator 
    v-else-if="currentView === 'generator'"
    @back="goBack"
    @createList="handleCreateList"
  />

  <ShoppingListView
    v-else-if="currentView === 'shopping'"
    :listData="activeShoppingList"
    @back="goBack"
  />
</template>

<style>
/* Globala inställningar */
* {
  box-sizing: border-box;
}

html, body {
  margin: 0;
  padding: 0;
  width: 100%;
  overflow-x: hidden;
  font-family: 'Inter', sans-serif;
}

button {
  cursor: pointer;
  touch-action: manipulation; /* Stänger av dubbelklicks-zoom */
}

.ingredient-item, .item-row {
  touch-action: manipulation;
}
</style>