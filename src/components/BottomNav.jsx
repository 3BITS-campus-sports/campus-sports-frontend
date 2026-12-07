import React from 'react';
import { navGrid, navMap, navCalendar, navUser } from '../constants/figmaAssets';
import { t } from '../constants/translations';

export default function BottomNav({ currentScreen, setCurrentScreen, lang = 'ro', onOpenAccount }) {
  const tabs = [
    {
      key: 'facilities',
      label: t(lang, 'navFacilities'),
      icon: navGrid,
      screens: ['facilities', 'facility_detail', 'choose_datetime', 'summary_payment', 'payment_failed'],
      onClick: () => setCurrentScreen('facilities')
    },
    {
      key: 'map',
      label: t(lang, 'navMap'),
      icon: navMap,
      screens: ['map'],
      onClick: () => setCurrentScreen('map')
    },
    {
      key: 'my_bookings',
      label: t(lang, 'navBookings'),
      icon: navCalendar,
      screens: ['my_bookings', 'confirmed_ticket'],
      onClick: () => setCurrentScreen('my_bookings')
    },
    {
      key: 'account',
      label: t(lang, 'navAccount'),
      icon: navUser,
      screens: ['account', 'admin', 'reception'],
      onClick: onOpenAccount
    }
  ];

  return (
    <nav className="figma-bottom-nav sc-nav">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          className={`sc-nav-tab ${tab.screens.includes(currentScreen) ? 'active' : ''}`}
          onClick={tab.onClick}
        >
          <span className="sc-nav-pill">
            <span className="sc-nav-icon" style={{ '--icon': `url("${tab.icon}")` }} />
          </span>
          <span>{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}
