"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { KPICard } from "@/components/Analytics/KPICard";
import { LineChart } from "@/components/Analytics/LineChart";
import { BarChart } from "@/components/Analytics/BarChart";
import { FunnelChart } from "@/components/Analytics/FunnelChart";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download, AlertCircle, TrendingUp, TrendingDown } from "lucide-react";

export default function DealerAnalytics() {
  const { data: session } = useSession();
  const [period, setPeriod] = useState("30");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [overview, setOverview] = useState<any>(null);
  const [inventory, setInventory] = useState<any>(null);
  const [sales, setSales] = useState<any>(null);
  const [pricing, setPricing] = useState<any>(null);
  const [leads, setLeads] = useState<any>(null);

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const [overviewRes, inventoryRes, salesRes, pricingRes, leadsRes] = await Promise.all([
        fetch(`/api/dealer/analytics/overview?period=${period}`),
        fetch(`/api/dealer/analytics/inventory?period=${period}`),
        fetch(`/api/dealer/analytics/sales?period=${period}&groupBy=${period === "90" ? "month" : "day"}`),
        fetch(`/api/dealer/analytics/pricing`),
        fetch(`/api/dealer/analytics/leads?period=${period}`),
      ]);

      // Check if all responses are OK
      if (!overviewRes.ok || !inventoryRes.ok || !salesRes.ok || !pricingRes.ok || !leadsRes.ok) {
        const errorData = await overviewRes.json().catch(() => ({ error: "Unknown error" }));
        throw new Error(errorData.error || "Failed to fetch analytics data");
      }

      const [overviewData, inventoryData, salesData, pricingData, leadsData] = await Promise.all([
        overviewRes.json(),
        inventoryRes.json(),
        salesRes.json(),
        pricingRes.json(),
        leadsRes.json(),
      ]);

      // Validate data structure
      if (!overviewData?.kpis) {
        throw new Error("Invalid data structure received from server");
      }

      setOverview(overviewData);
      setInventory(inventoryData);
      setSales(salesData);
      setPricing(pricingData);
      setLeads(leadsData);
    } catch (err: any) {
      console.error("Failed to fetch analytics:", err);
      setError(err.message || "Failed to load analytics data");
    } finally {
      setLoading(false);
    }
  };

  const exportReport = () => {
    // Implement CSV/PDF export
    alert("Export functionality to be implemented");
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading analytics...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Error Loading Analytics</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
          <Button onClick={fetchAnalytics}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  // Check if data is valid
  if (!overview || !inventory || !sales || !pricing || !leads) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">No analytics data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-background p-4 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Dealer Analytics Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Track your dealership performance and insights
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7d</SelectItem>
                <SelectItem value="30">Last 30d</SelectItem>
                <SelectItem value="60">Last 60d</SelectItem>
                <SelectItem value="90">Last 90d</SelectItem>
              </SelectContent>
            </Select>
            
            <Button onClick={exportReport} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            title="Total Cars Listed"
            value={overview.kpis.totalListings.value}
            trend={overview.kpis.totalListings.trend}
          />
          <KPICard
            title="Active Listings"
            value={overview.kpis.activeListings.value}
          />
          <KPICard
            title={`Sold (Last ${period}d)`}
            value={overview.kpis.soldListings.value}
            trend={overview.kpis.soldListings.trend}
          />
          <KPICard
            title="Pending Sales"
            value={overview.kpis.pendingListings.value}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            title="Active Leads"
            value={overview.kpis.totalLeads.value}
            trend={overview.kpis.totalLeads.trend}
          />
          <KPICard
            title="Lead Conversion"
            value={overview.kpis.leadConversion.value}
            format="percentage"
          />
          <KPICard
            title="Total Revenue"
            value={overview.kpis.totalRevenue.value}
            trend={overview.kpis.totalRevenue.trend}
            format="currency"
          />
          <KPICard
            title="Avg Days on Lot"
            value={overview.kpis.avgDaysOnLot.value}
          />
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="inventory" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="inventory">Inventory</TabsTrigger>
            <TabsTrigger value="sales">Sales & Revenue</TabsTrigger>
            <TabsTrigger value="pricing">Pricing</TabsTrigger>
            <TabsTrigger value="leads">Leads</TabsTrigger>
          </TabsList>

          {/* Inventory Tab */}
          <TabsContent value="inventory" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <BarChart
                title="Inventory Status"
                data={inventory.breakdown.map((b: any) => ({
                  status: b.status,
                  count: b._count.id,
                }))}
                xKey="status"
                yKeys={[{ key: "count", color: "#3b82f6", name: "Vehicles" }]}
                height={250}
              />
              
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Quick Stats</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Avg Days on Lot</span>
                    <span className="font-semibold">{overview.kpis.avgDaysOnLot.value} days</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">At-Risk Vehicles</span>
                    <span className="font-semibold text-orange-600">{inventory.atRiskVehicles.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Total Active</span>
                    <span className="font-semibold">{overview.kpis.activeListings.value}</span>
                  </div>
                </div>
              </Card>
            </div>

            {/* Inventory Table */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Recent Inventory</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b dark:border-gray-700">
                      <th className="text-left py-3 px-4">Vehicle</th>
                      <th className="text-left py-3 px-4">Status</th>
                      <th className="text-right py-3 px-4">Days Listed</th>
                      <th className="text-right py-3 px-4">Price</th>
                      <th className="text-right py-3 px-4">Leads</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inventory.inventory.slice(0, 10).map((item: any) => (
                      <tr key={item.id} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800">
                        <td className="py-3 px-4">
                          {item.year} {item.make} {item.model}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            item.status === "published" 
                              ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200" 
                              : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200"
                          }`}>
                            {item.status}
                          </span>
                        </td>
                        <td className="text-right py-3 px-4">{item.daysListed}</td>
                        <td className="text-right py-3 px-4">
                          ${item.listingPrice?.toLocaleString()}
                        </td>
                        <td className="text-right py-3 px-4">{item.leadsCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* At Risk Vehicles */}
            {inventory.atRiskVehicles.length > 0 && (
              <Card className="p-6 border-orange-200 dark:border-orange-800">
                <div className="flex items-center gap-2 mb-4">
                  <AlertCircle className="w-5 h-5 text-orange-600" />
                  <h3 className="text-lg font-semibold">Vehicles At Risk</h3>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  These vehicles have been listed for 45+ days with low engagement
                </p>
                <div className="space-y-3">
                  {inventory.atRiskVehicles.slice(0, 5).map((vehicle: any) => (
                    <div key={vehicle.id} className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                      <div>
                        <p className="font-medium">{vehicle.year} {vehicle.make} {vehicle.model}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {vehicle.daysListed} days • {vehicle.viewCount} views • {vehicle.leadCount} leads
                        </p>
                      </div>
                      <p className="font-semibold">${vehicle.listingPrice?.toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </TabsContent>

          {/* Sales Tab */}
          <TabsContent value="sales" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <KPICard
                title="Avg List Price"
                value={sales.metrics.avgListPrice}
                format="currency"
              />
              <KPICard
                title="Avg Sale Price"
                value={sales.metrics.avgSalePrice}
                format="currency"
              />
              <KPICard
                title="Avg Discount"
                value={sales.metrics.avgDiscount.toFixed(1)}
                format="percentage"
              />
            </div>

            <LineChart
              title="Revenue Over Time"
              data={sales.salesOverTime}
              xKey="date"
              yKeys={[
                { key: "revenue", color: "#10b981", name: "Revenue ($)" },
              ]}
              height={300}
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <BarChart
                title="Sales Volume"
                data={sales.salesOverTime}
                xKey="date"
                yKeys={[
                  { key: "count", color: "#3b82f6", name: "Vehicles Sold" },
                ]}
                height={250}
              />

              <BarChart
                title="Revenue by Category"
                data={sales.revenueByCategory}
                xKey="category"
                yKeys={[
                  { key: "revenue", color: "#8b5cf6", name: "Revenue ($)" },
                ]}
                height={250}
              />
            </div>
          </TabsContent>

          {/* Pricing Tab */}
          <TabsContent value="pricing" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <KPICard
                title="Above Market"
                value={pricing.insights.overpriced}
              />
              <KPICard
                title="At Market"
                value={pricing.insights.competitive}
              />
              <KPICard
                title="Below Market"
                value={pricing.insights.underpriced}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <BarChart
                title="Price Distribution"
                data={pricing.priceDistribution}
                xKey="range"
                yKeys={[
                  { key: "count", color: "#3b82f6", name: "Vehicles" },
                ]}
                height={250}
              />

              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Pricing Summary</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Avg Listing Price</span>
                    <span className="font-semibold">
                      ${Math.round(pricing.avgListingPrice).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Competitive Listings</span>
                    <span className="font-semibold text-green-600">
                      {pricing.insights.competitive}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Need Price Review</span>
                    <span className="font-semibold text-orange-600">
                      {pricing.insights.overpriced}
                    </span>
                  </div>
                </div>
              </Card>
            </div>

            {/* Price Optimization Suggestions */}
            {pricing.suggestions.length > 0 && (
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Price Optimization Suggestions</h3>
                <div className="space-y-4">
                  {pricing.suggestions.map((suggestion: any) => (
                    <div key={suggestion.id} className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-medium">{suggestion.vehicle}</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            Current: ${suggestion.yourPrice.toLocaleString()} • 
                            Market Avg: ${Math.round(suggestion.marketAvg).toLocaleString()} • 
                            {suggestion.priceDiffPercent > 0 ? "+" : ""}{suggestion.priceDiffPercent.toFixed(1)}%
                          </p>
                          <div className="mt-2 flex items-center gap-2">
                            <TrendingDown className="w-4 h-4 text-blue-600" />
                            <span className="text-sm font-medium text-blue-600">
                              Lower by ${Math.round(suggestion.suggestedReduction).toLocaleString()} 
                              to ${Math.round(suggestion.suggestedPrice).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            Estimated impact: {suggestion.estimatedLeadIncrease} more leads
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </TabsContent>

          {/* Leads Tab */}
          <TabsContent value="leads" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <KPICard
                title="Active Leads"
                value={leads.metrics.activeLeads}
              />
              <Card className="p-6">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Avg Response Time</p>
                <p className="text-3xl font-bold">
                  {leads.metrics.avgResponseTime.hours}h {leads.metrics.avgResponseTime.minutes}m
                </p>
              </Card>
              <KPICard
                title="Conversion Rate"
                value={leads.metrics.conversionRate}
                format="percentage"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <FunnelChart
                title="Lead Funnel"
                data={leads.funnel}
              />

              <BarChart
                title="Leads by Vehicle (Top 10)"
                data={leads.leadsByVehicle}
                xKey="vehicle"
                yKeys={[
                  { key: "leadCount", color: "#f59e0b", name: "Leads" },
                ]}
                height={300}
              />
            </div>
          </TabsContent>
        </Tabs>

        {/* Insights Panel */}
        <Card className="p-6 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20">
          <h3 className="text-lg font-semibold mb-4">📊 Key Insights</h3>
          <div className="space-y-3">
            {inventory.atRiskVehicles.length > 0 && (
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5" />
                <p className="text-sm">
                  <span className="font-semibold">{inventory.atRiskVehicles.length} vehicles</span> have been listed for 60+ days with below-average engagement
                </p>
              </div>
            )}
            
            {inventory.fastestSelling.length > 0 && (
              <div className="flex items-start gap-3">
                <TrendingUp className="w-5 h-5 text-green-600 mt-0.5" />
                <p className="text-sm">
                  <span className="font-semibold">{inventory.fastestSelling[0]?.listing?.make}</span> models are selling {inventory.fastestSelling[0]?.daysListed} days faster than average
                </p>
              </div>
            )}
            
            {pricing.suggestions.length > 0 && (
              <div className="flex items-start gap-3">
                <TrendingDown className="w-5 h-5 text-blue-600 mt-0.5" />
                <p className="text-sm">
                  Price adjustments on {pricing.suggestions.length} vehicles could increase lead volume by 15-20%
                </p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
