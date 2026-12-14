import React from 'react';
import { t } from '../constants/translations';

const CARD_LABELS = {
  ro: {
    loading: 'Se încarcă rezervările din sistem...',
    defaultFacility: 'Facilitate Sportivă USV',
    defaultLocation: 'Complex Sportiv USV (Corp E)',
    statusConfirmed: 'Confirmată',
    statusPending: 'În așteptare plată',
    statusCheckedIn: 'Prezent la sală',
    statusCancelled: 'Anulată',
    selectedDate: 'Data selectată',
    timeRange: 'Interval orar',
    viewQr: '🎟️ Vezi Bilet QR',
    cancel: 'Anulează',
    payNow: '💳 Plătește acum',
    discard: 'Renunță',
    cancelledFooter: '⛔ Rezervare anulată · Interval eliberat',
    checkedInFooter: '✅ Check-in efectuat cu succes'
  },
  en: {
    loading: 'Loading bookings from the system...',
    defaultFacility: 'USV Sports Facility',
    defaultLocation: 'USV Sports Complex (Building E)',
    statusConfirmed: 'Confirmed',
    statusPending: 'Pending payment',
    statusCheckedIn: 'Checked in',
    statusCancelled: 'Cancelled',
    selectedDate: 'Selected date',
    timeRange: 'Time slot',
    viewQr: '🎟️ View QR Ticket',
    cancel: 'Cancel',
    payNow: '💳 Pay now',
    discard: 'Discard',
    cancelledFooter: '⛔ Booking cancelled · Slot released',
    checkedInFooter: '✅ Check-in completed successfully'
  }
};

function formatBookingPrice(primary, fallback) {
  const raw = primary !== undefined && primary !== null && primary !== ''
    ? primary
    : (fallback !== undefined && fallback !== null && fallback !== '' ? fallback : 0);
  const numeric = Number(raw);
  return Number.isFinite(numeric) ? numeric.toFixed(2) : String(raw);
}

export default function MyBookingsScreen({
  bookingsTab,
  setBookingsTab,
  userBookings,
  userBookingsLoading,
  userBookingsError,
  currency,
  lang = 'ro',
  onViewTicket,
  onPayBooking,
  onCancelBooking,
  onExploreFacilities
}) {
  const labels = CARD_LABELS[lang] || CARD_LABELS.ro;
  const dateLocale = lang === 'en' ? 'en-GB' : 'ro-RO';

  const upcomingCount = userBookings.filter(
    (b) => b.is_upcoming !== false && b.status !== 'CANCELLED'
  ).length;

  const historyCount = userBookings.filter(
    (b) => b.is_upcoming === false || b.status === 'CANCELLED'
  ).length;

  return (
    <div>
      {/* Comutator Tab-uri: Viitoare vs Istoric */}
      <div style={{
        display: 'flex',
        background: 'var(--border-light)',
        borderRadius: '12px',
        padding: '3px',
        marginBottom: '14px'
      }}>
        <button
          style={{
            flex: 1,
            padding: '8px',
            border: 'none',
            borderRadius: '10px',
            fontSize: '12px',
            fontWeight: 700,
            background: bookingsTab === 'upcoming' ? 'var(--card-bg)' : 'transparent',
            color: bookingsTab === 'upcoming' ? 'var(--text-main)' : 'var(--text-secondary)',
            cursor: 'pointer'
          }}
          onClick={() => setBookingsTab('upcoming')}
        >
          {t(lang, 'bookingsUpcoming')} ({upcomingCount})
        </button>
        <button
          style={{
            flex: 1,
            padding: '8px',
            border: 'none',
            borderRadius: '10px',
            fontSize: '12px',
            fontWeight: 700,
            background: bookingsTab === 'history' ? 'var(--card-bg)' : 'transparent',
            color: bookingsTab === 'history' ? 'var(--text-main)' : 'var(--text-secondary)',
            cursor: 'pointer'
          }}
          onClick={() => setBookingsTab('history')}
        >
          {t(lang, 'bookingsHistory')} ({historyCount})
        </button>
      </div>

      {userBookingsLoading && (
        <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-secondary)', fontSize: '13px' }}>
          {labels.loading}
        </div>
      )}

      {userBookingsError && (
        <div style={{
          padding: '12px',
          borderRadius: '10px',
          background: '#FEF2F2',
          border: '1px solid #FCA5A5',
          color: '#991B1B',
          fontSize: '12px',
          marginBottom: '12px'
        }}>
          ⚠️ {userBookingsError}
        </div>
      )}

      {!userBookingsLoading && !userBookingsError && userBookings.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '36px 16px',
          background: 'var(--card-bg)',
          borderRadius: '16px',
          border: '1px solid var(--border-light)'
        }}>
          <p style={{ fontSize: '30px', marginBottom: '8px' }}>📅</p>
          <h4 style={{ fontSize: '15px', fontWeight: 800, marginBottom: '6px' }}>{t(lang, 'bookingsEmptyTitle')}</h4>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
            {t(lang, 'bookingsEmptyDesc')}
          </p>
          <button type="button" className="btn-figma-green" onClick={onExploreFacilities}>
            {t(lang, 'bookingsExploreBtn')}
          </button>
        </div>
      )}

      {!userBookingsLoading && userBookings.map((b) => {
        const bCode = b.booking_code || b.id || `SC-2026-${b.booking_id}`;
        const bFacility = b.facility || b.facilityName || labels.defaultFacility;
        const bLoc = b.building_name || labels.defaultLocation;
        const isCancelled = b.status === 'CANCELLED';
        const isConfirmed = b.status === 'CONFIRMED';
        const isPending = b.status === 'PENDING_PAYMENT' || b.status === 'INITIATED';
        const isCheckedIn = b.status === 'CHECKED_IN';

        const priceText = currency === 'EUR'
          ? `${formatBookingPrice(b.total_amount_eur, b.totalPaidEur)} EUR`
          : `${formatBookingPrice(b.total_amount, b.totalPaidRon)} RON`;

        const statusLabel = isConfirmed
          ? labels.statusConfirmed
          : isPending
            ? labels.statusPending
            : isCheckedIn
              ? labels.statusCheckedIn
              : isCancelled
                ? labels.statusCancelled
                : b.status;

        return (
          <div
            key={bCode}
            className="info-section-box"
            style={{
              marginBottom: '14px',
              border: isCancelled ? '1px dashed var(--border-light)' : '1px solid var(--border-light)',
              opacity: isCancelled ? 0.78 : 1,
              background: isCancelled ? 'var(--bg-page)' : 'var(--card-bg)'
            }}
          >
            {/* Header Card: Status badge + Cod */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{
                fontSize: '11px',
                fontWeight: 800,
                padding: '3px 8px',
                borderRadius: '6px',
                background: isConfirmed ? '#DCFCE7' : isPending ? '#FEF3C7' : isCheckedIn ? '#DBEAFE' : '#F1F5F9',
                color: isConfirmed ? '#15803D' : isPending ? '#B45309' : isCheckedIn ? '#1D4ED8' : '#64748B'
              }}>
                ● {statusLabel}
              </span>
              <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontFamily: 'monospace', fontWeight: 600 }}>
                {bCode}
              </span>
            </div>

            <h3 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 4px 0' }}>{bFacility}</h3>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', margin: '0 0 6px 0' }}>📍 {bLoc}</p>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '8px 0', fontSize: '12px' }}>
              <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>
                🕒 {b.dateText || (b.start_time ? new Date(b.start_time).toLocaleDateString(dateLocale, { weekday: 'short', day: 'numeric', month: 'short' }) : labels.selectedDate)} · {b.timeText || (b.start_time ? `${new Date(b.start_time).toLocaleTimeString(dateLocale, { hour: '2-digit', minute: '2-digit' })} - ${new Date(b.end_time).toLocaleTimeString(dateLocale, { hour: '2-digit', minute: '2-digit' })}` : labels.timeRange)}
              </span>
              <span
                className="booking-price-text"
                style={{ fontWeight: 800, color: isCancelled ? 'var(--text-secondary)' : 'var(--text-main)', fontSize: '13px' }}
              >
                {priceText}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '8px', marginTop: '12px', borderTop: '1px solid var(--border-light)', paddingTop: '10px' }}>
              {isConfirmed && (
                <>
                  <button
                    className="btn-figma-dark"
                    style={{ flex: 1, padding: '8px', fontSize: '12px' }}
                    onClick={() => onViewTicket(b)}
                  >
                    {labels.viewQr}
                  </button>
                  <button
                    className="btn-figma-danger"
                    style={{ padding: '8px 12px', fontSize: '12px', background: '#FEE2E2', border: '1px solid #FCA5A5', color: '#991B1B', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}
                    onClick={() => onCancelBooking(b)}
                  >
                    {labels.cancel}
                  </button>
                </>
              )}

              {isPending && (
                <>
                  <button
                    className="btn-figma-green"
                    style={{ flex: 1, padding: '8px', fontSize: '12px' }}
                    onClick={() => onPayBooking(b)}
                  >
                    {labels.payNow}
                  </button>
                  <button
                    style={{ padding: '8px 12px', fontSize: '12px', background: '#FEE2E2', border: '1px solid #FCA5A5', color: '#991B1B', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}
                    onClick={() => onCancelBooking(b)}
                  >
                    {labels.discard}
                  </button>
                </>
              )}

              {isCancelled && (
                <div style={{ flex: 1, textAlign: 'center', fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', padding: '6px' }}>
                  {labels.cancelledFooter}
                </div>
              )}

              {isCheckedIn && (
                <div style={{ flex: 1, textAlign: 'center', fontSize: '11px', fontWeight: 700, color: '#16A34A', padding: '6px' }}>
                  {labels.checkedInFooter}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
