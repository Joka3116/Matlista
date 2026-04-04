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
        <h1>Inköpslista</h1>
        <div v-if="listData.recipes && listData.recipes.length > 0" class="source-info">
          <p>Handlar för:</p>
          <div class="recipe-pills">
            <span v-for="r in listData.recipes" :key="r.id" class="recipe-pill">
              {{ r.title }}
            </span>
          </div>
        </div>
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
              <div class="mini-picker">
                <select @change="(e) => setManualCategory(ing.item, e.target.value)">
                  <option disabled selected>Byt...</option>
                  <option v-for="cat in categoryOrder.filter(c => c !== 'ÖVRIGT')" :key="cat" :value="cat">
                    {{ cat }}
                  </option>
                </select>
              </div>
              <div class="amount-stepper">
                <button @click="updateAmount(ing, -1)">−</button>
                <button @click="updateAmount(ing, 1)">+</button>
              </div>
              <button class="remove-btn-small" @click="removeItem(ing)">🗑</button>
            </div>
          </div>
        </div>
                <div v-if="isEditMode" class="compact-add-item">
          <div class="add-input-grid">
            <input 
              v-model="newItemName" 
              type="text" 
              class="input-name"
              placeholder="Lägg till vara..." 
              @keyup.enter="addNewItem"
            />
            <select v-model="newItemAmount" class="select-qty">
              <option v-for="n in amountOptions" :key="n" :value="n">{{ n }}</option>
            </select>
            <select v-model="newItemUnit" class="select-unit">
              <option v-for="unit in unitOptions" :key="unit" :value="unit">{{ unit }}</option>
            </select>
            <button class="add-btn-small" @click="addNewItem">+</button>
          </div>
        </div>
      </main>

      <footer class="admin-footer-compact">
        <div class="admin-btns">
          <button class="export-btn-small" @click="exportNewData">Export</button>
          <button class="clear-btn-small" @click="clearCustomCategories">Rensa</button>
        </div>
      </footer>
    </div>
  </div>
</template>

<style scoped>
/* --- BAS-LAYOUT --- */
.shopping-page { min-height: 100vh; background: #fdfdfd; display: flex; justify-content: center; }
.content-wrapper { width: 100%; max-width: 500px; background: white; min-height: 100vh; box-shadow: 0 0 20px rgba(0,0,0,0.02); }

/* --- NAV & HEADER --- */
.top-nav {
  display: flex; justify-content: space-between; align-items: center;
  padding: 12px 20px; border-bottom: 1px solid #f0f0f0; background: white;
  position: sticky; top: 0; z-index: 10;
}
.mode-toggle { display: flex; background: #f5f5f5; padding: 4px; border-radius: 10px; gap: 4px; }
.mode-toggle button { border: none; padding: 6px 14px; border-radius: 8px; font-size: 0.8rem; font-weight: 700; color: #777; background: transparent; cursor: pointer; }
.mode-toggle button.activeEdit { background: #333; color: white; }
.mode-toggle button.activeShop { background: #42b883; color: white; }

.list-header { padding: 20px 20px 10px; text-align: center; }
.list-header h1 { margin: 0; font-size: 1.6rem; font-weight: 900; letter-spacing: -0.5px; }

.source-info { margin-top: 8px; font-size: 0.8rem; color: #999; }
.recipe-pills { display: flex; flex-wrap: wrap; gap: 5px; justify-content: center; margin-top: 5px; }
.recipe-pill { background: #f0f9f4; color: #42b883; padding: 3px 10px; border-radius: 10px; font-size: 0.75rem; font-weight: 600; }

/* --- ADD ITEM (KOMPAKT) --- */
.compact-add-item { padding: 15px 20px; background: #fcfcfc; border-bottom: 1px solid #f0f0f0; }
.add-input-grid { display: flex; gap: 8px; }
.input-name { flex: 1; border: 1px solid #eee; padding: 8px 12px; border-radius: 8px; outline: none; font-size: 0.9rem; }
.select-qty, .select-unit { border: 1px solid #eee; padding: 8px; border-radius: 8px; font-size: 0.85rem; background: white; }
.add-btn-small { background: #42b883; color: white; border: none; width: 36px; height: 36px; border-radius: 8px; font-weight: bold; cursor: pointer; }

/* --- LIST CONTENT --- */
.category-group { margin-bottom: 5px; }
.category-title {
  font-size: 0.7rem; color: #42b883; padding: 15px 20px 4px; letter-spacing: 1px;
  font-weight: 900; text-transform: uppercase; opacity: 0.8;
}

.item-row {
  display: flex; justify-content: space-between; align-items: center;
  padding: 8px 20px; border-bottom: 1px solid #fcfcfc; cursor: pointer;
}
.item-row.shopped { opacity: 0.3; text-decoration: line-through; }
.item-main { display: flex; align-items: center; gap: 12px; }
.shop-check-box {
  width: 20px; height: 20px; border: 2px solid #ddd; border-radius: 6px;
  display: flex; align-items: center; justify-content: center; color: #42b883; font-size: 0.7rem;
}
.item-text { display: flex; flex-direction: column; }
.item-name { font-weight: 600; font-size: 0.9rem; color: #333; }
.item-qty { font-size: 0.75rem; color: #999; margin-top: 1px; }

/* --- EDIT CONTROLS --- */
.edit-controls { display: flex; gap: 8px; align-items: center; }
.mini-picker select { font-size: 0.65rem; border: 1px solid #eee; padding: 2px 4px; border-radius: 4px; color: #42b883; background: #fff; }
.amount-stepper { display: flex; gap: 2px; }
.amount-stepper button {
  width: 26px; height: 26px; border: 1px solid #eee; background: #fff;
  border-radius: 6px; font-size: 1rem; display: flex; align-items: center; justify-content: center; cursor: pointer;
}
.remove-btn-small { background: none; border: none; font-size: 1rem; opacity: 0.2; cursor: pointer; padding: 5px; }
.remove-btn-small:hover { opacity: 1; color: #ff5252; }

/* --- FOOTER --- */
.admin-footer-compact { padding: 20px; text-align: center; opacity: 0.5; }
.admin-btns { display: flex; justify-content: center; gap: 10px; }
.export-btn-small, .clear-btn-small { background: none; border: 1px solid #ddd; padding: 4px 12px; border-radius: 6px; font-size: 0.7rem; font-weight: 600; color: #888; cursor: pointer; }
.text-btn { background: none; border: none; color: #aaa; font-weight: 700; cursor: pointer; }


</style>