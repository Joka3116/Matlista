<script setup>
import { ref, computed, onMounted } from 'vue'

const clearCustomCategories = () => {
  if (confirm("Vill du rensa alla sparade kategoriseringar? Appen kommer då gå tillbaka till ursprungsinställningarna.")) {
    localStorage.removeItem('custom_shopping_cats');
    userCustomCategories.value = {}; // Tömmer den reaktiva variabeln direkt
    alert("Minnet är rensat!");
  }
}

const props = defineProps({
  listData: { type: Object, required: true }
})
const emit = defineEmits(['back', 'viewRecipe'])

const isEditMode = ref(true)
const shoppedItems = ref([])
const localItems = ref([...props.listData.items])

// --- KATEGORISERING & LOCALSTORAGE ---

// 1. Ladda sparade mappningar från webbläsaren
const userCustomCategories = ref(JSON.parse(localStorage.getItem('custom_shopping_cats') || '{}'))

// Din fasta lista (den vi senare uppdaterar med export-datan)
const categories = {
  "FRUKT & GRÖNT": ["lök", "vitlök", "ingefära", "citron", "gurka", "tomat", "koriander", "avokado", "paprika", "morötter", "chili"],
  "MEJERI & OST": ["halloumi", "yoghurt", "grädde", "mjölk", "ost", "smör", "mozzarella", "parmesan"],
  "BRÖD": ["tunnbröd", "tortilla", "pitabröd"],
  "SKAFFERI": ["pasta", "ris", "olja", "soja", "honung", "tomatpuré", "krossade tomater", "vin", "vetemjöl", "muskot", "sambal oelek" ],
  "FRYST": ["färs", "ärtor", "sojafärs"],
  "KRYDDOR": ["salt", "peppar", "paprikapulver", "spiskummin", "curry", "kanel", "basilika", "oregano", "timjan", "rosmarin"]
}

const categoryOrder = ["FRUKT & GRÖNT", "MEJERI & OST", "BRÖD", "SKAFFERI", "FRYST", "KRYDDOR", "ÖVRIGT"]

// 2. Förbättrad getCategory som kollar minnet först
const getCategory = (item) => {
  const name = item.toLowerCase()
  
  // Kolla om du har valt en kategori för denna vara tidigare
  if (userCustomCategories.value[name]) {
    return userCustomCategories.value[name]
  }

  // Annars kör vanlig sökning
  for (const [cat, keywords] of Object.entries(categories)) {
    if (keywords.some(keyword => name.includes(keyword))) return cat
  }
  return "ÖVRIGT"
}

// 3. Spara ett nytt val
const setManualCategory = (itemName, newCat) => {
  userCustomCategories.value[itemName.toLowerCase()] = newCat
  localStorage.setItem('custom_shopping_cats', JSON.stringify(userCustomCategories.value))
}

// 4. Export-funktion för konsolen
const exportNewData = () => {
  // Vi skapar ett objekt där vi grupperar varorna per kategori
  const groupedExport = {};

  // Gå igenom alla dina sparade val i localStorage
  Object.entries(userCustomCategories.value).forEach(([itemName, category]) => {
    if (!groupedExport[category]) {
      groupedExport[category] = [];
    }
    groupedExport[category].push(itemName);
  });

  console.log("--- KOPIERA OCH LÄGG TILL I DIN KOD ---");
  
  // Vi skriver ut det snyggt formaterat
  Object.entries(groupedExport).forEach(([cat, items]) => {
    console.log(`${cat}: ${JSON.stringify(items)},`);
  });

  alert("Kolla konsolen (F12)! Din data är nu grupperad per kategori.");
};

// --- GRUPPERING ---
const groupedItems = computed(() => {
  const groups = localItems.value.reduce((acc, ing) => {
    const cat = getCategory(ing.item)
    if (!acc[cat]) acc[cat] = []
    acc[cat].push(ing)
    return acc
  }, {})
  
  const sortedGroups = {}
  categoryOrder.forEach(key => {
    if (groups[key]) sortedGroups[key] = groups[key]
  })
  return sortedGroups
})

// --- ÖVRIG LOGIK ---
const activeRecipes = computed(() => {
  // Här kan vi hämta recepten som är kopplade till listan via localStorage om vi vill
  return [] 
})

const toggleShopItem = (item) => {
  if (isEditMode.value) return
  shoppedItems.value.includes(item)
    ? shoppedItems.value = shoppedItems.value.filter(i => i !== item)
    : shoppedItems.value.push(item)
}

// Lägg i ShoppingListView.vue <script setup>
// Lägg till dessa i <script setup>
const unitOptions = ['st', 'g', 'kg', 'ml', 'L', 'förp', 'kruka', 'dl', 'msk', 'tsk']
const amountOptions = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

const newItemName = ref('')
const newItemAmount = ref(1)
const newItemUnit = ref('st')

const addNewItem = () => {
  if (newItemName.value.trim() === '') return

  const newItem = {
    item: newItemName.value.trim(),
    amount: newItemAmount.value,
    unit: newItemUnit.value,
    manual: true 
  }

  localItems.value.push(newItem)
  
  // Nollställ till standardvärden
  newItemName.value = ''
  newItemAmount.value = 1
  newItemUnit.value = 'st'
}

const updateAmount = (item, change) => {
  // Vi tillåter decimaler (t.ex. 1.5 L) men går aldrig under 0
  let val = parseFloat(item.amount) || 0;
  let step = 1;
  
  // Smartare steg: gram ändras med 100, ml med 50, annars 1
  const unit = item.unit.toLowerCase();
  if (unit === 'g') step = 100;
  if (unit === 'ml') step = 50;

  item.amount = Math.max(0, val + (change * step));
};

const removeItem = (itemToRemove) => {
  localItems.value = localItems.value.filter(i => i !== itemToRemove);
};
</script>

<template>

  <div class="shopping-page">
    <div class="content-wrapper">
      <div class="top-nav">
        <button class="text-btn" @click="emit('back')">✕ Stäng</button>
        <div class="mode-toggle">
          <button :class="{ activeEdit: isEditMode }" @click="isEditMode = true">Redigera</button>
          <button :class="{ activeShop: !isEditMode }" @click="isEditMode = false">I butiken</button>
        </div>
      </div>

      <header class="list-header">
        <h1>Handlingslista</h1>
        <p>{{ listData.title }}</p>
      </header>

      <main class="list-content">
        <div v-for="(items, category) in groupedItems" :key="category" class="category-group">
          <h2 class="category-title">{{ category }}</h2>
          
<div v-for="ing in items" :key="ing.item" 
     class="item-row" 
     :class="{ 'shopped': shoppedItems.includes(ing) && !isEditMode }"
     @click="toggleShopItem(ing)">
  
  <div class="item-main">
    <div v-if="!isEditMode" class="shop-check-box">
      <span v-if="shoppedItems.includes(ing)">✓</span>
    </div>

    <div class="item-text">
      <span class="item-name">{{ ing.item }}</span>
      <span class="item-qty">{{ ing.amount }} {{ ing.unit }}</span>
    </div>
  </div>

  <div v-if="isEditMode" class="edit-controls" @click.stop>
    <div v-if="category === 'FRUKT & GRÖNT' || category === 'MEJERI & OST' || category === 'BRÖD' || category === 'SKAFFERI' || category === 'FRYST' || category === 'KRYDDOR' || category === 'ÖVRIGT'" class="mini-picker">
      <select @change="(e) => setManualCategory(ing.item, e.target.value)">
        <option disabled selected>Byt kategori...</option>
        <option v-for="cat in categoryOrder.filter(c => c !== 'ÖVRIGT')" :key="cat" :value="cat">
          {{ cat }}
        </option>
      </select>
    </div>

    <button class="circ-btn" @click="updateAmount(ing, -1)">−</button>
    <button class="circ-btn" @click="updateAmount(ing, 1)">+</button>
    <button class="remove-btn" @click="removeItem(ing)">🗑</button>
  </div>
</div>
        </div>
<div v-if="isEditMode" class="add-item-container">
  <p class="add-label">Lägg till varor</p>
  <div class="add-input-grid">

        <input 
      v-model="newItemName" 
      type="text" 
      class="input-name"
      placeholder="Vara att lägga till..." 
      @keyup.enter="addNewItem"
    />
    
    <select v-model="newItemAmount" class="select-qty">
      <option v-for="n in amountOptions" :key="n" :value="n">{{ n }}</option>
    </select>

    <select v-model="newItemUnit" class="select-unit">
      <option v-for="unit in unitOptions" :key="unit" :value="unit">{{ unit }}</option>
    </select>

    <button class="add-btn" @click="addNewItem">+</button>
  </div>
</div>
      </main>

<footer class="admin-footer">
  <div class="admin-btns">
    <button class="export-btn" @click="exportNewData">📥 Exportera data</button>
    <button class="clear-data-btn" @click="clearCustomCategories">🗑️ Rensa minne</button>
  </div>
  <p>Används för att permanent lära appen nya varor eller nollställa lokala val.</p>
</footer>
    </div>
  </div>
</template>

<style scoped>
/* Återanvänder din snygga kompakta design från tidigare */
.shopping-page { min-height: 100vh; background: #fdfdfd; display: flex; justify-content: center; }
.content-wrapper { width: 100%; max-width: 600px; background: white; }

.category-title {
  font-size: 0.75rem;
  color: #42b883;
  padding: 18px 20px 6px;
  letter-spacing: 1px;
  font-weight: 800;
  text-transform: uppercase;
}

.item-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 20px;
  border-bottom: 1px solid #f9f9f9;
}

.item-name { font-weight: 600; font-size: 0.95rem; }
.item-qty { font-size: 0.8rem; color: #888; }
.shopped { opacity: 0.3; }

/* MINI PICKER STYLING */
.mini-picker select {
  font-size: 0.7rem;
  padding: 2px 5px;
  border-radius: 4px;
  border: 1px solid #eee;
  background: #fcfcfc;
  color: #42b883;
  outline: none;
}

/* ADMIN FOOTER */
.admin-footer {
  margin-top: 50px;
  padding: 30px;
  text-align: center;
  border-top: 1px dashed #eee;
}

.export-btn {
  background: #f0f0f0;
  border: 1px solid #ddd;
  padding: 8px 15px;
  border-radius: 8px;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  color: #666;
}

.admin-footer p { font-size: 0.7rem; color: #999; margin-top: 10px; }


.shopping-page {
  min-height: 100vh;
  background: #fdfdfd;
  display: flex;
  justify-content: center;
}

.content-wrapper {
  width: 100%;
  max-width: 600px;
  background: white;
  min-height: 100vh;
  box-shadow: 0 0 20px rgba(0,0,0,0.03);
}

.top-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: white;
  border-bottom: 1px solid #eee;
  position: sticky;
  top: 0;
  z-index: 10;
}

.mode-toggle {
  display: flex;
  background: #f0f0f0;
  padding: 5px;
  border-radius: 12px;
  gap: 5px;
}

.mode-toggle button {
  border: none;
  padding: 10px 20px;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 700;
  background: transparent;
  color: #777;
}

.mode-toggle button.activeEdit { background: #333; color: white; }
.mode-toggle button.activeShop { background: #42b883; color: white; }

.list-header { padding: 40px 20px 20px; }
.list-header h1 { margin: 0; font-size: 2rem; font-weight: 800; }
.list-header p { margin: 8px 0 0; color: #888; font-size: 1.1rem; }

/* --- NY KATEGORI-DESIGN --- */
.category-group { 
  margin-bottom: 5px; /* Mindre mellanrum mellan grupper för en kompakt vy */
}

.category-title {
  font-size: 0.75rem; /* Mindre rubrik */
  color: #42b883;
  padding: 18px 20px 6px; /* Mindre luft runt rubriken */
  letter-spacing: 1px;
  font-weight: 800;
  text-transform: uppercase;
}

.item-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 20px; /* Minskad padding (från 18px till 10px) */
  border-bottom: 1px solid #f9f9f9;
  cursor: pointer;
}

.item-row.shopped { opacity: 0.35; }
.item-main { 
  display: flex; 
  align-items: center; 
  gap: 15px; /* Något tätare mellan checkbox och text */
}

.shop-check-box {
  width: 26px; height: 26px;
  border: 2px solid #ddd;
  border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  color: #42b883; font-weight: 900;
}

.shop-check-box {
  width: 22px; /* Lite mindre checkboxar (från 26px) */
  height: 22px;
  border: 2px solid #ddd;
  border-radius: 6px;
  font-size: 0.8rem;
}

.item-text { display: flex; flex-direction: column; }
.item-name { 
  font-weight: 600; 
  font-size: 0.95rem; /* Mindre namn (från 1.05rem) */
  color: #333; 
}
.item-qty { font-size: 0.8rem; color: #777; margin-top: 2px; }

.edit-controls { display: flex; gap: 6px; align-items: center; }
.circ-btn {
  width: 30px; height: 30px;
  border-radius: 50%;
  border: 1px solid #eee;
  background: #f9f9f9;
  font-size: 1rem;
  display: flex; align-items: center; justify-content: center;
}

.remove-btn { background: none; border: none; font-size: 1.2rem; margin-left: 5px; opacity: 0.3; }
.text-btn { background: none; border: none; color: #888; font-weight: 600; font-size: 1rem; }
/* Uppdaterad styling för dropdowns */
.select-qty, .select-unit {
  padding: 8px;
  border-radius: 8px;
  border: 1px solid #ddd;
  background: white;
  font-size: 0.9rem;
  color: #333;
  cursor: pointer;
  appearance: none; /* Tar bort standard-pilen för ett renare utseende */
  text-align: center;
}

.select-qty { width: 50px; }
.select-unit { width: 70px; }

.input-name {
  flex: 1;
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid #ddd;
  font-size: 0.95rem;
  min-width: 0;
}

/* En liten touch för att visa att det är dropdowns */
.select-qty, .select-unit {
  background-image: url("data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 5px center;
  padding-right: 20px;
}
</style>