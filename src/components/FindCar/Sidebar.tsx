// @ts-nocheck
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { manufacturerOptions } from "./utils";
import RangeSlider from "./RangeSlider";

const inputClasses =
  "bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500";

const labelClasses =
  "block mb-2 text-sm font-medium text-gray-900 dark:text-white";

export default async function Sidebar() {
  const [search, setSearch] = useState({});

  const router = useRouter();

  const submit = () => {
    router.push();
  };

  return (
    <div className="h-auto p-5" id="sidebar" style={{ width: "350px" }}>
      <form className="max-w-sm mx-auto">
        <label for="make" className={labelClasses}>
          Make
        </label>
        <select
          id="make"
          className={inputClasses}
          onChange={(e) => {
            setSearch({ ...search, make: e.target.value });
          }}
          value={search.make}
        >
          <option selected>Choose a Make</option>
          {manufacturerOptions.map(({ key, text, value }) => (
            <option key={key} value={value}>
              {text}
            </option>
          ))}
        </select>
        <br />
        <label for="model" className={labelClasses}>
          Model
        </label>
        <input
          className={inputClasses}
          onChange={(e) => {
            setSearch({ ...search, model: e.target.value });
          }}
          value={search.model}
        />
        <br />
        <label>Price Range</label> <br />
        <RangeSlider
          {...{
            maxLabel: "$TBD",
            min: 0,
            minLabel: "$0",
            onChange: (e) => {
              setSearch({ ...search, price: e.target.value });
            },
          }}
        />
        <br />
        <label>Mileage</label> <br />
        <RangeSlider
          {...{
            maxLabel: "TBD miles",
            min: 0,
            minLabel: "0 miles",
            onChange: (e) => {
              setSearch({ ...search });
            },
          }}
        />
        <br />
        <label>Year</label>
        <RangeSlider
          {...{
            maxLabel: new Date().getFullYear(),
            min: 0,
            minLabel: "TBD",
            onChange: (e) => {
              setSearch({ ...search });
            },
          }}
        />
        <br />
        {/* <label>Seats</label> <br /> */}
        <label className={labelClasses}>Zip Code</label>
        <input className={inputClasses} />
        <br />
        <button
          onClick={() => {
            submit();
          }}
        >
          Search
        </button>
      </form>
    </div>
  );
}
