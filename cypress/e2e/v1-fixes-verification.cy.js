// Lab 13 (4.3) – Test automat End-to-End pentru versiunea 1.0 (verificare fix-uri bug-uri)
// Acoperă: KAN-99 (RO/EN), KAN-100 (persistență preferințe după reload), KAN-101 (date contact pe hartă),
// KAN-102 (antete HTTP de securitate & lipsă X-Powered-By), KAN-82 (endpoint curs EUR/RON),
// KAN-104 (contrast preț Dark Mode + traduceri EN carduri în Rezervările mele + anulare).

const uid = Date.now();
const student = {
  name: 'Cosmin V1 Test',
  email: `cosmin.v1.${uid}@student.usv.ro`,
  phone: '0740 222 333',
  matricol: `V1${uid % 1000000}`,
  faculty: 'Facultatea de Inginerie Electrică și Știința Calculatoarelor',
  password: 'Parola123',
};

// Rezervăm peste 4 zile (> 24h în viitor), astfel încât anularea să respecte regula de 24h
const today = new Date();
const targetDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 4);
const targetIsInNextMonth = targetDate.getMonth() !== today.getMonth();

describe('Lab 13 – Verificare E2E v1.0 (fix-uri bug-uri KAN-99..102, KAN-104 și KAN-82)', () => {
  it('1. Verifică antetele HTTP de securitate (KAN-102) și endpoint-ul curs EUR/RON (KAN-82)', () => {
    cy.request('/api/health').then((res) => {
      expect(res.status).to.eq(200);
      expect(res.headers['x-content-type-options']).to.eq('nosniff');
      expect(res.headers['x-frame-options']).to.eq('DENY');
      expect(res.headers['referrer-policy']).to.eq('strict-origin-when-cross-origin');
      expect(res.headers['permissions-policy']).to.include('geolocation=()');
      expect(res.headers['x-powered-by']).to.be.undefined;
    });

    cy.request('/api/v1/settings/eur-rate').then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.rate).to.be.a('number').and.be.greaterThan(1);
    });
  });

  it('2. Verifică fluxul complet v1.0: RO/EN, persistență preferințe după refresh, contact hartă, Dark Mode & carduri EN în Rezervările mele', () => {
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

    cy.contains('h2', 'Facilități').should('be.visible');

    // 2. Comutare preferințe în Contul meu (KAN-99, KAN-100): Dark Mode ON, EN, EUR, Reminder 120m
    cy.intercept('PUT', '/api/v1/users/me/settings').as('saveSettings');

    cy.contains('.sc-nav-tab', 'Cont').click();
    cy.contains('h2', 'Contul meu').should('be.visible');

    // Dark Mode ON
    cy.contains('Mod întunecat (Dark Mode)').parent().parent().find('button').click();
    cy.wait('@saveSettings').its('response.statusCode').should('eq', 200);
    cy.get('body').should('have.class', 'dark');

    // Monedă EUR
    cy.contains('.sc-switch button', /^EUR$/).click();
    cy.wait('@saveSettings').its('response.statusCode').should('eq', 200);

    // Limbă EN (KAN-99)
    cy.contains('.sc-switch button', /^EN$/).click();
    cy.wait('@saveSettings').its('response.statusCode').should('eq', 200);

    // Verificare traducere imediată EN
    cy.contains('h2', 'My Account').should('be.visible');
    cy.contains('button', 'Help').should('be.visible');
    cy.contains('.sc-nav-tab', 'Map').should('be.visible');
    cy.contains('.sc-nav-tab', 'My Bookings').should('be.visible');

    // Reminder 120m
    cy.contains('button', '120m').click();
    cy.wait('@saveSettings').its('response.statusCode').should('eq', 200);

    // 3. Reload complet pentru verificarea persistenței preferințelor (KAN-100)
    cy.reload();
    cy.get('body').should('have.class', 'dark');
    cy.contains('h2', 'Facilities').should('be.visible');
    cy.contains('.sc-switch button', /^EN$/).should('have.class', 'active');
    cy.contains('.sc-switch button', /^EUR$/).should('have.class', 'active');

    // 4. Harta Campusului (KAN-101): verificare date contact și program în EN
    cy.contains('.sc-nav-tab', 'Map').click();
    cy.contains('h2', 'Campus Map').should('be.visible');
    cy.contains('4 active sports venues').should('be.visible');
    cy.contains('0230 216 147').should('be.visible');
    cy.contains('sport@usv.ro').should('be.visible');
    cy.contains('a', 'Call reception').should('have.attr', 'href').and('include', 'tel:');

    // 5. Rezervare din Hartă -> Plată -> Verificare card în „My Bookings” (KAN-104)
    cy.contains('button', 'Book here').click();
    cy.contains('Rezervă · alege data și ora').click();
    if (targetIsInNextMonth) {
      cy.get('[aria-label="Luna următoare"]').click();
    }
    cy.contains('button.sc-day', new RegExp(`^${targetDate.getDate()}$`)).click();
    cy.get('.sc-slot.free').should('have.length.greaterThan', 0);
    cy.get('.sc-slot.free').first().click();
    cy.contains('button', 'Continuă către rezumat').click();

    cy.contains('h2', 'Summary & payment').should('be.visible');
    cy.contains('button', 'Confirmă și plătește').click();
    cy.contains('h2', 'Booking confirmed').should('be.visible');

    cy.contains('.figma-header-desc', 'Booking code')
      .invoke('text')
      .then((text) => {
        const bookingCode = text.match(/SC-\d{6}-\d+/)[0];

        cy.contains('.sc-nav-tab', 'My Bookings').click();
        cy.contains('h2', 'My Bookings').should('be.visible');
        cy.contains(bookingCode).should('be.visible');

        // Verificare fix KAN-104: status și butoane traduse EN + contrast preț lizibil în Dark Mode
        cy.contains('Confirmed').should('be.visible');
        cy.contains('button', 'View QR Ticket').should('be.visible');
        cy.contains('button', 'Cancel').should('be.visible');
        cy.get('.booking-price-text')
          .first()
          .should('be.visible')
          .and('contain', 'EUR')
          .and(($el) => {
            // În Dark Mode culoarea textului NU trebuie să mai fie dark navy (#0B1F3A -> rgb(11, 31, 58))
            const color = window.getComputedStyle($el[0]).color;
            expect(color).not.to.eq('rgb(11, 31, 58)');
          });

        // Anulare rezervare și verificare card tradus în „History & Cancelled”
        cy.contains('button', /^Cancel$/).click();
        cy.contains('h3', 'Anulează rezervarea?').should('be.visible');
        cy.get('select').select('Schimbare de program');
        cy.contains('button', 'Confirmă anularea').click();

        cy.contains('button', /History & Cancelled/).click();
        cy.contains(bookingCode).should('be.visible');
        cy.contains('Cancelled').should('be.visible');
        cy.contains('Booking cancelled · Slot released').should('be.visible');
      });
  });
});
