"use client";

import { Card } from "@/components/ui/card";

interface FunnelStage {
  stage: string;
  count: number;
  conversion: number;
}

interface FunnelChartProps {
  title: string;
  data: FunnelStage[];
}

export function FunnelChart({ title, data }: FunnelChartProps) {
  // Find the max conversion value to normalize the bar widths
  const maxConversion = Math.max(...data.map(stage => stage.conversion));
  
  // If all conversions are <= 100, use 100 as base, otherwise use the max
  const baseWidth = maxConversion <= 100 ? 100 : maxConversion;

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">{title}</h3>
      <div className="space-y-4">
        {data.map((stage, index) => {
          // Normalize width to never exceed 100%
          const width = Math.min((stage.conversion / baseWidth) * 100, 100);
          
          return (
            <div key={stage.stage} className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium">{stage.stage}</span>
                <span className="text-gray-600 dark:text-gray-400">
                  {stage.count.toLocaleString()} ({stage.conversion.toFixed(1)}%)
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-12 relative overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-medium transition-all duration-500"
                  style={{ width: `${width}%` }}
                >
                  {width > 20 && `${stage.conversion.toFixed(0)}%`}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
