<script setup>
import { ref, computed } from 'vue'
// Vi hämtar våra konstanter för att slippa ha dem hårdkodade här
import { CATEGORY_ORDER, UNIT_OPTIONS, DEFAULT_CATEGORIES } from '../../utils/constants'

const props = defineProps({
  items: { type: Array, required: true }
})
const emit = defineEmits(['update:items'])

// --- STATE FÖR NY VARA ---
const newItemName = ref('')
const newItemAmount = ref(1)
const newItemUnit = ref('st')
const amountOptions = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

// --- KATEGORISERINGSLOGIK ---
const userCustomCategories = ref(JSON.parse(localStorage.getItem('custom_shopping_cats') || '{}'))

const getCategory = (item) => {
  const name = item.toLowerCase()
  if (userCustomCategories.value[name]) return userCustomCategories.value[name]
  for (const [cat, keywords] of Object.entries(DEFAULT_CATEGORIES)) {
    if (keywords.some(keyword => name.includes(keyword))) return cat
  }
  return "ÖVRIGT"
}

const setManualCategory = (itemName, newCat) => {
  userCustomCategories.value[itemName.toLowerCase()] = newCat
  localStorage.setItem('custom_shopping_cats', JSON.stringify(userCustomCategories.value))
  // Vi triggar en uppdatering av hela listan för att Vue ska gruppera om
  emit('update:items', [...props.items])
}

// --- GRUPPERING ---
const groupedItems = computed(() => {
  const groups = props.items.reduce((acc, ing) => {
    const cat = getCategory(ing.item)
    if (!acc[cat]) acc[cat] = []
    acc[cat].push(ing)
    return acc
  }, {})
  
  const sortedGroups = {}
  CATEGORY_ORDER.forEach(key => {
    if (groups[key]) sortedGroups[key] = groups[key]
  })
  return sortedGroups
})

// --- FUNKTIONER (Ändra mängd/Ta bort) ---
const addNewItem = () => {
  if (newItemName.value.trim() === '') return
  const newItem = {
    item: newItemName.value.trim(),
    amount: newItemAmount.value,
    unit: newItemUnit.value,
    manual: true 
  }
  emit('update:items', [...props.items, newItem])
  newItemName.value = ''; newItemAmount.value = 1; newItemUnit.value = 'st'
}

const updateAmount = (item, change) => {
  let step = 1
  const unit = item.unit.toLowerCase()
  if (unit === 'g') step = 100
  if (unit === 'ml') step = 50
  item.amount = Math.max(0, (parseFloat(item.amount) || 0) + (change * step))
  emit('update:items', [...props.items])
}

const removeItem = (itemToRemove) => {
  emit('update:items', props.items.filter(i => i !== itemToRemove))
}
</script>

<template>
  <main class="list-content">
    <div v-for="(itemsInSection, category) in groupedItems" :key="category" class="category-group">
      <h2 class="category-title">{{ category }}</h2>
      
      <div v-for="ing in itemsInSection" :key="ing.item" class="item-row">
        <div class="item-main">
          <div class="item-text">
            <span class="item-name">{{ ing.item }}</span>
            <span class="item-qty">{{ ing.amount }} {{ ing.unit }}</span>
          </div>
        </div>

        <div class="edit-controls" @click.stop>
          <div class="mini-picker">
            <select @change="(e) => setManualCategory(ing.item, e.target.value)">
              <option disabled selected>Byt...</option>
              <option v-for="cat in CATEGORY_ORDER.filter(c => c !== 'ÖVRIGT')" :key="cat" :value="cat">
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

    <div class="compact-add-item">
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
          <option v-for="unit in UNIT_OPTIONS" :key="unit" :value="unit">{{ unit }}</option>
        </select>
        <button class="add-btn-small" @click="addNewItem">+</button>
      </div>
    </div>
  </main>
</template>

<style scoped>
/* Här har jag kopierat EXAKT den CSS du hade i din stora fil */
.list-content { padding-bottom: 100px;
    width: 90%;

}

.category-group { margin-bottom: 5px; }
.category-title {
  font-size: 0.7rem; color: #42b883; padding: 15px 20px 4px; letter-spacing: 1px;
  font-weight: 900; text-transform: uppercase; opacity: 0.8;
}

.item-row {
  display: flex; justify-content: space-between; align-items: center;
  padding: 8px 20px; border-bottom: 1px solid #fcfcfc;
}

.item-main { display: flex; align-items: center; gap: 12px; }
.item-text { display: flex; flex-direction: column; }
.item-name { font-weight: 600; font-size: 0.9rem; color: #333; }
.item-qty { font-size: 0.75rem; color: #999; margin-top: 1px; }

.edit-controls { display: flex; gap: 8px; align-items: center; }
.mini-picker select { font-size: 0.65rem; border: 1px solid #eee; padding: 2px 4px; border-radius: 4px; color: #42b883; background: #fff; }

.amount-stepper { display: flex; gap: 2px; }
.amount-stepper button {
  width: 26px; height: 26px; border: 1px solid #eee; background: #fff;
  border-radius: 6px; font-size: 1rem; display: flex; align-items: center; justify-content: center; cursor: pointer;
}

.remove-btn-small { background: none; border: none; font-size: 1rem; opacity: 0.2; cursor: pointer; padding: 5px; }
.remove-btn-small:hover { opacity: 1; color: #ff5252; }

.compact-add-item { padding: 15px 20px; background: #fcfcfc; border-bottom: 1px solid #f0f0f0; }
.add-input-grid { display: flex; gap: 8px; }
.input-name { flex: 1; border: 1px solid #eee; padding: 8px 12px; border-radius: 8px; outline: none; font-size: 0.9rem; }
.select-qty, .select-unit { border: 1px solid #eee; padding: 8px; border-radius: 8px; font-size: 0.85rem; background: white; }
.add-btn-small { background: #42b883; color: white; border: none; width: 36px; height: 36px; border-radius: 8px; font-weight: bold; cursor: pointer; }
</style>