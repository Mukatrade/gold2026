import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, differenceInDays, parseISO } from 'date-fns';
import type { 
  Offer, 
  MatchResult, 
  MatchCriteria, 
  AIExtractedOffer
} from '@/types';

// Tailwind class merging
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Format currency with automatic thousand suffix
export function formatPrice(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return '0';
  
  // If number is in thousands (e.g., 22 means 22000)
  if (num < 1000) {
    return (num * 1000).toLocaleString('en-US');
  }
  return num.toLocaleString('en-US');
}

// Format price input - auto-add zeros
export function formatPriceInput(value: string): string {
  // Remove non-numeric characters except decimal point
  let cleaned = value.replace(/[^\d.]/g, '');
  
  // Ensure only one decimal point
  const parts = cleaned.split('.');
  if (parts.length > 2) {
    cleaned = parts[0] + '.' + parts.slice(1).join('');
  }
  
  return cleaned;
}

// Get display price (with thousands added)
export function getDisplayPrice(value: string | number): number {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return 0;
  
  // If less than 1000, multiply by 1000
  if (num < 1000 && num > 0) {
    return num * 1000;
  }
  return num;
}

// Format date
export function formatDate(date: Date | string): string {
  if (!date) return '-';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'MMM dd, yyyy');
}

// Format datetime
export function formatDateTime(date: Date | string): string {
  if (!date) return '-';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'MMM dd, yyyy HH:mm');
}

// Get relative time (e.g., "2 days ago")
export function getRelativeTime(date: Date | string): string {
  if (!date) return '-';
  const d = typeof date === 'string' ? parseISO(date) : date;
  const days = differenceInDays(new Date(), d);
  
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  return format(d, 'MMM dd, yyyy');
}

// Generate WhatsApp link
export function generateWhatsAppLink(phone: string, message: string): string {
  const cleanedPhone = phone.replace(/[^\d+]/g, '');
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${cleanedPhone}?text=${encodedMessage}`;
}

// AI Offer Extraction from WhatsApp message
export function extractOfferFromMessage(message: string): AIExtractedOffer {
  const result: AIExtractedOffer = {
    confidence: 0,
    missingFields: []
  };
  
  const lowerMessage = message.toLowerCase();
  
  // Extract client name
  const namePatterns = [
    /(?:from|by|name[\s:]*)([A-Za-z\s]+?)(?:\n|\.|,|is|has|looking|selling|buying)/i,
    /([A-Za-z]+\s+[A-Za-z]+)(?:\s+(?:is|has|looking|selling|buying))/i,
  ];
  
  for (const pattern of namePatterns) {
    const match = message.match(pattern);
    if (match) {
      result.clientName = match[1].trim();
      break;
    }
  }
  
  // Determine client type
  if (lowerMessage.includes('buy') || lowerMessage.includes('looking for') || lowerMessage.includes('want')) {
    result.clientType = 'buyer';
  } else if (lowerMessage.includes('sell') || lowerMessage.includes('have') || lowerMessage.includes('offering')) {
    result.clientType = 'seller';
  }
  
  // Extract refineries
  const refineryKeywords = [
    'pamp', 'valcambi', 'perth mint', 'royal canadian mint', 'rand refinery',
    'metalor', 'heraeus', 'argor-heraeus', 'emirates gold', 'al etihad gold',
    'kundan', 'istanbul gold refinery', 'refinery'
  ];
  
  const foundRefineries: string[] = [];
  for (const refinery of refineryKeywords) {
    if (lowerMessage.includes(refinery.toLowerCase())) {
      foundRefineries.push(refinery);
    }
  }
  if (foundRefineries.length > 0) {
    result.refineries = foundRefineries;
  }
  
  // Extract quantity
  const quantityPatterns = [
    /(\d+(?:\.\d+)?)\s*(?:kg|kilo|kilos)/i,
    /quantity[\s:]*(\d+(?:\.\d+)?)/i,
    /(\d+(?:\.\d+)?)\s*(?:kg|kilo)/i,
  ];
  
  for (const pattern of quantityPatterns) {
    const match = message.match(pattern);
    if (match) {
      result.quantity = parseFloat(match[1]);
      break;
    }
  }
  
  // Extract price
  const pricePatterns = [
    /(?:price|at|for)[\s:]*\$?(\d+(?:,\d+)*(?:\.\d+)?)/i,
    /\$?(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:per|\/)/i,
    /(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:usd|\$)/i,
  ];
  
  for (const pattern of pricePatterns) {
    const match = message.match(pattern);
    if (match) {
      const priceStr = match[1].replace(/,/g, '');
      result.pricePerKg = parseFloat(priceStr);
      break;
    }
  }
  
  // Extract country
  const commonCountries = [
    'uae', 'dubai', 'switzerland', 'uk', 'usa', 'hong kong', 'singapore',
    'turkey', 'india', 'china', 'south africa', 'australia', 'canada',
    'germany', 'france', 'belgium', 'london', 'new york'
  ];
  
  for (const country of commonCountries) {
    if (lowerMessage.includes(country)) {
      result.country = country.charAt(0).toUpperCase() + country.slice(1);
      break;
    }
  }
  
  // Extract shipment terms
  if (lowerMessage.includes('cash and carry')) {
    result.shipmentTerms = 'Cash and Carry';
  } else if (lowerMessage.includes('cif')) {
    result.shipmentTerms = 'CIF';
  } else if (lowerMessage.includes('fob')) {
    result.shipmentTerms = 'FOB';
  }
  
  // Extract commission
  const commissionPatterns = [
    /(\d+(?:\.\d+)?)\s*%\s*(?:commission|comm)/i,
    /commission[\s:]*(\d+(?:\.\d+)?)/i,
  ];
  
  for (const pattern of commissionPatterns) {
    const match = message.match(pattern);
    if (match) {
      result.commission = parseFloat(match[1]);
      result.commissionType = 'percent';
      break;
    }
  }
  
  // Calculate confidence and missing fields
  const requiredFields = ['clientType', 'quantity', 'pricePerKg', 'country', 'shipmentTerms'];
  let foundFields = 0;
  
  for (const field of requiredFields) {
    if (result[field as keyof AIExtractedOffer]) {
      foundFields++;
    } else {
      result.missingFields.push(field);
    }
  }
  
  result.confidence = Math.round((foundFields / requiredFields.length) * 100);
  
  return result;
}

// Matching Algorithm
export function findMatches(
  sourceOffer: Offer,
  targetOffers: Offer[],
  criteria: MatchCriteria
): MatchResult[] {
  const matches: MatchResult[] = [];
  
  for (const target of targetOffers) {
    // Skip if same client
    if (sourceOffer.clientId === target.clientId) continue;
    
    // Skip if same type (buyer can't match with buyer)
    if (sourceOffer.type === target.type) continue;
    
    let matchScore = 0;
    const matchingCriteria: string[] = [];
    
    // Refinery match (highest weight)
    if (criteria.refinery && target.refineries.includes(criteria.refinery)) {
      matchScore += 40;
      matchingCriteria.push('Refinery');
    }
    
    // Shipment terms match
    if (criteria.shipmentTerms && target.shipmentTerms === criteria.shipmentTerms) {
      matchScore += 25;
      matchingCriteria.push('Shipment Terms');
    }
    
    // Country match
    if (criteria.country && target.country === criteria.country) {
      matchScore += 20;
      matchingCriteria.push('Country');
    }
    
    // Quantity compatibility
    let quantityDiff = 0;
    if (criteria.minQuantity !== undefined && criteria.maxQuantity !== undefined) {
      if (target.quantity >= criteria.minQuantity && target.quantity <= criteria.maxQuantity) {
        matchScore += 15;
        matchingCriteria.push('Quantity');
      }
      quantityDiff = Math.abs(sourceOffer.quantity - target.quantity);
    }
    
    // Price compatibility
    let priceDiff = 0;
    if (criteria.minPrice !== undefined && criteria.maxPrice !== undefined) {
      if (target.pricePerKg >= criteria.minPrice && target.pricePerKg <= criteria.maxPrice) {
        matchScore += 10;
        matchingCriteria.push('Price Range');
      }
      priceDiff = Math.abs(sourceOffer.pricePerKg - target.pricePerKg);
    }
    
    // Date factor (older offers get lower score)
    const daysOld = differenceInDays(new Date(), new Date(target.createdAt));
    const datePenalty = Math.min(daysOld * 2, 20); // Max 20 point penalty
    matchScore = Math.max(0, matchScore - datePenalty);
    
    // Only include if there's at least one match
    if (matchingCriteria.length > 0) {
      matches.push({
        offer: target,
        matchScore,
        matchingCriteria,
        priceDifference: priceDiff,
        quantityDifference: quantityDiff
      });
    }
  }
  
  // Sort by match score (descending)
  return matches.sort((a, b) => b.matchScore - a.matchScore);
}

// Get offer status color
export function getOfferStatusColor(status: string): string {
  switch (status) {
    case 'active':
      return 'status-active';
    case 'sent':
      return 'status-pending';
    case 'negotiating':
      return 'badge-gold';
    case 'closed':
    case 'expired':
      return 'status-closed';
    default:
      return 'status-active';
  }
}

// Get match score class
export function getMatchScoreClass(score: number): string {
  if (score >= 70) return 'match-score-high';
  if (score >= 40) return 'match-score-medium';
  return 'match-score-low';
}

// Generate default message template
export function generateDefaultMessageTemplate(type: 'buy' | 'sell'): string {
  if (type === 'buy') {
    return `Hi {{clientName}},

I found a matching offer for your gold purchase request:

🔸 Quantity: {{quantity}} kg
🔸 Price: $[pricePerKg]/kg
🔸 Refinery: {{refinery}}
🔸 Location: {{country}}
🔸 Terms: {{shipmentTerms}}
🔸 Commission: {{commission}}%

Offer ID: {{offerNumber}}

Please let me know if you're interested.

Best regards,
{{mediatorName}}`;
  } else {
    return `Hi {{clientName}},

I have a buyer interested in your gold offer:

🔸 Quantity: {{quantity}} kg
🔸 Price: $[pricePerKg]/kg
🔸 Refinery: {{refinery}}
🔸 Location: {{country}}
🔸 Terms: {{shipmentTerms}}
🔸 Commission: {{commission}}%

Offer ID: {{offerNumber}}

Please let me know if you're interested in proceeding.

Best regards,
{{mediatorName}}`;
  }
}

// Replace template placeholders
export function fillMessageTemplate(
  template: string,
  data: Record<string, string | number>
): string {
  let filled = template;
  for (const [key, value] of Object.entries(data)) {
    filled = filled.replace(new RegExp(`{{${key}}}`, 'g'), String(value));
  }
  return filled;
}

// Validate email
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Validate phone
export function isValidPhone(phone: string): boolean {
  const phoneRegex = /^[\d+\-\s()]{8,}$/;
  return phoneRegex.test(phone);
}

// Truncate text
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

// Generate unique ID
export function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + 
         Math.random().toString(36).substring(2, 15);
}

// Check if free trial is active
export function isFreeTrialActive(trialStartDate: Date, trialDays: number): boolean {
  const now = new Date();
  const trialEnd = new Date(trialStartDate);
  trialEnd.setDate(trialEnd.getDate() + trialDays);
  return now <= trialEnd;
}

// Get trial days remaining
export function getTrialDaysRemaining(trialStartDate: Date, trialDays: number): number {
  const now = new Date();
  const trialEnd = new Date(trialStartDate);
  trialEnd.setDate(trialEnd.getDate() + trialDays);
  const diffTime = trialEnd.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
}
