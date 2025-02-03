// @ts-nocheck
"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import { manufacturerOptions } from "./utils";
import RangeSlider from "./RangeSlider";

const inputClasses =
  "bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500";

const labelClasses =
  "block mb-2 text-sm font-medium text-gray-900 dark:text-white";

export default function Sidebar() {
  const [search, setSearch] = useState({});

  const pathname = usePathname();
  const router = useRouter();

  const submit = () => {
    const searchKeys = Object.entries(search).map(([key, val]) => {
      return { [key]: val };
    });

    const queryString = `searchKeys=${encodeURIComponent(JSON.stringify(searchKeys))}&searchType=AND`;

    router.push(`${pathname}?${queryString}`);
  };

  console.log(search);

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
          <option>Choose a Make</option>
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
            console.log(e.target.value);
            setSearch({ ...search, model: e.target.value });
          }}
          value={search.model}
        />
        <br />
        <RangeSlider
          {...{
            label: `Price`,
            max: 1000000,
            maxLabel: "$1,000,000",
            maxVal: search?.price?.max || 1000000,
            min: 0,
            minLabel: "$0",
            minVal: search?.price?.min || 0,
            onChangeMin: (e) => {
              setSearch({
                ...search,
                price: { ...search.price, min: e.target.value },
              });
            },
            onChangeMax: (e) => {
              setSearch({
                ...search,
                price: { ...search.price, max: e.target.value },
              });
            },
          }}
        />
        <br />
        <RangeSlider
          {...{
            label: `Mileage`,
            max: 500000,
            maxLabel: "500,000",
            maxVal: search?.mileage?.max || 500000,
            min: 0,
            minLabel: "0",
            minVal: search?.mileage?.min || 0,
            onChangeMin: (e) => {
              setSearch({
                ...search,
                mileage: { ...search.mileage, min: e.target.value },
              });
            },
            onChangeMax: (e) => {
              setSearch({
                ...search,
                mileage: { ...search.mileage, max: e.target.value },
              });
            },
          }}
        />
        <br />
        <RangeSlider
          {...{
            label: `Year`,
            max: new Date().getFullYear(),
            maxLabel: new Date().getFullYear(),
            maxVal: search?.year?.max || new Date().getFullYear(),
            min: 1940,
            minLabel: 1940,
            minVal: search?.year?.min ||1940,
            onChangeMin: (e) => {
              setSearch({
                ...search,
                year: { ...search.year, min: e.target.value },
              });
            },
            onChangeMax: (e) => {
              setSearch({
                ...search,
                year: { ...search.year, max: e.target.value },
              });
            },
          }}
        />
        <br />
        {/* <label>Seats</label> <br /> */}
        <label className={labelClasses}>Zip Code</label>
        <input className={inputClasses} />
        <br />
        <button
          onClick={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          Search
        </button>
      </form>
    </div>
  );
}
