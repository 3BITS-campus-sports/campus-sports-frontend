// TC-E2E-01 (Testiny) / KAN-76
// Flux complet al unui student nou: creare cont -> rezervare Teren de tenis pentru maine ->
// plata -> bilet cu cod QR -> rezervarea apare in „Rezervarile mele”.
// Testul foloseste aplicatia reala (frontend + backend + PostgreSQL), fara date simulate.

// Date unice la fiecare rulare, ca emailul si numarul matricol sa nu existe deja in baza de date
const uid = Date.now();
const student = {
  name: 'Student Cypress',
  email: `cypress.${uid}@stud.usv.ro`,
  phone: '0744 555 666',
  matricol: `CY${uid % 1000000}`,
  faculty: 'Facultatea de Inginerie Electrică și Știința Calculatoarelor',
  password: 'Parola123',
};

// Ziua de maine (ora locala): mereu in viitor, deci are intervale libere
const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
const tomorrowIsInNextMonth = tomorrow.getMonth() !== new Date().getMonth();

describe('TC-E2E-01 Rezervare completă pentru un student nou', () => {
  it('creează contul, rezervă și plătește, apoi găsește rezervarea în „Rezervările mele”', () => {
    // 1. Creare cont Student
    cy.visit('/');
    cy.contains('Creează un cont').click();
    cy.contains('[role="radio"]', 'Student').click();
    cy.get('input[placeholder="Ana Popescu"]').type(student.name);
    cy.get('input[type="email"]').type(student.email);
    cy.get('input[type="tel"]').type(student.phone);
    cy.get('input[placeholder="ex. 1234/2023"]').type(student.matricol);
    cy.get('input[placeholder^="ex. Inginerie"]').type(student.faculty);
    cy.get('input[type="password"]').type(student.password);
    cy.get('.sc-consent').click();
    cy.get('button[type="submit"]').click();

    // Dupa creare, utilizatorul ajunge pe ecranul Facilitati
    cy.contains('h2', 'Facilități').should('be.visible');

    // 2. Alegerea facilitatii si a intervalului
    cy.contains('.sc-facility-card', 'Teren de tenis').click();
    cy.contains('Rezervă · alege data și ora').click();
    if (tomorrowIsInNextMonth) {
      cy.get('[aria-label="Luna următoare"]').click();
    }
    cy.contains('button.sc-day', new RegExp(`^${tomorrow.getDate()}$`)).click();
    cy.get('.sc-slot.free').should('have.length.greaterThan', 0);
    cy.get('.sc-slot.free').last().click();
    cy.contains('button', 'Continuă către rezumat').click();

    // 3. Rezumat: tariful de 40 RON cu 50% reducere de student -> 20 RON
    cy.contains('h2', 'Rezumat și plată').should('be.visible');
    cy.contains('button', 'Confirmă și plătește').should('contain', '20').click();

    // 4. Bilet confirmat cu cod QR
    cy.contains('h2', 'Rezervare confirmată').should('be.visible');
    cy.get('img[alt^="Cod QR pentru rezervarea"]').should('be.visible');

    // 5. Rezervarea apare in „Rezervarile mele”, cu acelasi cod
    cy.contains('.figma-header-desc', 'Cod rezervare')
      .invoke('text')
      .then((text) => {
        const bookingCode = text.match(/SC-\d{6}-\d+/)[0];
        cy.contains('.sc-nav-tab', 'Rezervările mele').click();
        cy.contains(bookingCode).should('be.visible');
      });
  });
});
