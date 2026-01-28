"use client";

import { Card } from "@/components/ui/card";
import { ArrowUp, ArrowDown, Minus } from "lucide-react";

interface KPICardProps {
  title: string;
  value: string | number;
  trend?: number;
  format?: "number" | "currency" | "percentage";
  onClick?: () => void;
}

export function KPICard({ title, value, trend, format = "number", onClick }: KPICardProps) {
  const formatValue = (val: string | number) => {
    const numVal = typeof val === "string" ? parseFloat(val) : val;
    
    if (format === "currency") {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(numVal);
    }
    
    if (format === "percentage") {
      return `${numVal}%`;
    }
    
    return numVal.toLocaleString();
  };

  const getTrendIcon = () => {
    if (!trend || trend === 0) return <Minus className="w-4 h-4" />;
    if (trend > 0) return <ArrowUp className="w-4 h-4" />;
    return <ArrowDown className="w-4 h-4" />;
  };

  const getTrendColor = () => {
    if (!trend || trend === 0) return "text-gray-500";
    if (trend > 0) return "text-green-600 dark:text-green-400";
    return "text-red-600 dark:text-red-400";
  };

  return (
    <Card
      className={`p-6 ${onClick ? "cursor-pointer hover:shadow-md transition-shadow" : ""}`}
      onClick={onClick}
    >
      <div className="space-y-2">
        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
        <div className="flex items-end justify-between">
          <p className="text-3xl font-bold">{formatValue(value)}</p>
          {trend !== undefined && (
            <div className={`flex items-center space-x-1 text-sm font-medium ${getTrendColor()}`}>
              {getTrendIcon()}
              <span>{Math.abs(trend).toFixed(1)}%</span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
