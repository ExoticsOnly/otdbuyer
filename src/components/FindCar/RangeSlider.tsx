"use client";

import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";

interface RangeSliderProps {
  label: string;
  min: number;
  max: number;
  minVal: number;
  maxVal: number;
  minLabel: string | number;
  maxLabel: string | number;
  onChangeMin: (e: { target: { value: number } }) => void;
  onChangeMax: (e: { target: { value: number } }) => void;
}

export default function RangeSlider({
  label,
  min = 0,
  max = 100,
  minVal,
  maxVal,
  minLabel,
  maxLabel,
  onChangeMin,
  onChangeMax,
}: RangeSliderProps) {
  const formatValue = (value: number) => {
    if (label === "Price") {
      return `$${value.toLocaleString()}`;
    }
    if (label === "Mileage") {
      return value.toLocaleString();
    }
    return value.toString();
  };

  const getStep = () => {
    if (label === "Year") return 1;
    if (label === "Price") return 5000;
    if (label === "Mileage") return 5000;
    return 1;
  };

  return (
    <div className="space-y-4">
      {/* Header with current range */}
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium text-foreground">{label}</Label>
        <span className="text-sm font-semibold text-primary">
          {formatValue(minVal || min)} - {formatValue(maxVal || max)}
        </span>
      </div>

      {/* Dual Range Slider */}
      <div className="space-y-4">
        {/* Min Slider */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor={`${label}-min`} className="text-xs text-muted-foreground">
              Minimum
            </Label>
            <span className="text-xs font-medium">{formatValue(minVal || min)}</span>
          </div>
          <Slider
            id={`${label}-min`}
            min={min}
            max={maxVal || max}
            step={getStep()}
            value={[minVal || min]}
            onValueChange={([value]: any) => {
              if (value < (maxVal || max)) {
                onChangeMin({ target: { value } });
              }
            }}
            className="w-full"
          />
        </div>

        {/* Max Slider */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor={`${label}-max`} className="text-xs text-muted-foreground">
              Maximum
            </Label>
            <span className="text-xs font-medium">{formatValue(maxVal || max)}</span>
          </div>
          <Slider
            id={`${label}-max`}
            min={minVal || min}
            max={max}
            step={getStep()}
            value={[maxVal || max]}
            onValueChange={([value]: any) => {
              if (value > (minVal || min)) {
                onChangeMax({ target: { value } });
              }
            }}
            className="w-full"
          />
        </div>
      </div>

      {/* Min/Max Labels */}
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{minLabel}</span>
        <span>{maxLabel}</span>
      </div>
    </div>
  );
}
