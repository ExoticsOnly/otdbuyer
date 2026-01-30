// lib/marketcheck/service.ts
const MARKETCHECK_API_KEY = process.env.MARKETCHECK_API_KEY || "XDoxJ8tXcrCEr7Dpa7hNpK1RnCtwVRoL";

interface VINHistory {
  vin: string;
  history: Array<{
    price: number;
    miles: number;
    date: string;
    source: string;
    dom?: number;
    dom_active?: number;
  }>;
}

interface MarketCheckPriceData {
  marketcheck_price: number;
  msrp?: number;
}

interface MarketDaysSupply {
  mds: number | null;
  total_active_cars_for_ymmt: number;
  total_cars_sold_in_last_45_days: number;
}

/**
 * ✅ API: GET /v2/history/car/{vin}
 */
export async function getVINHistory(vin: string): Promise<VINHistory | null> {
  try {
    const response = await fetch(
      `https://api.marketcheck.com/v2/history/car/${vin}?api_key=${MARKETCHECK_API_KEY}&fields=price,miles,scraped_at_date,first_seen_at_date,source,dom,dom_active&sort_order=desc&page=1`,
      { next: { revalidate: 3600 } }
    );

    if (!response.ok) {
      console.error('VIN history failed:', response.status);
      return null;
    }

    const data = await response.json();
    
    if (Array.isArray(data) && data.length > 0) {
      return {
        vin,
        history: data.slice(0, 20).map((h: any) => ({
          price: h.price || 0,
          miles: h.miles || 0,
          date: h.scraped_at_date || h.first_seen_at_date || '',
          source: h.source || 'unknown',
          dom: h.dom || 0,
          dom_active: h.dom_active || 0,
        })),
      };
    }

    return null;
  } catch (error) {
    console.error('VIN history error:', error);
    return null;
  }
}

/**
 * ✅ API: GET /v2/mds/car
 */
export async function getMarketDaysSupply(params: {
  year: number;
  make: string;
  model: string;
  trim?: string;
}): Promise<MarketDaysSupply | null> {
  try {
    const queryParams = new URLSearchParams({
      api_key: MARKETCHECK_API_KEY,
      year: params.year.toString(),
      make: params.make,
      model: params.model,
      ...(params.trim && { trim: params.trim }),
    });

    const response = await fetch(
      `https://api.marketcheck.com/v2/mds/car?${queryParams.toString()}`,
      { next: { revalidate: 3600 } }
    );

    if (!response.ok) {
      console.error('MDS failed:', response.status);
      return null;
    }

    const data = await response.json();
    
    return {
      mds: data.mds ?? null,
      total_active_cars_for_ymmt: data.total_active_cars_for_ymmt || 0,
      total_cars_sold_in_last_45_days: data.total_cars_sold_in_last_45_days || 0,
    };
  } catch (error) {
    console.error('MDS error:', error);
    return null;
  }
}

/**
 * ✅ API: GET /v2/predict/car/us/marketcheck_price (BASE TIER)
 * Required: vin, miles, dealer_type, zip (or city+state)
 */
export async function getMarketCheckPrice(params: {
  vin: string;
  miles: number;
  dealer_type: 'franchise' | 'independent';
  zip?: string;
  city?: string;
  state?: string;
  is_certified?: boolean;
}): Promise<MarketCheckPriceData | null> {
  try {
    if (!params.vin || !params.miles || !params.dealer_type) {
      console.error('MarketCheck Price missing required params: vin, miles, dealer_type');
      return null;
    }

    if (!params.zip && !(params.city && params.state)) {
      console.error('MarketCheck Price requires either zip OR (city + state)');
      return null;
    }

    const queryParams = new URLSearchParams({
      api_key: MARKETCHECK_API_KEY,
      vin: params.vin,
      miles: params.miles.toString(),
      dealer_type: params.dealer_type,
      ...(params.zip && { zip: params.zip }),
      ...(params.city && { city: params.city }),
      ...(params.state && { state: params.state }),
      ...(params.is_certified !== undefined && { is_certified: params.is_certified.toString() }),
    });

    console.log('Calling MarketCheck Price API:', queryParams.toString());

    const response = await fetch(
      `https://api.marketcheck.com/v2/predict/car/us/marketcheck_price?${queryParams.toString()}`,
      { next: { revalidate: 3600 } }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('MarketCheck price failed:', response.status, errorText);
      return null;
    }

    const data = await response.json();
    console.log('MarketCheck Price response:', data);
    
    if (data.marketcheck_price) {
      return {
        marketcheck_price: data.marketcheck_price,
        msrp: data.msrp,
      };
    }

    return null;
  } catch (error) {
    console.error('MarketCheck price error:', error);
    return null;
  }
}

/**
 * Calculate depreciation curve from VIN history or fallback
 */
export function calculateDepreciationCurve(
  vinHistory: VINHistory | null,
  currentPrice: number,
  ownershipYears: number
): number[] {
  if (vinHistory && vinHistory.history.length >= 2) {
    const sortedHistory = [...vinHistory.history]
      .filter(h => h.price > 0)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (sortedHistory.length >= 2) {
      const depreciationRates: number[] = [];
      
      for (let i = 1; i < Math.min(sortedHistory.length, 5); i++) {
        const rate = sortedHistory[i].price / sortedHistory[i - 1].price;
        if (rate > 0.6 && rate < 1.1) {
          depreciationRates.push(rate);
        }
      }

      if (depreciationRates.length > 0) {
        const avgRate = depreciationRates.reduce((a, b) => a + b, 0) / depreciationRates.length;
        const projectedPrices: number[] = [currentPrice];
        
        for (let year = 1; year <= ownershipYears; year++) {
          const ageAdjustment = Math.max(0.82, Math.min(0.95, avgRate - (year * 0.012)));
          projectedPrices.push(Math.round(projectedPrices[year - 1] * ageAdjustment));
        }
        
        return projectedPrices;
      }
    }
  }

  // Realistic fallback depreciation
  const year1 = 0.82;
  const year2 = 0.88;
  const year3 = 0.91;
  const year4Plus = 0.93;
  
  const projectedPrices: number[] = [currentPrice];
  for (let year = 1; year <= ownershipYears; year++) {
    let rate = year4Plus;
    if (year === 1) rate = year1;
    else if (year === 2) rate = year2;
    else if (year === 3) rate = year3;
    
    projectedPrices.push(Math.round(projectedPrices[year - 1] * rate));
  }
  
  return projectedPrices;
}

/**
 * Calculate maintenance curve
 */
export function calculateMaintenanceCurve(
  baseCost: number,
  ownershipYears: number,
  vehicleAge: number
): number[] {
  const maintenanceCosts: number[] = [0];
  
  for (let year = 1; year <= ownershipYears; year++) {
    const totalAge = vehicleAge + year;
    let yearCost = baseCost;
    
    if (totalAge <= 3) yearCost *= 0.7;
    else if (totalAge <= 5) yearCost *= 1.0;
    else if (totalAge <= 7) yearCost *= 1.5;
    else if (totalAge <= 10) yearCost *= 2.0;
    else if (totalAge <= 12) yearCost *= 2.4;
    else yearCost *= 2.8;
    
    const cumulativeCost = maintenanceCosts[year - 1] + yearCost;
    maintenanceCosts.push(Math.round(cumulativeCost));
  }
  
  return maintenanceCosts;
}
