import React, { useState, useEffect } from 'react';
import { decorHero1, decorHero2, logoBall } from '../constants/figmaAssets';
import { formatAmount } from '../constants/dateTimeHelpers';
import { t } from '../constants/translations';

const AUTH_SCREENS = ['login', 'register'];

export default function Header({
  currentScreen,
  setCurrentScreen,
  authToken,
  lang,
  setLang,
  currency,
  setCurrency,
  onOpenHelp,
  onOpenAccount,
  selectedFacility,
  booking
}) {
  // v1.0 (KAN-82): data și ora live în antet
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);
  const liveClock = now.toLocaleString(lang === 'en' ? 'en-GB' : 'ro-RO', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <header className="figma-header sc-hero">
      <img className="sc-hero-decor sc-hero-decor-1" src={decorHero1} alt="" />
      <img className="sc-hero-decor sc-hero-decor-2" src={decorHero2} alt="" />

      <div className="sc-hero-bar">
        <button
          className="sc-brand"
          onClick={() => setCurrentScreen(authToken ? 'facilities' : 'login')}
        >
          <span className="sc-logo"><img src={logoBall} alt="" /></span>
          Sport Campus
        </button>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button className="sc-header-action" type="button" onClick={onOpenHelp}>
            {t(lang, 'help')}
          </button>
          {!AUTH_SCREENS.includes(currentScreen) && (
            <button className="sc-header-action" onClick={onOpenAccount}>
              {t(lang, 'myAccount')}
            </button>
          )}
        </div>
      </div>

      <div className="sc-hero-switches">
        <div className="sc-switch" role="group" aria-label={t(lang, 'langTitle')}>
          <button className={lang === 'ro' ? 'active' : ''} onClick={() => setLang('ro')}>RO</button>
          <button className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')}>EN</button>
        </div>
        <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.78)', fontWeight: 600 }}>
          🕒 {liveClock}
        </span>
        <div className="sc-switch" role="group" aria-label={t(lang, 'currencyTitle')}>
          <button className={currency === 'RON' ? 'active' : ''} onClick={() => setCurrency('RON')}>RON</button>
          <button className={currency === 'EUR' ? 'active' : ''} onClick={() => setCurrency('EUR')}>EUR</button>
        </div>
      </div>

      {/* Titlu Dinamic per Ecran (RO / EN – KAN-80) */}
      {currentScreen === 'login' && (
        <div>
          <h2 className="figma-header-title">{t(lang, 'titleLogin')}</h2>
          <p className="figma-header-desc">{t(lang, 'descLogin')}</p>
        </div>
      )}

      {currentScreen === 'register' && (
        <div>
          <h2 className="figma-header-title">{t(lang, 'titleRegister')}</h2>
          <p className="figma-header-desc">{t(lang, 'descRegister')}</p>
        </div>
      )}

      {currentScreen === 'facilities' && (
        <div>
          <h2 className="figma-header-title">{t(lang, 'titleFacilities')}</h2>
          <p className="figma-header-desc">{t(lang, 'descFacilities')}</p>
        </div>
      )}

      {currentScreen === 'account' && (
        <div>
          <h2 className="figma-header-title">{t(lang, 'titleAccount')}</h2>
          <p className="figma-header-desc">{t(lang, 'descAccount')}</p>
        </div>
      )}

      {currentScreen === 'reception' && (
        <div>
          <h2 className="figma-header-title">{t(lang, 'titleReception')}</h2>
          <p className="figma-header-desc">{t(lang, 'descReception')}</p>
        </div>
      )}

      {currentScreen === 'admin' && (
        <div>
          <h2 className="figma-header-title">{t(lang, 'titleAdmin')}</h2>
          <p className="figma-header-desc">{t(lang, 'descAdmin')}</p>
        </div>
      )}

      {currentScreen === 'facility_detail' && selectedFacility && (
        <div>
          <h2 className="figma-header-title">{selectedFacility.name}</h2>
          <p className="figma-header-desc">{selectedFacility.category} · {selectedFacility.subtitle.split(' · ')[0]}</p>
        </div>
      )}

      {currentScreen === 'choose_datetime' && selectedFacility && (
        <div>
          <h2 className="figma-header-title">{t(lang, 'titleChooseDatetime')}</h2>
          <p className="figma-header-desc">
            {selectedFacility.name} · {selectedFacility.slotMinutes || 60} min · {formatAmount(selectedFacility.priceRon)} RON / {formatAmount(selectedFacility.priceEur)} EUR
          </p>
        </div>
      )}

      {currentScreen === 'summary_payment' && (
        <div>
          <h2 className="figma-header-title">{t(lang, 'titleSummary')}</h2>
          <p className="figma-header-desc">{t(lang, 'descSummary')}</p>
        </div>
      )}

      {currentScreen === 'payment_failed' && (
        <div>
          <h2 className="figma-header-title">{t(lang, 'titlePaymentFailed')}</h2>
          <p className="figma-header-desc">{t(lang, 'descPaymentFailed')}</p>
        </div>
      )}

      {currentScreen === 'confirmed_ticket' && (
        <div>
          <h2 className="figma-header-title">{t(lang, 'titleConfirmed')}</h2>
          {booking?.booking_code && (
            <p className="figma-header-desc">
              {Number(booking.total_amount) > 0 ? (lang === 'en' ? 'Paid' : 'Plătită') : (lang === 'en' ? 'Free' : 'Gratuită')} · {lang === 'en' ? 'Booking code' : 'Cod rezervare'} {booking.booking_code}
            </p>
          )}
        </div>
      )}

      {currentScreen === 'my_bookings' && (
        <div>
          <h2 className="figma-header-title">{t(lang, 'titleMyBookings')}</h2>
          <p className="figma-header-desc">{t(lang, 'descMyBookings')}</p>
        </div>
      )}

      {currentScreen === 'map' && (
        <div>
          <h2 className="figma-header-title">{t(lang, 'titleMap')}</h2>
          <p className="figma-header-desc">{t(lang, 'descMap')}</p>
        </div>
      )}
    </header>
  );
}
