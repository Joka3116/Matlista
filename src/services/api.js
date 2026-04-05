// src/services/api.js

/**
 * Dynamisk adresshantering:
 * window.location.hostname känner av om du kör på localhost, 172.x.x.x eller 192.x.x.x
 * och kopplar ihop det med din backend på port 3000.
 */
const currentHost = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
const API_BASE_URL = `http://${currentHost}:3000/api`;

export const apiService = {
  async importFromUrl(url) {
    // Skapar en timer som avbryter anropet efter 15 sekunder (AI-skrapning kan ta tid)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      console.log(`Anropar API: ${API_BASE_URL}/scrape med URL: ${url}`);

      const response = await fetch(`${API_BASE_URL}/scrape`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url }),
        signal: controller.signal // Kopplar timern till anropet
      });

      // Vi rensar timern så fort vi får svar
      clearTimeout(timeoutId);

      // Om servern svarar men med ett fel (t.ex. 404 eller 500)
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Serverfel (${response.status}). Kontrollera backend-loggen.`);
      }

      const data = await response.json();

      // Validera att vi faktiskt fick ett recept tillbaka
      if (!data || !data.recipe) {
        throw new Error("Servern svarade, men inget recept kunde hittas i länken.");
      }

      return data;

    } catch (error) {
      clearTimeout(timeoutId);

      // Hantera specifika nätverksfel
      if (error.name === 'AbortError') {
        throw new Error("Importen tog för lång tid. Prova igen eller kolla om länken är skyddad.");
      }
      
      if (error.message.includes('Failed to fetch')) {
        throw new Error(`Kunde inte ansluta till servern på ${API_BASE_URL}. Kontrollera att backend körs.`);
      }

      console.error("API Service Error:", error);
      throw error;
    }
  }
};