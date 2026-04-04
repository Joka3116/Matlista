// src/services/api.js
const API_BASE_URL = 'http://192.168.0.59:3000/api'; // Din nuvarande IP för mobilen

export const apiService = {
  async importFromUrl(url) {
    const response = await fetch(`${API_BASE_URL}/scrape`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url })
    });

    if (!response.ok) {
      throw new Error("Kunde inte nå servern eller läsa receptet.");
    }

    return await response.json();
  }
};