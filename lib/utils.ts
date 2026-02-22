import { createHash } from 'crypto';

/**
 * Hash an IP address for privacy
 */
export function hashIP(ip: string): string {
  return createHash('sha256').update(ip + (process.env.IP_SALT || 'default-salt')).digest('hex');
}

/**
 * Get or create a device ID from localStorage
 */
export function getDeviceId(): string {
  if (typeof window === 'undefined') return '';
  
  const storageKey = 'iftar_device_id';
  let deviceId = localStorage.getItem(storageKey);
  
  if (!deviceId) {
    deviceId = generateDeviceId();
    localStorage.setItem(storageKey, deviceId);
  }
  
  return deviceId;
}

/**
 * Generate a unique device ID
 */
function generateDeviceId(): string {
  const timestamp = Date.now().toString(36);
  const randomStr = Math.random().toString(36).substring(2, 15);
  return `${timestamp}-${randomStr}`;
}

/**
 * Get today's date in YYYY-MM-DD format
 */
export function getTodayDate(): string {
  const today = new Date();
  return today.toISOString().split('T')[0];
}

/**
 * Calculate mosque status based on votes
 */
export function calculateMosqueStatus(
  confirms: number,
  denies: number
): 'confirmed' | 'uncertain' | 'denied' | 'no-data' {
  const total = confirms + denies;
  
  if (total === 0) return 'no-data';
  
  const score = confirms - denies;
  const ratio = confirms / total;
  
  if (score > 0 && ratio >= 0.6) return 'confirmed';
  if (score < 0 && ratio <= 0.4) return 'denied';
  return 'uncertain';
}

/**
 * Get client IP address from request headers
 */
export function getClientIP(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');
  
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  
  if (realIp) {
    return realIp;
  }
  
  // Fallback for development
  return '127.0.0.1';
}

/**
 * Iftar items in Bangla
 */
export const IFTAR_ITEMS = [
  'ছোলা',
  'মুড়ি',
  'জিলাপি',
  'সরবত',
  'খেজুর',
  'তরমুজ',
  'বিরিয়ানি',
  'কাচ্চি',
  'খিচুড়ী',
] as const;

export type IftarItem = typeof IFTAR_ITEMS[number];

/**
 * Validate iftar items
 */
export function validateIftarItems(items: string[]): boolean {
  if (!Array.isArray(items) || items.length === 0) return false;
  return items.every(item => IFTAR_ITEMS.includes(item as IftarItem));
}

/**
 * Check if coordinates are within Mymensingh bounds
 */
export function isWithinMymensingh(lat: number, lng: number): boolean {
  const bounds = {
    north: 24.80,
    south: 24.70,
    east: 90.45,
    west: 90.38,
  };
  
  return lat >= bounds.south && lat <= bounds.north && 
         lng >= bounds.west && lng <= bounds.east;
}

/**
 * Calculate distance between two coordinates (Haversine formula)
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}
