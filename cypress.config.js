import { defineConfig } from 'cypress';

// Lab 10 – Test automat end-to-end pentru UI (KAN-63, TC-FUNC-09)
// Inainte de rulare: frontend-ul pornit cu `npm run dev` (http://localhost:3000)
export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:3000',
    supportFile: false,
    specPattern: 'cypress/e2e/**/*.cy.js',
    viewportWidth: 1280,
    viewportHeight: 800,
    video: false,
  },
});
