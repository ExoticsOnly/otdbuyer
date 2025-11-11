// components/RangeSlider.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import "./RangeSlider.css";

interface RangeSliderProps {
  label: string;
  min: number;
  minLabel: string | number;
  max: number;
  maxLabel: string | number;
  minVal: number | string;
  maxVal: number | string;
  onRangeChange: (min: number, max: number) => void;
  formatMax?: (val: number) => string;  // Add this
  formatMin?: (val: number) => string;  // Add this
}

export default function RangeSlider({
  label,
  min,
  minLabel,
  max,
  maxLabel,
  minVal,
  maxVal,
  onRangeChange,
  formatMax,  // Add this
  formatMin,  // Add this
}: RangeSliderProps) {
  const [localMin, setLocalMin] = useState(Number(minVal));
  const [localMax, setLocalMax] = useState(Number(maxVal));
  const minInputRef = useRef<HTMLInputElement>(null);
  const maxInputRef = useRef<HTMLInputElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const minGap = 0;

  // Sync with prop changes
  useEffect(() => {
    setLocalMin(Number(minVal));
    setLocalMax(Number(maxVal));
  }, [minVal, maxVal]);

  // Update track bar styling
  useEffect(() => {
    if (trackRef.current) {
      const minPercent = ((localMin - min) / (max - min)) * 100;
      const maxPercent = ((localMax - min) / (max - min)) * 100;
      trackRef.current.style.left = `${minPercent}%`;
      trackRef.current.style.right = `${100 - maxPercent}%`;
    }
  }, [localMin, localMax, min, max]);

  const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value);
    if (value <= localMax - minGap) {
      setLocalMin(value);
      onRangeChange(value, localMax);
    }
  };

  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value);
    if (value >= localMin + minGap) {
      setLocalMax(value);
      onRangeChange(localMin, value);
    }
  };

  // Default formatting logic
  const formatMinValue = (value: number) => {
    if (formatMin) return formatMin(value);

    const isYear = label.toLowerCase() === "year";
    return isYear ? value.toString() : value.toLocaleString();
  };

  const formatMaxValue = (value: number) => {
    if (formatMax) return formatMax(value);

    const isYear = label.toLowerCase() === "year";
    if (value >= max) {
      return isYear ? `${value}+` : `${value.toLocaleString()}+`;
    }
    return isYear ? value.toString() : value.toLocaleString();
  };

  return (
    <div className="range-slider-container">
      <div className="range-slider-track">
        <div ref={trackRef} className="range-slider-fill" />
        <input
          ref={minInputRef}
          type="range"
          min={min}
          max={max}
          value={localMin}
          onChange={handleMinChange}
          className="range-slider-input range-slider-input-min"
        />
        <input
          ref={maxInputRef}
          type="range"
          min={min}
          max={max}
          value={localMax}
          onChange={handleMaxChange}
          className="range-slider-input range-slider-input-max"
        />
      </div>
      <div className="range-slider-labels">
        <span className="range-slider-value">{formatMinValue(localMin)}</span>
        <span className="range-slider-divider">-</span>
        <span className="range-slider-value">{formatMaxValue(localMax)}</span>
      </div>
    </div>
  );
}
