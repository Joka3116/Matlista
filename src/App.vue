<script setup>
import { ref } from 'vue'

// Importera vyerna - Se till att namnen matchar filerna i mappen
import RecipeFull from './components/RecipeFull.vue'
import ShoppingList from './components/shopping/ShoppingList.vue' // Rätt mapp!
import MealPlanner from './components/MealPlanner.vue' // Matchar namnet vi kom överens om
import HomepageView from './components/HomepageView.vue'

// --- NAVIGERING ---
const currentView = ref('home') 
const selectedRecipeId = ref(null)

// --- DATA ---
const activeShoppingList = ref({
  title: '',
  items: [],
  recipes: [] // Bra att ha med en tom array för recept-källor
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
  <HomepageView 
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

  <MealPlanner 
    v-else-if="currentView === 'generator'"
    @back="goBack"
    @createList="handleCreateList"
  />

  <ShoppingList
    v-else-if="currentView === 'shopping'"
    :listData="activeShoppingList"
    @back="goBack"
  />
</template>

<style>
/* Här behöver du bara ha kvar det som INTE finns i din style.css.
  Det mesta (body, html, box-sizing) ligger redan där nu!
*/
button, .ingredient-item, .item-row {
  touch-action: manipulation;
}
</style>