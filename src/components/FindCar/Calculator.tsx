"use client";

import { useState } from "react";

const creditOptions = {
  Rebuilding: "<640",
  Fair: "641-699",
  Good: "700-749",
  Excellent: "750-850",
};

const termOptions = [48, 60, 72];

export default function Calculator({
  listingPrice,
  otdPrice,
}: {
  listingPrice: number;
  otdPrice: number;
}) {
  const [apr, setApr] = useState<number>();
  const [downPayment, setDownPayment] = useState(0);
  const [term, setTerm] = useState<number>();

  return (
    <div className="flex justify-between">
      <div className="w-1/2 pr-5">
        <h3>
          <b>Calculate Your Payment</b>
        </h3>
        <br />
        <div className="flex flex-col">
          <label>Down Payment ( {(downPayment ? downPayment / otdPrice : 0) * 100}% )</label>
          <input
            onChange={(e) => setDownPayment(parseInt(e.target.value))}
            placeholder="$"
          />
        </div>
        <br />
        <div className="flex justify-between">
          <p>Financed</p>
          <p>${otdPrice - downPayment}</p>
        </div>
        <br />
        <div>
          <label>Credit Score</label>
          <div className="flex">
            {Object.entries(creditOptions).map(([key, val]) => (
              <div className="flex flex-col m-5">
                <b>{key}</b>
                <p className="text-center">{val}</p>
              </div>
            ))}
          </div>
        </div>
        <div>
          <label>Loan Term</label>
          <div className="flex">
            {termOptions.map((val) => (
              <div className="flex flex-col m-5">
                <b className="text-center">{val}</b>
                Months
              </div>
            ))}
          </div>
        </div>
        <button>Calculate</button>
      </div>
      <div className="w-1/2 pl-5">
        <h3>OutTheDoor Payment Breakdown</h3>
        <br />
        <div className="flex flex-col">
          <div className="flex justify-between">
            <b>Listing Price</b>
            <b>${listingPrice}</b>
          </div>
          <br />
          <div className="flex justify-between">
            <p>Taxes</p>
            <p>${}</p>
          </div>
          <br />
          <div className="flex justify-between">
            <p>Registration and Title Fees</p>
            <p>${}</p>
          </div>
          <br />
          <div className="flex justify-between">
            <p>Dealer Fees</p>
            <p>${}</p>
          </div>

          <div className="flex justify-between">
            <b>OutTheDoor Price</b>
            <b>${otdPrice}</b>
          </div>
          <br />
          <div className="flex justify-between">
            <p>?</p>
            <p>${}</p>
          </div>
          <br />
          <div className="flex justify-between">
            <p>?</p>
            <p>${}</p>
          </div>
          <br />

          <div className="flex justify-between">
            <b>Loan Balance</b>
            <b>${otdPrice - downPayment}</b>
          </div>
          <br />
          <div className="flex justify-between">
            <p>Term</p>
            <p>{term}</p>
          </div>
          <br />
          <div className="flex justify-between">
            <p>APR</p>
            <p>{}</p>
          </div>
          <br />
          <div className="flex justify-between">
            <p>Total Loan Interest Amount</p>
            <p>${(term || 0) / 12 * (otdPrice - downPayment) * (apr || 1)}</p>
          </div>
          <br />

          <div className="flex justify-between">
            <b>OutTheDoor Financed Cost</b>
            <b>${(term || 0) / 12 * (otdPrice - downPayment) * (apr || 1) + otdPrice}</b>
          </div>
          <br />

          <div className="flex justify-between">
            <b>Estimated Monthly Cost</b>
            <b>
              $
              {((term || 0) / 12 * (otdPrice - downPayment) * (apr || 1) + otdPrice) / (term || 1)}
            </b>
          </div>
        </div>
      </div>
    </div>
  );
}
