import React from 'react';
import {
  iconSearch,
  iconMapWhite,
  decorCard,
  iconTag,
  dotOpen,
  iconArrowWhite,
  iconWaves,
  iconFlame,
  iconBallCard
} from '../constants/figmaAssets';
import { formatAmount } from '../constants/dateTimeHelpers';
import { t } from '../constants/translations';

const CATEGORY_STYLE = {
  'Înot': { className: 'swim', icon: iconWaves },
  'Relaxare': { className: 'relax', icon: iconFlame },
  'Sporturi': { className: 'sport', icon: iconBallCard }
};

const CATEGORY_TRANSLATION_KEYS = {
  'Toate': 'facilityAll',
  'Înot': 'facilitySwimming',
  'Relaxare': 'facilityRelaxation',
  'Sporturi': 'facilitySports'
};

const FACILITY_NAME_TRANSLATIONS = [
  [/^Teren Fotbal Sintetic Nocturnă(.*)$/i, 'Night-time Synthetic Football Pitch$1'],
  [/^Teren de tenis$/i, 'Tennis Court'],
  [/^Teren tenis$/i, 'Tennis Court'],
  [/^Bazin(?: de înot)?$/i, 'Swimming Pool'],
  [/^Sală Polivalentă(?:\s*&\s*Fitness)?$/i, 'Multi-purpose Sports Hall & Fitness'],
  [/^Sală de fitness(?:\s*&\s*cardio)?$/i, 'Fitness Gym'],
  [/^Sală Fitness(?:\s*&\s*Cardio)?$/i, 'Fitness Gym'],
  [/^Saună$/i, 'Sauna']
];

const FACILITY_TEXT_TRANSLATIONS = {
  'Bază sportivă': 'Sports complex',
  'Baza sportivă': 'Sports complex',
  'Campus Principal': 'Main Campus',
  'Complex sportiv': 'Sports Complex',
  'Complex Sportiv': 'Sports Complex',
  'corp E': 'Building E',
  'Corp E': 'Building E',
  'parter': 'Ground floor',
  'Parter': 'Ground floor',
  'demisol': 'Basement',
  'Demisol': 'Basement',
  'etaj': 'Floor',
  'Etaj': 'Floor',
  'zona baza sportivă': 'sports complex area',
  'Zona baza sportivă': 'Sports complex area'
};

function facilityName(facility, lang) {
  if (lang !== 'en') return facility.name;
  if (facility.nameEn && facility.nameEn !== facility.name) return facility.nameEn;

  const name = String(facility.name || '');
  const match = FACILITY_NAME_TRANSLATIONS.find(([pattern]) => pattern.test(name));
  return match ? name.replace(match[0], match[1]) : name;
}

function categoryLabel(category, lang) {
  const key = CATEGORY_TRANSLATION_KEYS[category];
  return lang === 'en' && key ? t(lang, key) : category;
}

function translateSubtitle(subtitle, lang) {
  if (lang !== 'en' || !subtitle) return subtitle;
  return String(subtitle)
    .split(' · ')
    .map((part) => FACILITY_TEXT_TRANSLATIONS[part.trim()] || part.trim())
    .join(' · ');
}

export default function FacilitiesScreen({
  facilitiesList,
  activeCategory,
  setActiveCategory,
  searchQuery,
  setSearchQuery,
  onOpenDetails,
  onOpenMap,
  currency,
  lang
}) {
  const openTodayText = (facility) => {
    if (facility.opensAt && facility.closesAt) {
      return `${t(lang, 'facilityOpenToday')} · ${facility.opensAt}–${facility.closesAt}`;
    }

    const hours = facility.hours || '';
    if (lang === 'en') {
      return hours
        .replace(/^Deschis azi\s*:?/i, t(lang, 'facilityOpenToday'))
        .replace(/^Deschis\s*:?/i, t(lang, 'facilityOpenToday'));
    }
    return hours;
  };

  const facilityBadgeText = (facility) => {
    if (lang === 'en' && facility.badgeAlert === 'Rezervările se deschid la 08:00') {
      return `${t(lang, 'facilityBookingsOpen')} 08:00`;
    }
    return facility.badgeAlert;
  };

  const priceParts = (facility) => {
    const ron = `${formatAmount(facility.priceRon)} RON`;
    const eur = `${formatAmount(facility.priceEur)} EUR`;
    return currency === 'RON' ? [ron, eur] : [eur, ron];
  };

  const visibleFacilities = facilitiesList
    .filter((f) => activeCategory === 'Toate' || f.category === activeCategory)
    .filter((f) => `${facilityName(f, lang)} ${f.name || ''}`.toLowerCase().includes(searchQuery.toLowerCase()));

  const categories = ['Toate', 'Înot', 'Relaxare', 'Sporturi'];

  return (
    <div className="sc-stack">
      <div className="sc-search-row">
        <label className="sc-search-field">
          <img src={iconSearch} alt="" />
          <input
            type="search"
            placeholder={t(lang, 'facilitySearchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </label>
        <button className="sc-map-button" onClick={onOpenMap} aria-label={t(lang, 'facilityMapAria')}>
          <img src={iconMapWhite} alt="" />
        </button>
      </div>

      <div className="sc-chips">
        {categories.map((cat) => (
          <button
            key={cat}
            className={`sc-chip ${activeCategory === cat ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat)}
          >
            {categoryLabel(cat, lang)}
          </button>
        ))}
      </div>

      <p className="sc-list-summary">
        {visibleFacilities.length} {t(lang, 'facilityCount')} · {t(lang, 'facilityPricing')}
      </p>

      {visibleFacilities.map((facility) => {
        const style = CATEGORY_STYLE[facility.category] || CATEGORY_STYLE['Sporturi'];
        const [mainPrice, otherPrice] = priceParts(facility);

        return (
          <article
            key={facility.id}
            className="sc-facility-card"
            onClick={() => onOpenDetails(facility)}
          >
            <div className={`sc-card-banner ${style.className}`}>
              <img className="sc-card-decor" src={decorCard} alt="" />
              <span className="sc-card-category">{categoryLabel(facility.category, lang)}</span>
              <img className="sc-card-icon" src={style.icon} alt="" />
            </div>

            <div className="sc-card-body">
              <h3 className="sc-card-title">{facilityName(facility, lang)}</h3>
              <p className="sc-card-subtitle">{translateSubtitle(facility.subtitle, lang)}</p>

              {facility.badgeAlert && (
                <span className="sc-promo">
                  <img src={iconTag} alt="" />
                  {facilityBadgeText(facility)}
                </span>
              )}

              <span className="sc-open-today">
                <img src={dotOpen} alt="" />
                {openTodayText(facility)}
              </span>

              <div className="sc-price-row">
                <span className="sc-price">
                  <strong>{mainPrice}</strong>
                  <span>/ {otherPrice}</span>
                </span>
                <button
                  className="sc-btn-details"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenDetails(facility);
                  }}
                >
                  {t(lang, 'facilityDetails')}
                  <img src={iconArrowWhite} alt="" />
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
