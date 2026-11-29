// Configurare Cypress pentru testele end-to-end (KAN-76, Laboratorul 10)
// Rulare: aplicatia pornita (backend pe 5000, frontend cu `npm run dev` pe 3000), apoi
//   npm run cy:open   -> interfata grafica Cypress (alegi testul si il urmaresti pas cu pas)
//   npm run cy:run    -> ruleaza toate testele in terminal (fara interfata)
import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:3000',
    // Aplicatia este gandita pentru telefon, deci testam pe un ecran de telefon
    viewportWidth: 430,
    viewportHeight: 932,
    // Backend-ul are nevoie uneori de cateva secunde (ex. prima interogare dupa pornire)
    defaultCommandTimeout: 10000,
    supportFile: false,
    video: false,
  },
});
