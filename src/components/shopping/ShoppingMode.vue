<script setup>
import { ref, computed } from 'vue'
import { CATEGORY_ORDER, DEFAULT_CATEGORIES } from '../../utils/constants'

const props = defineProps({
  items: { type: Array, required: true }
})

const checkedItems = ref([])

// --- KATEGORISERINGSLOGIK (Samma som i editorn för konsekvens) ---
const userCustomCategories = JSON.parse(localStorage.getItem('custom_shopping_cats') || '{}')

const getCategory = (item) => {
  const name = item.toLowerCase()
  // 1. Kolla manuella val
  if (userCustomCategories[name]) return userCustomCategories[name]
  // 2. Kolla nyckelord
  for (const [cat, keywords] of Object.entries(DEFAULT_CATEGORIES)) {
    if (keywords.some(keyword => name.includes(keyword))) return cat
  }
  return "ÖVRIGT"
}

// --- GRUPPERING FÖR BUTIKEN ---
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

const toggleItem = (item) => {
  const index = checkedItems.value.indexOf(item)
  if (index > -1) checkedItems.value.splice(index, 1)
  else checkedItems.value.push(item)
}
</script>

<template>
  <div class="shop-view">
    <div v-for="(itemsInSection, category) in groupedItems" :key="category" class="category-group">
      <h2 class="category-title">{{ category }}</h2>
      
      <div v-for="ing in itemsInSection" :key="ing.item" 
           class="item-row" 
           :class="{ 'shopped': checkedItems.includes(ing) }"
           @click="toggleItem(ing)">
        
        <div class="item-main">
          <div class="shop-check-box">
            <span v-if="checkedItems.includes(ing)">✓</span>
          </div>
          <div class="item-text">
            <span class="item-name">{{ ing.item }}</span>
            <span class="item-qty">{{ ing.amount }} {{ ing.unit }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* --- EXAKT SAMMA CSS SOM I DIT STORA DOKUMENT --- */
.category-group { margin-bottom: 5px; }

.category-title {
  font-size: 0.7rem; 
  color: var(--primary-green); 
  padding: 15px 20px 4px; 
  letter-spacing: 1px;
  font-weight: 900; 
  text-transform: uppercase; 
  opacity: 0.8;
}

.item-row {
  display: flex; 
  justify-content: space-between; 
  align-items: center;
  padding: 12px 20px; 
  border-bottom: 1px solid #fcfcfc;
  cursor: pointer;
}

.item-row.shopped { 
  opacity: 0.3; 
  text-decoration: line-through; 
}

.item-main { 
  display: flex; 
  align-items: center; 
  gap: 12px; 
}

.shop-check-box {
  width: 22px; 
  height: 22px; 
  border: 2px solid #ddd; 
  border-radius: 7px;
  display: flex; 
  align-items: center; 
  justify-content: center; 
  color: var(--primary-green); 
  font-size: 0.8rem;
  flex-shrink: 0;
}

.item-text { 
  display: flex; 
  flex-direction: column; 
}

.item-name { 
  font-weight: 600; 
  font-size: 0.95rem; 
  color: #333; 
}

.item-qty { 
  font-size: 0.8rem; 
  color: #999; 
  margin-top: 1px; 
}
</style>