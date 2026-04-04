const express = require('express');
const puppeteer = require('puppeteer');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

// Ändra denna rad för att peka på rätt ställe oavsett var du startar ifrån
require('dotenv').config({ path: path.join(__dirname, '.env') }); 

const app = express();
// ... resten av koden
app.use(cors());
app.use(express.json());

const apiKey = process.env.GEMINI_API_KEY;
const recipeFilePath = path.join(__dirname, '../src/assets/recipe.json');

app.post('/api/scrape', async (req, res) => {
  const { url } = req.body;
  let browser;

  try {
    console.log("\n🚀 STARTAR IMPORT OCH SPARNING...");
    
    // --- STEG 1: SCRAPE ---
// Inuti din app.post('/api/scrape', ...)
    
    browser = await puppeteer.launch({ headless: "new" });
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
    
    let rawContent = "";

    if (url.includes("instagram.com")) {
      // Instagram-logik (OG-taggar)
      rawContent = await page.evaluate(() => {
        const meta = document.querySelector('meta[property="og:description"]');
        return meta ? meta.content : null;
      });
    } else {
      // Universell logik för receptsajter
      rawContent = await page.evaluate(() => {
        // Ta bort brus
        const junk = document.querySelectorAll('script, style, nav, footer, aside');
        junk.forEach(s => s.remove());
        return document.body.innerText;
      });
    }
    
    await browser.close();

    if (!rawContent) throw new Error("Kunde inte hämta text från Instagram.");

    // --- STEG 2: AI-BEARBETNING (MED STRÄNGA SVENSKA INSTRUKTIONER) ---
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`;
    
const prompt = `
Du är en expert på att omvandla ostrukturerade recept-texter till ett strikt JSON-format.
Allt resultat SKALL vara på svenska.

INSTRUKTIONER:
1. ID: Generera inte ID.
2. TAGS: Skapa 3-5 relevanta taggar.
3. KEYCOMPONENTS: Identifiera protein, fatBase och base.
4. INGREDIENSER:
   - Om mängd saknas (t.ex. garnering eller salt), sätt amount: null.
   - Om enhet är beskrivande (t.ex. "efter smak"), skriv det i unit-fältet.
   - Konvertera cups: 1 cup = 2.5 dl, 1/4 cup = 0.5 dl.
   - Använd fältet "section" (t.ex. "Sås", "Topping") om källan är uppdelad.
5. INSTRUKTIONER:
   - Skapa objekt med { "text": "...", "section": "..." }.
   - Max 20 ord per steg.

KVALITETSKONTROLL:
- Om källan anger orimliga mängder mjöl/stärkelse (t.ex. 2 cups för ett block tofu), korrigera till ca 0.5 dl.

TEXT ATT KONVERTERA:
"${rawContent}"

Svara ENDAST med ett giltigt JSON-objekt enligt detta format:
{
  "title": "",
  "description": "",
  "tags": [],
  "keyComponents": { "protein": "", "fatBase": "", "base": "" },
  "ingredients": [
    { "item": "", "amount": null, "unit": "", "section": "" }
  ],
  "instructions": [
    { "text": "", "section": "" }
  ]
}
`;

    const aiResponse = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });

    const aiData = await aiResponse.json();
    if (aiData.error) throw new Error(`AI-fel: ${aiData.error.message}`);

    const aiText = aiData.candidates[0].content.parts[0].text.replace(/```json|```/g, "").trim();
    const processedRecipe = JSON.parse(aiText);

    // --- STEG 3: SÄKER SPARNING ---
    const fileData = fs.readFileSync(recipeFilePath, 'utf8');
    const recipes = JSON.parse(fileData);

    // Kolla efter duplikat
    const exists = recipes.some(r => r.title.toLowerCase() === processedRecipe.title.toLowerCase());
    if (exists) {
      console.log(`⚠️ Receptet "${processedRecipe.title}" finns redan. Avbryter sparning.`);
      return res.json({ success: true, message: "Receptet fanns redan!", recipe: processedRecipe });
    }

    // Backup
    fs.writeFileSync(recipeFilePath + '.backup', fileData, 'utf8');

    // Beräkna nästa ID
    const nextId = recipes.length > 0 ? Math.max(...recipes.map(r => r.id)) + 1 : 1;
    const finalRecipe = { id: nextId, ...processedRecipe };

    recipes.push(finalRecipe);
    
    // Vi skriver till filen. För att behålla din stil använder vi 2 mellanslag i stringify.
    fs.writeFileSync(recipeFilePath, JSON.stringify(recipes, null, 2), 'utf8');

    console.log(`✅ SUCCÉ! "${finalRecipe.title}" sparades på svenska med ID ${nextId}.`);
    
    res.json({
      success: true,
      recipe: finalRecipe
    });

  } catch (error) {
    if (browser) await browser.close();
    console.error("❌ FEL:", error.message);
    res.status(500).json({ error: error.message });
  }
});

app.listen(3000, () => console.log('🚀 Backend körs på http://localhost:3000'));