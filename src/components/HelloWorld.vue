<script setup>
import { computed } from 'vue'
import recipeData from '../assets/recipe.json'
const emit = defineEmits(['selectRecipe', 'navigate'])

// Funktion för att slumpa fram ett urval (t.ex. 4 recept)
const popularRecipes = computed(() => {
  // 1. Skapa en kopia av listan så vi inte förstör originalet
  const shuffled = [...recipeData];
  
  // 2. Fisher-Yates Shuffle (enkel variant för att blanda)
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  
  // 3. Returnera de första 4 recepten (ändra siffran för att visa fler/färre)
  return shuffled.slice(0, 6);
});

</script>

<template>    
<div class="home-page-wrapper">
  <header class="simple-header">
    <img src="/backgroundimagefood.jpg" alt="Recept-header" class="header-image" />
    <h1 class="header-title-alt">Vardagliga recept</h1>
  </header>

  <div class="button-container"> 
    <button class="card-button" @click="$emit('navigate', 'Recept')">
      <div class="card-image-wrapper">
         <img src="/recept-icon.jpg" alt="Recept" />
      </div>
      <span>Veckoplaneraren</span>
    </button>

    <button class="card-button" @click="$emit('navigate', 'Inspiration')">
      <div class="card-image-wrapper">
         <img src="/skafferi-ikon.webp" alt="Skafferi" />
      </div>
      <span>Sök recept</span>
    </button>
  </div>

<section class="popular-section">
  <div class="section-container">
    <h2>Tips för dig</h2> 
    <div class="recipe-grid"> <div 
        v-for="recipe in popularRecipes" 
        :key="recipe.id" 
        class="recipe-card"
        @click="$emit('selectRecipe', recipe.id)"
      >
        <h3>{{ recipe.title }}</h3>
        <p>{{ recipe.description }}</p>
        <span class="read-more">Visa recept →</span>
      </div>
    </div>
  </div>
</section>

</div>
  <footer>
    <p class="footer-text">© 2026 Matlista. Alla rättigheter förbehållna.</p>
  </footer>
</template>

<style scoped>

/* Din existerande CSS för knappar och header */
.simple-header {
  position: relative; width: 100vw; height: 30vh;
  display: flex; align-items: center; justify-content: center; overflow: hidden;
}
.header-image { position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; z-index: -1; }
.header-title-alt { color: white; font-size: 2.5rem; text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.7); }

.button-container { display: flex; justify-content: center; gap: 25px; padding: 40px 20px; }
.card-button {
  background: white; border: none; border-radius: 15px; width: 160px; 
  cursor: pointer; box-shadow: 0 4px 15px rgba(0,0,0,0.1); transition: 0.2s;
  display: flex; flex-direction: column; overflow: hidden;
}
.card-image-wrapper { width: 100%; height: 100px; overflow: hidden; }
.card-image-wrapper img { width: 100%; height: 100%; object-fit: cover; }
.card-button span { padding: 15px 5px; font-weight: bold; font-size: 1rem; color: #333; }
.card-button:hover { transform: translateY(-5px); }

/* CSS för receptlistan */
.recipe-section { max-width: 1000px; margin: 0 auto; padding: 20px; }

.recipe-grid { 
  display: grid; 
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); 
  gap: 25px; 
}
.recipe-card { 
  background: white; 
  padding: 25px; 
  border-radius: 15px; 
  border: 1px solid #f0f0f0;
  box-shadow: 0 4px 15px rgba(0,0,0,0.03); 
  cursor: pointer; 
  text-align: left;
  transition: all 0.2s ease;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.recipe-card:hover { 
  transform: translateY(-5px);
  border-color: #42b883;
  box-shadow: 0 8px 25px rgba(66, 184, 131, 0.1);
}

.recipe-card h3 { 
  margin: 0 0 10px 0; 
  font-size: 1.2rem; 
  color: #1a1a1a; 
}

.recipe-card p { 
  color: #666; 
  font-size: 0.95rem; 
  line-height: 1.5;
  margin-bottom: 15px;
}
.read-more { 
  color: #42b883; 
  font-weight: 700; 
  font-size: 0.9rem;
}

footer { text-align: center; padding: 40px; color: #888; }

.popular-section { 
  max-width: 1100px; 
  margin: 0 auto; 
  padding: 0 20px 40px; 
}

.popular-section h2 {
  text-align: left;
  font-size: 1.2rem;
  margin-bottom: 20px;
  color: #333;
}


</style>