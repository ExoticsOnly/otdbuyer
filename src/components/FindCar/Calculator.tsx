"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";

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
  // Shared state for both calculator and breakdown
  const [downPaymentPercent, setDownPaymentPercent] = useState(15);
  const [creditScore, setCreditScore] = useState("good");
  const [loanTerm, setLoanTerm] = useState(60);

  // Calculate down payment and loan amount
  const downPayment = (otdPrice * downPaymentPercent) / 100;
  const loanAmount = Math.max(0, otdPrice - downPayment);

  // APR mapping based on credit score
  const getAPR = (score: string) => {
    const aprMap: Record<string, number> = {
      excellent: 4.5,
      good: 5.5,
      fair: 7.5,
      rebuilding: 10.5,
    };
    return aprMap[score] ?? 5.5;
  };

  const apr = getAPR(creditScore);
  const monthlyRate = apr / 100 / 12;

  // Standard loan payment formula: M = P * [r(1+r)^n] / [(1+r)^n - 1]
  const monthlyPayment =
    loanAmount === 0 || monthlyRate === 0
      ? 0
      : (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, loanTerm))) /
        (Math.pow(1 + monthlyRate, loanTerm) - 1);

  // Total interest paid over the life of the loan
  const totalInterest = Math.max(0, monthlyPayment * loanTerm - loanAmount);

  // OutTheDoor Financed Cost = OTD Price + Total Interest
  const otdFinancedCost = otdPrice + totalInterest;

  return (
    <div className="flex flex-col lg:flex-row justify-between gap-6">
      {/* Left Side - Calculator */}
      <div className="w-full lg:w-1/2 bg-white dark:bg-[#282828] border border-[#E8E8E8] dark:border-[#424242] rounded-xl p-6">
        <h3 className="text-2xl font-semibold mb-6">
          {/* <b>Calculate Your Payment</b> */}
        </h3>

        {/* Down Payment */}
        <div className="flex flex-col mb-6">
          <div className="flex items-center justify-between mb-2">
            <label className="text-base font-medium">
              {/* Down Payment ({downPaymentPercent}%) */}
            </label>
          </div>
          <input
            type="range"
            min={0}
            max={50}
            step={1}
            value={downPaymentPercent}
            onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
            className="w-full mb-3"
          />
          <input
            type="text"
            value={`$${downPayment.toFixed(0)}`}
            readOnly
            className="w-full h-12 px-4 bg-white dark:bg-background border border-[#E2E2E2] dark:border-[#4B4B4B] rounded-lg"
            placeholder="$"
          />
        </div>

        {/* Financed Amount */}
        <div className="flex justify-between mb-6 py-3 border-t border-b">
          <p className="font-medium">Financed</p>
          <p className="font-semibold">${loanAmount.toFixed(0)}</p>
        </div>

        {/* Credit Score */}
        <div className="mb-6">
          <label className="block text-base font-medium mb-3">Credit Score</label>
          <select
            value={creditScore}
            onChange={(e) => setCreditScore(e.target.value)}
            className="w-full h-12 px-4 bg-white dark:bg-background border border-[#E2E2E2] dark:border-[#4B4B4B] rounded-lg"
          >
            <option value="excellent">Excellent (750-850)</option>
            <option value="good">Good (700-749)</option>
            <option value="fair">Fair (641-699)</option>
            <option value="rebuilding">Rebuilding (&lt;640)</option>
          </select>
        </div>

        {/* Loan Term */}
        <div className="mb-6">
          <label className="block text-base font-medium mb-3">Loan Term</label>
          <select
            value={loanTerm}
            onChange={(e) => setLoanTerm(Number(e.target.value))}
            className="w-full h-12 px-4 bg-white dark:bg-background border border-[#E2E2E2] dark:border-[#4B4B4B] rounded-lg"
          >
            <option value={36}>36 months</option>
            <option value={48}>48 months</option>
            <option value={60}>60 months</option>
            <option value={72}>72 months</option>
            <option value={84}>84 months</option>
          </select>
        </div>

        {/* Estimated Monthly Payment */}
        <div className="flex justify-between items-center p-4 bg-[#F4F4F5] dark:bg-background rounded-lg">
          <span className="text-lg font-semibold">Estimated Monthly Payment</span>
          <span className="text-2xl font-bold text-[#008CFF]">
            ${Number.isFinite(monthlyPayment) ? monthlyPayment.toFixed(2) : "0.00"}
          </span>
        </div>
      </div>

      {/* Right Side - Payment Breakdown */}
      <div className="w-full lg:w-1/2 bg-white dark:bg-[#282828] border border-[#E8E8E8] dark:border-[#424242] rounded-xl p-6">
        <h3 className="text-2xl font-semibold mb-6">OutTheDoor Payment Breakdown</h3>

        <div className="flex flex-col space-y-4">
          {/* Listing Price */}
          <div className="flex justify-between p-3 bg-[#F4F4F5] dark:bg-background rounded">
            <b>Listing Price</b>
            <b>${listingPrice.toLocaleString()}</b>
          </div>

          {/* Taxes */}
          <div className="flex justify-between px-3">
            <p>Taxes</p>
            <p>${((listingPrice * 0.0725) || 0).toFixed(0)}</p>
          </div>

          {/* Registration and Title Fees */}
          <div className="flex justify-between px-3">
            <p>Registration and Title Fees</p>
            <p>${(300).toFixed(0)}</p>
          </div>

          {/* Dealer Fees */}
          <div className="flex justify-between px-3 pb-3 border-b">
            <p>Dealer Fees</p>
            <p>${(otdPrice - listingPrice - (listingPrice * 0.0725) - 300).toFixed(0)}</p>
          </div>

          {/* OutTheDoor Price */}
          <div className="flex justify-between p-3 bg-[#F4F4F5] dark:bg-background rounded">
            <b>OutTheDoor Price</b>
            <b className="text-[#008CFF]">${otdPrice.toLocaleString()}</b>
          </div>

          {/* Down Payment */}
          <div className="flex justify-between px-3">
            <p>Down Payment</p>
            <p>${downPayment.toFixed(0)}</p>
          </div>

          {/* Trade-in (Optional - can be removed or made dynamic) */}
          <div className="flex justify-between px-3 pb-3 border-b">
            <p>Trade-in</p>
            <p>$0</p>
          </div>

          {/* Loan Balance */}
          <div className="flex justify-between p-3 bg-[#F4F4F5] dark:bg-background rounded">
            <b>Loan Balance</b>
            <b>${loanAmount.toFixed(0)}</b>
          </div>

          {/* Term */}
          <div className="flex justify-between px-3">
            <p>Term</p>
            <p>{loanTerm} months</p>
          </div>

          {/* APR */}
          <div className="flex justify-between px-3">
            <p>APR</p>
            <p>{apr.toFixed(1)}%</p>
          </div>

          {/* Total Loan Interest Amount */}
          <div className="flex justify-between px-3 pb-3 border-b">
            <p>Total Loan Interest Amount</p>
            <p>${totalInterest.toFixed(0)}</p>
          </div>

          {/* OutTheDoor Financed Cost */}
          <div className="flex justify-between p-3 bg-[#F4F4F5] dark:bg-background rounded">
            <b>OutTheDoor Financed Cost</b>
            <b>${otdFinancedCost.toFixed(0)}</b>
          </div>

          {/* Estimated Monthly Cost */}
          <div className="flex justify-between p-3 bg-[#008CFF] text-white rounded">
            <b>Estimated Monthly Cost</b>
            <b className="text-xl">
              ${Number.isFinite(monthlyPayment) ? monthlyPayment.toFixed(2) : "0.00"}
            </b>
          </div>
        </div>
      </div>
    </div>
  );
}
