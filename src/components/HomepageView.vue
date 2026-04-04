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
          class="main-search main-input"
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

  <main class="content-section">
    
    <section v-if="searchQuery" class="results-grid-section">
      <div class="section-container">
        <h2>Resultat för "{{ searchQuery }}"</h2>
        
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

    <section v-else class="inspiration-section">
      
      <div class="carousel-group">
        <div class="section-header-row">
          <h2>Dagens förslag</h2>
        </div>
        <div class="recipe-carousel">
          <div 
            v-for="recipe in filteredRecipes" 
            :key="'daily-'+recipe.id" 
            class="recipe-card-snap"
            @click="$emit('selectRecipe', recipe.id)"
          >
            <h3>{{ recipe.title }}</h3>
            <p>{{ recipe.description }}</p>
            <span class="read-more">Visa recept →</span>
          </div>
        </div>
      </div>

      <div class="carousel-group">
        <div class="section-header-row">
          <h2>Populära recept</h2>
        </div>
        <div class="recipe-carousel">
          <div 
            v-for="recipe in [...filteredRecipes].reverse()" 
            :key="'pop-'+recipe.id" 
            class="recipe-card-snap"
            @click="$emit('selectRecipe', recipe.id)"
          >
            <h3>{{ recipe.title }}</h3>
            <p>{{ recipe.description }}</p>
            <span class="read-more">Visa recept →</span>
          </div>
        </div>
      </div>

    </section>
  </main>

  <div v-if="showImportModal" class="modal-overlay" @click.self="!loading && (showImportModal = false)">
    <div class="modal-card">
      <div v-if="loading" class="loading-container">
        <div class="spinner"></div>
        <h3>Läser in receptet...</h3>
        <p>Vår AI omvandlar inlägget till ingredienser och steg.</p>
      </div>

      <div v-else>
        <h3>Importera recept</h3>
        <p>Klistra in en länk så sköter vår AI resten.</p>
        <input 
          v-model="instagramUrl" 
          type="text" 
          placeholder="https://..." 
          class="modal-input main-input"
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
    <div class="modal-card planerare-modal-custom">
      <RecipeGenerator 
        @back="showPlanerareModal = false" 
        @createList="(data) => { 
          showPlanerareModal = false;
          $emit('createList', data);
          $emit('navigate', 'RecipeFull');
        }" 
      />
    </div>
  </div>

  <footer>
    <p class="footer-text">© 2026 Matlista. Alla rättigheter förbehållna.</p>
  </footer>
</div>
</template>

<script setup>
import { ref, computed } from 'vue'
import recipeData from '../assets/recipe.json'
import RecipeGenerator from './MealPlanner.vue'
import { apiService } from '../services/api' // Importera servicen

const emit = defineEmits(['selectRecipe', 'navigate', 'createList'])

// --- STATE ---
const searchQuery = ref('')
const instagramUrl = ref('')
const loading = ref(false)
const showImportModal = ref(false)
const showPlanerareModal = ref(false)

// --- LOGIK: FILTRERING ---
const filteredRecipes = computed(() => {
  if (!searchQuery.value) {
    // Visa 6 slumpmässiga vid tom sökning
    return [...recipeData].sort(() => 0.5 - Math.random()).slice(0, 6)
  }
  
  const query = searchQuery.value.toLowerCase()
  return recipeData.filter(recipe => 
    recipe.title.toLowerCase().includes(query) ||
    recipe.tags.some(tag => tag.toLowerCase().includes(query)) ||
    recipe.ingredients.some(ing => ing.item.toLowerCase().includes(query))
  )
})

// --- LOGIK: IMPORT ---
const handleImport = async () => {
  if (!instagramUrl.value) return
  loading.value = true
  
  try {
    const data = await apiService.importFromUrl(instagramUrl.value)
    showImportModal.value = false
    instagramUrl.value = ''
    
    // Skicka användaren direkt till det nya receptet
    emit('selectRecipe', data.recipe.id)
  } catch (err) {
    console.error("Importfel:", err)
    alert("Något gick fel vid importen. Kontrollera länken.")
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
/* --- HEADER & LAYOUT --- */
.home-page-wrapper {
  background-color: var(--light-bg);
  min-height: 100vh;
}

.simple-header {
  position: relative;
  width: 100%;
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
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: brightness(0.65);
}

.header-content {
  position: relative;
  z-index: 10;
  width: 100%;
  max-width: 600px;
  padding: 0 20px;
  text-align: center;
}

.header-title-alt {
  color: white;
  font-size: 2.5rem;
  font-weight: 800;
  text-shadow: 0 4px 15px rgba(0, 0, 0, 0.4);
  margin-bottom: 20px;
}

.search-container {
  margin-bottom: 20px;
}

.button-container {
  display: flex;
  justify-content: center;
  gap: 12px;
}

/* --- INSPIRATION (CAROUSEL-LÄGE) --- */
.inspiration-section {
  padding: 20px 0;
}

.carousel-group {
  margin-bottom: 35px;
}

.section-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  margin-bottom: 15px;
}

.section-header-row h2 {
  font-size: 1.4rem;
  font-weight: 800;
  color: var(--dark-text);
}

.scroll-hint {
  font-size: 0.8rem;
  color: var(--muted-text);
  font-weight: 600;
}

.recipe-carousel {
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-behavior: smooth;
  gap: 15px;
  padding: 5px 24px 25px; /* Extra padding i botten för skuggan */
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE/Edge */
}

.recipe-carousel::-webkit-scrollbar {
  display: none; /* Chrome/Safari */
}

.recipe-card-snap {
  flex: 0 0 85%; /* Visar 85% så man ser nästa kort skymta */
  scroll-snap-align: center;
  background: white;
  padding: 25px;
  border-radius: var(--radius-lg);
  border: 1px solid #eee;
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  transition: transform 0.2s;
}

/* --- SÖKRESULTAT (GRID-LÄGE) --- */
.results-grid-section {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 24px;
}

.results-grid-section h2 {
  margin-bottom: 25px;
  font-size: 1.6rem;
}

.recipe-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 25px;
}

.recipe-card {
  background: white;
  padding: 25px;
  border-radius: var(--radius-lg);
  border: 1px solid #f0f0f0;
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  transition: all 0.2s ease;
}

.recipe-card:hover {
  transform: translateY(-5px);
  border-color: var(--primary-green);
  box-shadow: var(--shadow-md);
}

/* --- GEMENSAMMA KORT-STILAR --- */
h3 {
  font-size: 1.2rem;
  margin-bottom: 10px;
  color: var(--dark-text);
}

p {
  font-size: 0.95rem;
  color: var(--medium-text);
  line-height: 1.5;
  margin-bottom: 20px;
  /* Begränsar beskrivningen till 3 rader */
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.read-more {
  color: var(--primary-green);
  font-weight: 800;
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* --- MODALER & FOOTER --- */
.planerare-modal-custom {
  max-width: 550px;
  max-height: 85vh;
  overflow-y: auto;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
  padding: 20px 0;
}

.modal-buttons {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 20px;
}

footer {
  text-align: center;
  padding: 50px 20px;
  color: var(--muted-text);
  font-size: 0.85rem;
}

/* --- RESPONSIVITET (TABLET/DESKTOP) --- */
/* --- RESPONSIVITET (TABLET/DESKTOP) --- */
@media (min-width: 768px) {
  /* NYTT: Skapar den mjuka fejden på högersidan */
  .carousel-group {
    position: relative;
  }

  .carousel-group::after {
    content: "";
    position: absolute;
    top: 50px; /* Börjar under rubriken */
    right: 0;
    width: 100px;
    height: calc(100% - 50px);
    /* Gradient som går från genomskinlig till bakgrundsfärg */
    background: linear-gradient(to right, rgba(253, 253, 253, 0), #fdfdfd);
    pointer-events: none; /* Gör att man kan klicka på korten "under" fejden */
    z-index: 5;
  }

  .inspiration-section {
    max-width: 90%;
    margin: 0 auto;
  }

  .recipe-card-snap {
    /* 30% gör att det fjärde kortet precis börjar synas i kanten */
    flex: 0 0 calc(30% - 15px); 
    scroll-snap-align: start;
    
    /* Grund-look på datorn innan hovring */


  }

  /* Hovringseffekt - Musen "väcker" kortet */
  .recipe-card-snap:hover {
    opacity: 1 !important;
    transform: translateY(-8px) scale(1.02);
    box-shadow: var(--shadow-md);
    border-color: var(--primary-green);
    background-color: #fff;
  }
}
</style>