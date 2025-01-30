//@ts-nocheck

export default async function RangeSlider({ max, maxLabel, min, minLabel, onChange }) {
  return (
    <div className="relative mb-6">
      <label for="labels-range-input" className="sr-only">
        Labels range
      </label>
      <input
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
        id="labels-range-input"
        max={max}
        min={min}
        onChange={onChange}
        type="range"
        value="0"
      />
      <span className="text-sm text-gray-500 dark:text-gray-400 absolute start-0 -bottom-6">
        {minLabel}
      </span>
      <span className="text-sm text-gray-500 dark:text-gray-400 absolute start-3/3 -translate-x-1/2 rtl:translate-x-1/2 -bottom-6">
        {maxLabel}
      </span>
    </div>
  );
}
