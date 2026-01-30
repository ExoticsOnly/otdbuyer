// lib/marketcheck/service.ts
const MARKETCHECK_API_KEY = process.env.MARKETCHECK_API_KEY || "XDoxJ8tXcrCEr7Dpa7hNpK1RnCtwVRoL";

interface VINHistory {
  vin: string;
  history: Array<{
    price: number;
    miles: number;
    date: string;
    source: string;
  }>;
}

interface HistoricalPriceTrend {
  dates: string[];
  avgPrices: number[];
  medianPrices: number[];
  count: number[];
}

interface PricePrediction {
  predictedPrice: number;
  confidence: number;
  range: {
    low: number;
    high: number;
  };
}

export async function getVINHistory(vin: string): Promise<VINHistory | null> {
  try {
    const response = await fetch(
      `https://api.marketcheck.com/v2/history/car/${vin}?api_key=${MARKETCHECK_API_KEY}`
    );

    if (!response.ok) {
      console.error('VIN history failed:', response.statusText);
      return null;
    }

    const data = await response.json();
    
    if (data.history && data.history.length > 0) {
      return {
        vin,
        history: data.history.map((h: any) => ({
          price: h.price || 0,
          miles: h.miles || 0,
          date: h.scraped_at_date || h.first_seen_at_date,
          source: h.source || 'unknown',
        })),
      };
    }

    return null;
  } catch (error) {
    console.error('VIN history error:', error);
    return null;
  }
}

export async function getHistoricalPriceTrends(params: {
  year: number;
  make: string;
  model: string;
  trim?: string;
}): Promise<HistoricalPriceTrend | null> {
  try {
    const queryParams = new URLSearchParams({
      api_key: MARKETCHECK_API_KEY,
      year: params.year.toString(),
      make: params.make,
      model: params.model,
      ...(params.trim && { trim: params.trim }),
      car_type: 'used',
    });

    const response = await fetch(
      `https://api.marketcheck.com/v2/stats/car/historical?${queryParams.toString()}`
    );

    if (!response.ok) {
      console.error('Historical trends failed:', response.statusText);
      return null;
    }

    const data = await response.json();
    
    if (data.stats && Array.isArray(data.stats)) {
      return {
        dates: data.stats.map((s: any) => s.date),
        avgPrices: data.stats.map((s: any) => s.avg_price || 0),
        medianPrices: data.stats.map((s: any) => s.median_price || 0),
        count: data.stats.map((s: any) => s.count || 0),
      };
    }

    return null;
  } catch (error) {
    console.error('Historical trends error:', error);
    return null;
  }
}

export async function getPricePrediction(params: {
  vin?: string;
  year?: number;
  make?: string;
  model?: string;
  trim?: string;
  miles?: number;
}): Promise<PricePrediction | null> {
  try {
    const queryParams = new URLSearchParams({
      api_key: MARKETCHECK_API_KEY,
      ...(params.vin && { vin: params.vin }),
      ...(params.year && { year: params.year.toString() }),
      ...(params.make && { make: params.make }),
      ...(params.model && { model: params.model }),
      ...(params.trim && { trim: params.trim }),
      ...(params.miles && { miles: params.miles.toString() }),
    });

    const response = await fetch(
      `https://api.marketcheck.com/v2/predict/car/price?${queryParams.toString()}`
    );

    if (!response.ok) {
      console.error('Price prediction failed:', response.statusText);
      return null;
    }

    const data = await response.json();
    
    if (data.price) {
      return {
        predictedPrice: data.price || 0,
        confidence: data.confidence || 0.5,
        range: {
          low: data.price_low || data.price * 0.9,
          high: data.price_high || data.price * 1.1,
        },
      };
    }

    return null;
  } catch (error) {
    console.error('Price prediction error:', error);
    return null;
  }
}

export async function getSalesData(params: {
  year: number;
  make: string;
  model: string;
  trim?: string;
  state?: string;
}): Promise<any> {
  try {
    const queryParams = new URLSearchParams({
      api_key: MARKETCHECK_API_KEY,
      year: params.year.toString(),
      make: params.make,
      model: params.model,
      ...(params.trim && { trim: params.trim }),
      ...(params.state && { state: params.state }),
    });

    const response = await fetch(
      `https://api.marketcheck.com/v2/sales/car?${queryParams.toString()}`
    );

    if (!response.ok) {
      console.error('Sales data failed:', response.statusText);
      return null;
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Sales data error:', error);
    return null;
  }
}

export async function getMarketDaysSupply(params: {
  year: number;
  make: string;
  model: string;
}): Promise<number | null> {
  try {
    const queryParams = new URLSearchParams({
      api_key: MARKETCHECK_API_KEY,
      year: params.year.toString(),
      make: params.make,
      model: params.model,
    });

    const response = await fetch(
      `https://api.marketcheck.com/v2/mds?${queryParams.toString()}`
    );

    if (!response.ok) {
      console.error('Market days supply failed:', response.statusText);
      return null;
    }

    const data = await response.json();
    return data.market_days_supply || null;
  } catch (error) {
    console.error('Market days supply error:', error);
    return null;
  }
}

export async function getMarketCheckPrice(params: {
  vin?: string;
  year?: number;
  make?: string;
  model?: string;
  trim?: string;
  miles?: number;
  zip?: string;
}): Promise<any> {
  try {
    const queryParams = new URLSearchParams({
      api_key: MARKETCHECK_API_KEY,
      ...(params.vin && { vin: params.vin }),
      ...(params.year && { year: params.year.toString() }),
      ...(params.make && { make: params.make }),
      ...(params.model && { model: params.model }),
      ...(params.trim && { trim: params.trim }),
      ...(params.miles && { miles: params.miles.toString() }),
      ...(params.zip && { zip: params.zip }),
    });

    const response = await fetch(
      `https://api.marketcheck.com/v2/predict/car/us/marketcheck_price?${queryParams.toString()}`
    );

    if (!response.ok) {
      console.error('MarketCheck price failed:', response.statusText);
      return null;
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('MarketCheck price error:', error);
    return null;
  }
}

// Calculate depreciation curve from historical data
export function calculateDepreciationCurve(
  historicalTrends: HistoricalPriceTrend | null,
  currentPrice: number,
  ownershipYears: number
): number[] {
  if (!historicalTrends || historicalTrends.avgPrices.length < 2) {
    // Fallback to standard depreciation
    const standardRates = [1.0, 0.85, 0.75, 0.68, 0.62, 0.57, 0.53, 0.50, 0.47, 0.45, 0.43];
    return standardRates.slice(0, ownershipYears + 1).map(rate => currentPrice * rate);
  }

  // Use actual market trends to project future depreciation
  const prices = historicalTrends.avgPrices.filter(p => p > 0);
  
  // Calculate year-over-year depreciation rates from historical data
  const depreciationRates: number[] = [];
  for (let i = 1; i < prices.length; i++) {
    const rate = prices[i] / prices[i - 1];
    if (rate > 0.5 && rate < 1.2) { // Filter outliers
      depreciationRates.push(rate);
    }
  }

  if (depreciationRates.length === 0) {
    const standardRates = [1.0, 0.85, 0.75, 0.68, 0.62, 0.57, 0.53, 0.50, 0.47, 0.45, 0.43];
    return standardRates.slice(0, ownershipYears + 1).map(rate => currentPrice * rate);
  }

  // Average depreciation rate from market data
  const avgRate = depreciationRates.reduce((a, b) => a + b, 0) / depreciationRates.length;
  
  // Project forward using market-based rate with slight adjustment for age
  const projectedPrices: number[] = [currentPrice];
  for (let year = 1; year <= ownershipYears; year++) {
    const ageAdjustment = Math.max(0.92, avgRate - (year * 0.01)); // Slightly more aggressive over time
    const prevPrice = projectedPrices[year - 1];
    projectedPrices.push(prevPrice * ageAdjustment);
  }

  return projectedPrices;
}

// Calculate maintenance curve based on actual vehicle age and market data
export function calculateMaintenanceCurve(
  baseCost: number,
  ownershipYears: number,
  vehicleAge: number,
  salesData: any
): number[] {
  const maintenanceCosts: number[] = [0]; // Year 0
  
  // Maintenance increases more significantly after 5 years
  for (let year = 1; year <= ownershipYears; year++) {
    const totalAge = vehicleAge + year;
    let yearCost = baseCost;
    
    // Age-based multipliers (realistic maintenance escalation)
    if (totalAge <= 3) yearCost *= 0.8;
    else if (totalAge <= 5) yearCost *= 1.0;
    else if (totalAge <= 7) yearCost *= 1.3;
    else if (totalAge <= 10) yearCost *= 1.6;
    else yearCost *= 2.0;
    
    // Compound with previous years
    const cumulativeCost = maintenanceCosts[year - 1] + yearCost;
    maintenanceCosts.push(Math.round(cumulativeCost));
  }
  
  return maintenanceCosts;
}
