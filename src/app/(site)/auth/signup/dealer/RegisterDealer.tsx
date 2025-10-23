"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { IDealerFormData } from "../../../../../types/dealerFormData";
import { manufacturerOptions } from "../../../dealer/listings/utils";
import { postCompanyCreate } from "./actions";
import { statesOptions } from "./utils";
import { useSession } from "next-auth/react";

const RegisterDealer = ({ setStep }: { setStep: (value: number) => void }) => {
  const [formData, setFormData] = useState<IDealerFormData>({
    type: "used", // Initialize with default value
  } as IDealerFormData);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);

  const submit = async () => {
    const company = await postCompanyCreate({ formData });
    if (company) {
      setStep(3);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-3">Register as a Dealer</h1>
        <p className="text-gray-600">
          Provide your dealership details and point of contact information to
          help us assist you better.
        </p>
      </div>

      <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
        {/* Dealer Name */}
        <div className="space-y-2">
          <Label htmlFor="dealerName">Dealer Name</Label>
          <Input
            id="dealerName"
            placeholder="Enter your dealership name"
            value={formData?.name || ""}
            onChange={(e) =>
              setFormData({ ...formData, name: e.target.value })
            }
          />
        </div>

        {/* Phone and Email */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="phone">Dealership contact phone number</Label>
            <Input
              id="phone"
              type="tel"
              value={formData?.phone || ""}
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Dealership contact email</Label>
            <Input
              id="email"
              type="email"
              value={formData?.email || ""}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
            />
          </div>
        </div>

        {/* Street and State */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="street">Street</Label>
            <Input
              id="street"
              value={formData?.street || ""}
              onChange={(e) =>
                setFormData({ ...formData, street: e.target.value })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="state">State</Label>
            <Select
              value={formData?.state || ""}
              onValueChange={(value) =>
                setFormData({ ...formData, state: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select state" />
              </SelectTrigger>
              <SelectContent>
                {statesOptions.map((state) => (
                  <SelectItem key={state.value} value={state.value}>
                    {state.text}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Zipcode and License Number */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="zipcode">Zipcode</Label>
            <Input
              id="zipcode"
              value={formData?.zipcode || ""}
              onChange={(e) =>
                setFormData({ ...formData, zipcode: e.target.value })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="license">Dealer License Number</Label>
            <Input
              id="license"
              value={formData?.license || ""}
              onChange={(e) =>
                setFormData({ ...formData, license: e.target.value })
              }
            />
          </div>
        </div>

        {/* Total Dealer Fees */}
        <div className="space-y-2">
          <Label htmlFor="fees">Total Dealer Fees</Label>
          <Input
            id="fees"
            type="number"
            placeholder="Enter your dealership fees"
            value={formData?.fees || ""}
            onChange={(e) =>
              setFormData({ ...formData, fees: e.target.value })
            }
          />
          <p className="text-sm text-gray-600">
            This should include any documentation fees, electronic filing fees
            and/or any fees you charge the customer that are not taxes or
            registration.
          </p>
        </div>

        {/* Dealer License Upload */}
        <div className="space-y-2">
          <Label htmlFor="licenseUpload">Dealer License</Label>
          <Input
            id="licenseUpload"
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                setFormData({ ...formData, licenseS3: String(file) });
              }
            }}
          />
        </div>

        {/* Car Type Radio - FIXED */}
        <div className="space-y-3">
          <Label>Select Car Type</Label>
          <RadioGroup
            value={formData?.type || "used"}
            onValueChange={(value) => {
              console.log("Radio changed to:", value); // Debug log
              setFormData({ ...formData, type: value });
            }}
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="used" id="used" />
              <Label htmlFor="used" className="font-normal cursor-pointer">
                Used Car Dealer
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="new" id="new" />
              <Label htmlFor="new" className="font-normal cursor-pointer">
                New Car Franchise Dealer
              </Label>
            </div>
          </RadioGroup>
        </div>

        {/* Car Brands */}
        <div className="space-y-2">
          <Label>Car Brands</Label>
          <Select
            value={selectedBrands[selectedBrands.length - 1] || ""}
            onValueChange={(value) => {
              if (!selectedBrands.includes(value)) {
                const newBrands = [...selectedBrands, value];
                setSelectedBrands(newBrands);
                setFormData({ ...formData, brands: newBrands });
              }
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select car brands" />
            </SelectTrigger>
            <SelectContent>
              {manufacturerOptions.map((brand) => (
                <SelectItem key={brand.value} value={brand.value}>
                  {brand.text}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedBrands.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {selectedBrands.map((brand, idx) => (
                <span
                  key={idx}
                  className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center gap-2"
                >
                  {brand}
                  <button
                    type="button"
                    onClick={() => {
                      const newBrands = selectedBrands.filter((b) => b !== brand);
                      setSelectedBrands(newBrands);
                      setFormData({ ...formData, brands: newBrands });
                    }}
                    className="hover:text-blue-600"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <Button
          type="button"
          onClick={submit}
          className="w-full"
          size="lg"
        >
          Next
        </Button>

        <p className="text-center text-sm text-gray-600">
          Already have an account?{" "}
          <a href="/login" className="text-blue-600 hover:underline">
            Sign In
          </a>
        </p>
      </form>
    </div>
  );
};

export default RegisterDealer;
