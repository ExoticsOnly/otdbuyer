//@ts-nocheck
"use client";

export default function RangeSlider({
  label,
  max = 100,
  maxVal,
  maxLabel,
  min = 0,
  minVal,
  minLabel,
  onChangeMax,
  onChangeMin,
}) {
  return (
    <div>
      <label>{label} {`${minVal || 0} - ${maxVal || Infinity}`}</label> <br />
      <div className="flex relative mb-6">
        <div style={{ width: "50%" }}>
          <input
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
            id="labels-range-input"
            max={maxVal}
            min={min}
            onChange={(e) => {
              if (e.target.value < maxVal) {
                onChangeMin(e);
              }
            }}
            type="range"
            value={minVal}
          />
          <span className="text-xs text-gray-500 dark:text-gray-400 absolute start-0 -bottom-6">
            {minLabel}
          </span>
        </div>
        {/* <div className="absolute top-0 right-0"> */}
          <div style={{ width: "50%" }}>
          <input
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
            id="labels-range-input"
            max={max}
            min={minVal}
            onChange={(e) => {
              if (e.target.value > minVal) {
                onChangeMax(e);
              }
            }}
            type="range"
            value={maxVal}
          />
          <span className="text-xs text-gray-500 dark:text-gray-400 absolute start-3/3 -translate-x-1/2 rtl:translate-x-1/2 -bottom-6">
            {maxLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
