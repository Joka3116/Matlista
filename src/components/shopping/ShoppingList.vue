<script setup>
import { ref } from 'vue'
import ShoppingEditor from './ShoppingEditor.vue'
import ShoppingMode from './ShoppingMode.vue'

const props = defineProps({
  listData: { type: Object, required: true }
})
const emit = defineEmits(['back'])

const isEditMode = ref(true)
const localItems = ref([...props.listData.items])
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
      </header>

      <ShoppingEditor 
        v-if="isEditMode" 
        :items="localItems" 
        @update:items="val => localItems = val" 
      />
      <ShoppingMode 
        v-else 
        :items="localItems" 
      />
    </div>
  </div>
</template>

<style scoped>
/* --- BAS-LAYOUT SOM CENTRERAR ALLT --- */
.shopping-page { 
  min-height: 100vh; 
  background: #fdfdfd; 
  display: flex; 
  justify-content: center; 
  width: 100%;
}

/* --- DETTA ÄR RAMEN (DIN 80% / 500PX BREDD) --- */
.content-wrapper { 
  width: 100%; 
  max-width: 500px; 
  background: white; 
  min-height: 100vh; 
  box-shadow: 0 0 20px rgba(0,0,0,0.02); 
}

/* --- NAVIGATION & MODESWITCH --- */
.top-nav {
  display: flex; 
  justify-content: space-between; 
  align-items: center;
  padding: 12px 20px; 
  border-bottom: 1px solid #f0f0f0; 
  background: white;
  position: sticky; 
  top: 0; 
  z-index: 10;
}

.mode-toggle { 
  display: flex; 
  background: #f5f5f5; 
  padding: 4px; 
  border-radius: 10px; 
  gap: 4px; 
}

.mode-toggle button { 
  border: none; 
  padding: 6px 14px; 
  border-radius: 8px; 
  font-size: 0.8rem; 
  font-weight: 700; 
  color: #777; 
  background: transparent; 
  cursor: pointer; 
}

.mode-toggle button.activeEdit { 
  background: #333; 
  color: white; 
}

.mode-toggle button.activeShop { 
  background: var(--primary-green); 
  color: white; 
}

.list-header { 
  padding: 20px 20px 10px; 
  text-align: center; 
}

.list-header h1 { 
  margin: 0; 
  font-size: 1.6rem; 
  font-weight: 900; 
  letter-spacing: -0.5px; 
}

.text-btn { 
  background: none; 
  border: none; 
  color: #aaa; 
  font-weight: 700; 
  cursor: pointer; 
}
</style>