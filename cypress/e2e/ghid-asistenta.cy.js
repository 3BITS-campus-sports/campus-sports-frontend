// Test automat E2E – Ghid & Asistență Campus Sports (KAN-63)
// Corespunde cazului de test TC-FUNC-09 din planul Testiny.

const TITLU_GHID = 'Ghid & Asistență Campus Sports';

const sectiuni = [
  { titlu: '1. Cum fac o rezervare online?', continut: 'Continuă spre plată' },
  { titlu: '2. Cum intru la teren/sală cu biletul QR?', continut: 'cod QR criptat' },
  { titlu: '3. Care este politica de anulare (24h)?', continut: 'cel puțin 24 de ore' },
  { titlu: '4. Ce reduceri se aplică la tarife?', continut: '50% reducere' },
];

describe('Ghid & Asistență (TC-FUNC-09)', () => {
  beforeEach(() => {
    cy.visit('/');
    cy.contains('button', 'Ajutor').should('be.visible').click();
  });

  it('deschide ghidul cu prima secțiune activă și datele de contact', () => {
    cy.contains('h3', TITLU_GHID).should('be.visible');
    cy.contains(sectiuni[0].continut).should('be.visible');
    cy.contains('Recepție Baza Sportivă USV').should('be.visible');
    cy.contains('sport@usv.ro').should('be.visible');
  });

  it('extinde fiecare secțiune, câte una pe rând', () => {
    sectiuni.slice(1).forEach((s, i) => {
      cy.contains('span', s.titlu).click();
      cy.contains(s.continut).should('be.visible');
      // secțiunea deschisă anterior se închide
      cy.contains(sectiuni[i].continut).should('not.exist');
    });
  });

  it('se închide din butonul „Am înțeles, închide ghidul”', () => {
    cy.contains('button', 'Am înțeles, închide ghidul').click();
    cy.contains(TITLU_GHID).should('not.exist');
  });

  it('se închide din butonul ✕', () => {
    cy.contains('h3', TITLU_GHID).parent().find('button').click();
    cy.contains(TITLU_GHID).should('not.exist');
  });
});
