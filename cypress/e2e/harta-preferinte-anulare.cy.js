// TC-E2E-02 (Testiny) / KAN-78 (Jira) – Autor: Flocea Cosmin Gabriel
// Flux E2E individual: creare cont Student -> Contul meu (profil salvat, RBAC, Dark Mode, EUR/RON) ->
// Harta Campusului USV -> rezervare facilitate pentru o data la > 24h -> plata + bilet QR ->
// anulare rezervare din „Rezervarile mele” si verificare in „Istoric & Anulate”.

const uid = Date.now();
const student = {
  name: 'Cosmin Cypress',
  email: `cosmin.cy.${uid}@student.usv.ro`,
  phone: '0740 111 222',
  matricol: `CF${uid % 1000000}`,
  faculty: 'Facultatea de Inginerie Electrică și Știința Calculatoarelor',
  password: 'Parola123',
};

// Rezervam peste 3 zile (> 24h in viitor), astfel incat anularea sa respecte regula de 24h
const today = new Date();
const targetDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3);
const targetIsInNextMonth = targetDate.getMonth() !== today.getMonth();

describe('TC-E2E-02 Hartă campus, preferințe cont (RBAC/Dark Mode/EUR) și anulare rezervare', () => {
  it('parcurge profilul, harta USV, rezervarea cu QR și anularea din Rezervările mele', () => {
    // 1. Creare cont nou de Student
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

    cy.contains('h2', 'Facilități').should('be.visible');

    // 2. Contul meu: verificare profil salvat, protecție RBAC (KAN-68) și preferințe (Dark Mode & EUR)
    cy.contains('.sc-nav-tab', 'Cont').click();
    cy.contains(student.name).should('be.visible');
    cy.contains(student.matricol).should('be.visible');

    // Un cont de Student nu trebuie să vadă butoanele Admin / Recepție
    cy.contains('Panou Administrare Baze de Date').should('not.exist');
    cy.contains('Recepție (Scanare & Validare QR)').should('not.exist');

    // Comutare Dark Mode ON -> verificare clasa body.dark -> OFF
    cy.contains('Mod întunecat (Dark Mode)')
      .parent()
      .parent()
      .find('button')
      .click();
    cy.get('body').should('have.class', 'dark');
    cy.contains('Mod întunecat (Dark Mode)')
      .parent()
      .parent()
      .find('button')
      .click();
    cy.get('body').should('not.have.class', 'dark');

    // Comutare monedă EUR -> RON
    cy.contains('button', /^EUR$/).click().should('have.class', 'active');
    cy.contains('button', /^RON$/).click().should('have.class', 'active');

    // 3. Harta Campusului USV: verificare hartă și deschidere facilitate direct din hartă
    cy.contains('.sc-nav-tab', 'Hartă').click();
    cy.contains('Campus USV Suceava').should('be.visible');
    cy.contains('4 baze sportive active').should('be.visible');
    cy.contains('button', 'Rezervă aici').click();

    // 4. Alegere dată (> 24h) + interval liber + plată + bilet QR
    cy.contains('Rezervă · alege data și ora').click();
    if (targetIsInNextMonth) {
      cy.get('[aria-label="Luna următoare"]').click();
    }
    cy.contains('button.sc-day', new RegExp(`^${targetDate.getDate()}$`)).click();
    cy.get('.sc-slot.free').should('have.length.greaterThan', 0);
    cy.get('.sc-slot.free').first().click();
    cy.contains('button', 'Continuă către rezumat').click();

    cy.contains('h2', 'Rezumat și plată').should('be.visible');
    cy.contains('button', 'Confirmă și plătește').click();

    cy.contains('h2', 'Rezervare confirmată').should('be.visible');
    cy.get('img[alt^="Cod QR pentru rezervarea"]').should('be.visible');

    // 5. Extrage codul rezervării, mergi la „Rezervările mele” și anulează rezervarea
    cy.contains('.figma-header-desc', 'Cod rezervare')
      .invoke('text')
      .then((text) => {
        const bookingCode = text.match(/SC-\d{6}-\d+/)[0];

        cy.contains('.sc-nav-tab', 'Rezervările mele').click();
        cy.contains(bookingCode).should('be.visible');
        cy.contains('Confirmată').should('be.visible');

        // Deschide modalul de anulare și confirmă
        cy.contains('button', 'Anulează').click();
        cy.contains('h3', 'Anulează rezervarea?').should('be.visible');
        cy.get('select').select('Schimbare de program');
        cy.contains('button', 'Confirmă anularea').click();

        // Verifică confirmarea anulării și mutarea în Istoric & Anulate
        cy.contains('Rezervarea a fost anulată cu succes!').should('be.visible');
        cy.contains('button', /Istoric & Anulate/).click();
        cy.contains(bookingCode).should('be.visible');
        cy.contains('Anulată').should('be.visible');
      });
  });
});
