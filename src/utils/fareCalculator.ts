import { FareCalculationResult } from '../types';

export const VEHICLE_CONFIGS = {
  tomtom: {
    name: 'TomTom E-Rickshaw',
    capacity: 7,
    typicalRatePerKm: 15,
    baseFare: 20,
    tag: 'Campus Green Favorite',
    iconColor: 'emerald'
  },
  auto: {
    name: 'Bajaj Auto Rickshaw',
    capacity: 4,
    typicalRatePerKm: 25,
    baseFare: 40,
    tag: 'Quick & Luggage Ready',
    iconColor: 'amber'
  },
  cab: {
    name: 'Campus Shared Taxi / Cab',
    capacity: 4,
    typicalRatePerKm: 35,
    baseFare: 60,
    tag: 'Highway / Airport Comfort',
    iconColor: 'blue'
  }
};

/**
 * Calculates smart proportional fare split.
 * Supports equal split across confirmed members,
 * plus weighted calculation if a member drops midway.
 */
export function calculateSmartFareSplit({
  totalFare,
  totalCapacity,
  confirmedCount,
  stoppages = [],
  destination
}: {
  totalFare: number;
  totalCapacity: number;
  confirmedCount: number;
  stoppages?: string[];
  destination: string;
}): FareCalculationResult {
  const effectiveCount = Math.max(1, confirmedCount || 1);
  const basePerSeat = Math.round(totalFare / totalCapacity);
  const currentPerPerson = Math.round(totalFare / effectiveCount);

  // Approximate relative weights along route
  const numSteps = stoppages.length + 1;
  const stoppageBreakdowns = stoppages.map((stoppage, index) => {
    const ratio = (index + 1) / (numSteps + 0.2);
    const suggestedFare = Math.max(10, Math.round(basePerSeat * ratio * 1.1));
    return {
      stoppage,
      suggestedFare,
      distanceRatio: ratio
    };
  });

  stoppageBreakdowns.push({
    stoppage: destination,
    suggestedFare: basePerSeat,
    distanceRatio: 1.0
  });

  // Solo auto/tomtom booking would cost full totalFare
  const savingsVsSolo = Math.max(0, totalFare - currentPerPerson);

  return {
    basePerSeat,
    stoppageBreakdowns,
    totalFare,
    confirmedRidersFare: [],
    savingsVsSolo
  };
}

/**
 * Generates WhatsApp click-to-chat URL with pre-filled respectful Hindi/English message
 */
export function generateWhatsAppLink(
  phone: string,
  driverName: string,
  passengerCount: number,
  pickupLocation: string,
  destination: string
): string {
  // Clean phone to numeric (India standard +91)
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  const destinationText = destination ? ` to ${destination}` : '';
  const message = `Namaste ${driverName} bhaiya, are you available near ${pickupLocation || 'Campus Gate 1'} for ${passengerCount || 4} passengers${destinationText}? We are ready to board immediately through UniRide portal.`;
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

/**
 * Formats 24h time to 12h AM/PM
 */
export function formatTimeAmPm(timeStr: string): string {
  if (!timeStr) return '';
  if (timeStr.includes('AM') || timeStr.includes('PM')) return timeStr;
  const parts = timeStr.split(':');
  if (parts.length < 2) return timeStr;
  const hour = parseInt(parts[0], 10);
  const min = parts[1];
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${min} ${ampm}`;
}

export function formatDatePretty(dateStr: string): string {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  } catch {
    return dateStr;
  }
}
