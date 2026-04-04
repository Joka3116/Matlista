<script setup>
import { ref, computed } from 'vue'
import recipeData from '../assets/recipe.json'
import RecipeGenerator from './RecipeGenerator.vue' // Importera din befintliga fil

const emit = defineEmits(['selectRecipe', 'navigate', "createList"])

const searchQuery = ref('')
const showImportModal = ref(false)
const showPlanerareModal = ref(false) // Lägg till denna!
const instagramUrl = ref('')
const loading = ref(false)

// 1. Logik för att filtrera recept baserat på sökning (Inspiration)
const filteredRecipes = computed(() => {
  if (!searchQuery.value) {
    // Om inget söks, visa 6 slumpmässiga tips (din befintliga logik)
    const shuffled = [...recipeData].sort(() => 0.5 - Math.random())
    return shuffled.slice(0, 6)
  }
  
  // Om man söker: filtrera på titel, ingredienser eller taggar
  return recipeData.filter(recipe => {
    const query = searchQuery.value.toLowerCase()
    return (
      recipe.title.toLowerCase().includes(query) ||
      recipe.tags.some(tag => tag.toLowerCase().includes(query)) ||
      recipe.ingredients.some(ing => ing.item.toLowerCase().includes(query))
    )
  })
})

// 2. Funktion för att hantera importen (kopplas till backend senare)
const handleImport = async () => {
  if (!instagramUrl.value) return
  loading.value = true
  
  try {
    const response = await fetch('http://localhost:3000/api/scrape', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: instagramUrl.value })
    })

    if (!response.ok) {
      throw new Error("Kunde inte nå servern eller läsa receptet.")
    }

    const data = await response.json()
    
    // 1. Stäng modalen direkt
    showImportModal.value = false
    
    // 2. Skicka användaren till det nya receptet med dess ID
    // Vi använder det ID som backenden skickade tillbaka
    emit('selectRecipe', data.recipe.id)
    
    // 3. (Valfritt) Nollställ URL-fältet
    instagramUrl.value = ''

  } catch (err) {
    console.error("Fel vid import:", err)
    alert("Något gick fel. Kontrollera länken eller försök igen om en stund.")
  } finally {
    loading.value = false
  }
}
</script>
<template>    
<div class="home-page-wrapper">
  <header class="simple-header">
    <img src="/backgroundimagefood.jpg" alt="Recept-header" class="header-image" />
    
    <div class="header-content">
      <h1 class="header-title-alt">Vardagliga recept</h1>
      
      <div class="search-container">
        <input 
          type="text" 
          v-model="searchQuery" 
          placeholder="Sök efter recept, ingredienser eller teman..." 
          class="main-search"
        />
      </div>

<div class="button-container"> 
<button class="pill-button" @click="showPlanerareModal = true">
    <span class="icon">📅</span> Veckoplanerare
  </button>

  <button class="pill-button" @click="showImportModal = true">
    <span class="icon">✨</span> Importera recept
  </button>
</div>
    </div>
  </header>

  <section class="popular-section">
    <div class="section-container">
      <h2>{{ searchQuery ? `Resultat för "${searchQuery}"` : 'Tips för dig' }}</h2> 
      
      <div v-if="filteredRecipes.length > 0" class="recipe-grid"> 
        <div 
          v-for="recipe in filteredRecipes" 
          :key="recipe.id" 
          class="recipe-card"
          @click="$emit('selectRecipe', recipe.id)"
        >
          <h3>{{ recipe.title }}</h3>
          <p>{{ recipe.description }}</p>
          <span class="read-more">Visa recept →</span>
        </div>
      </div>
      
      <div v-else class="no-results">
        <p>Hittade inga recept med "{{ searchQuery }}". Prova något annat!</p>
      </div>
    </div>
  </section>

<div v-if="showImportModal" class="modal-overlay" @click.self="!loading && (showImportModal = false)">
  <div class="modal-card">
    
    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
      <h3>Läser in receptet...</h3>
      <p>Vår AI omvandlar Instagram-inlägget till ingredienser och steg. Det tar bara några sekunder!</p>
    </div>

    <div v-else>
      <h3>Importera recept</h3>
      <p>Klistra in en Instagram-länk så sköter vår AI resten.</p>
      
      <input 
        v-model="instagramUrl" 
        type="text" 
        placeholder="https://www.instagram.com/p/..." 
        class="modal-input"
        @keyup.enter="handleImport"
      />
      
      <div class="modal-buttons">
        <button @click="showImportModal = false" class="btn-secondary">Avbryt</button>
        <button @click="handleImport" class="btn-primary">Importera</button>
      </div>
    </div>

  </div>
</div>

  <div v-if="showPlanerareModal" class="modal-overlay" @click.self="showPlanerareModal = false">
  <div class="modal-card planerare-modal">
<RecipeGenerator 
  @back="showPlanerareModal = false" 
  @createList="(data) => { 
    showPlanerareModal = false; // 1. Stäng modalen
    $emit('createList', data);  // 2. Skicka datan till App.vue
    $emit('navigate', 'RecipeFull'); // 3. Säg till App.vue att byta sida
  }" 
/>
  </div>
</div>

  <footer>
    <p class="footer-text">© 2026 Matlista. Alla rättigheter förbehållna.</p>
  </footer>
</div>
</template>

<style scoped>
/* --- Övergripande Layout --- */
.home-page-wrapper {
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
  color: #333;
  background-color: #f9f9f9;
  min-height: 100vh;
}

/* --- Header & Innehåll --- */
.simple-header {
  position: relative;
  width: 100%;
  /* Minskat höjden ordentligt för att se recepten snabbare */
  height: 40vh; 
  min-height: 350px; 
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background-color: #222;
}

.header-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: 0;
  filter: brightness(0.65);
}

.header-content {
  position: relative;
  text-align: center;
  z-index: 10;
  width: 100%;
  max-width: 600px;
  padding: 0 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.header-title-alt {
  color: white;
  font-size: 2.2rem; /* Något mindre rubrik */
  text-shadow: 2px 2px 10px rgba(0, 0, 0, 0.6);
  margin-bottom: 15px;
  font-weight: 800;
}

/* --- Sökfält --- */
.search-container {
  width: 100%;
  margin-bottom: 20px;
}

.main-search {
  width: 100%;
  padding: 14px 25px; /* Kompaktare padding */
  border-radius: 50px;
  border: none;
  font-size: 1rem;
  box-shadow: 0 8px 25px rgba(0,0,0,0.3);
  outline: none;
  transition: all 0.3s ease;
}

.main-search:focus {
  transform: scale(1.01);
}

/* --- Knappar (Pill-style) --- */
.button-container {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 5px;
  width: 100%;
}

.pill-button {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 50px;
  padding: 10px 20px;
  color: white;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
}

.pill-button:hover {
  background: rgba(255, 255, 255, 0.95);
  color: #333;
  transform: translateY(-2px);
}

/* --- Receptsektion --- */
.popular-section {
  max-width: 1200px;
  margin: 0 auto;
  padding: 30px 24px; /* Minskat padding i toppen */
}

.popular-section h2 {
  font-size: 1.2rem; /* Justerat upp lite för läsbarhet */
  margin-bottom: 20px;
  font-weight: 700;
  color: #444;
}

.recipe-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.recipe-card { 
  background: white;
  padding: 20px; /* Minskat inre padding för att göra korten lägre */
  border-radius: 20px;
  border: 1px solid #f0f0f0;
  box-shadow: 0 4px 15px rgba(0,0,0,0.03);
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.recipe-card:hover {
  transform: translateY(-4px);
  border-color: #42b883;
}

.recipe-card h3 {
  margin: 0 0 10px 0;
  font-size: 1.1rem;
  color: #222;
}

.recipe-card p {
  color: #666;
  font-size: 0.9rem;
  line-height: 1.4;
  margin-bottom: 15px;
  /* Begränsar beskrivningen till 2 rader för att hålla korten jämna */
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;  
  overflow: hidden;
}

.read-more {
  color: #42b883;
  font-weight: 700;
  font-size: 0.8rem;
  text-transform: uppercase;
}

/* --- Modal & Footer --- */
.modal-overlay {
  position: fixed; top: 0; left: 0; width: 100%; height: 100%;
  background: rgba(0,0,0,0.75); backdrop-filter: blur(5px);
  display: flex; align-items: center; justify-content: center; z-index: 1000;
}

.modal-card {
  background: white; padding: 30px; border-radius: 25px; width: 90%; max-width: 400px; text-align: center;
}

.modal-input {
  width: 100%; padding: 12px; margin: 15px 0; border: 1px solid #ddd; border-radius: 12px; outline: none;
}

.btn-primary {
  background: #42b883; color: white; border: none; padding: 12px 25px; border-radius: 12px; font-weight: 700; cursor: pointer;
}

.btn-secondary {
  background: #f5f5f5; color: #666; border: none; padding: 12px 25px; border-radius: 12px; cursor: pointer; margin-right: 10px;
}

footer {
  text-align: center; padding: 30px; color: #aaa; font-size: 0.8rem;
}

.generator-wrapper {
  min-height: auto; /* Ta bort 100vh */
  padding: 0;      /* Ta bort padding */
  background: none; /* Ta bort gradienten */
}

.generator-card {
  max-width: 100%;  /* Låt modalen styra bredden */
  box-shadow: none; /* Modalen har redan skugga */
  padding: 10px;    /* Lite mindre padding */
}

/* Gör just denna modal bredare så recepten får plats */
.planerare-modal {
  max-width: 500px; /* Något smalare för att kännas mer kompakt */
  width: 95%;
  padding: 30px;
  max-height: 85vh; /* Se till att den inte täcker hela skärmen */
  overflow-y: auto;
  border-radius: 30px;
}

/* --- Loading State Animation --- */
.loading-container {
  padding: 20px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #42b883; /* Din gröna färg */
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 10px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-container h3 {
  margin: 0;
  color: #333;
}

.loading-container p {
  font-size: 0.9rem;
  color: #666;
  line-height: 1.5;
}
</style>