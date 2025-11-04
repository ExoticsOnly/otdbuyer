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
import { CloudUpload, ChevronDown } from "lucide-react";
import { IDealerFormData } from "../../../../../types/dealerFormData";
import { manufacturerOptions } from "../../../dealer/listings/utils";
import { postCompanyCreate } from "./actions";
import { statesOptions } from "./utils";
import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";
import Header from "@/components/Header";


const RegisterDealer = ({ setStep }: { setStep: (value: number) => void }) => {
  const [formData, setFormData] = useState<IDealerFormData>({
    type: "used",
  } as IDealerFormData);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const { theme } = useTheme();

  const submit = async () => {
    const company = await postCompanyCreate({ formData });
    if (company) {
      setStep(3);
    }
  };

  return (
    <div className={cn(
      "min-h-screen flex flex-col",
      theme === "dark" ? "bg-[#191919]" : "bg-white"
    )}>
     <Header />

      {/* Main Content */}
      <div className={cn(
        "flex-1 flex flex-col mt-10",
        theme === "dark" ? "bg-[#191919]" : "bg-white"
      )}>
        <div className={cn(
          "px-[200px] py-16 gap-8 flex flex-col",
          theme === "dark" ? "bg-[#191919]" : "bg-white"
        )}>
          {/* Title */}
          <h1 className={cn(
            "text-[35px] font-bold leading-[45px] tracking-[-0.5px]",
            theme === "dark" ? "text-white" : "text-[#424242]"
          )}>
            Register as a Dealer
          </h1>

          {/* Form Container */}
          <div className={cn(
            "rounded-xl p-8 gap-10 flex flex-col",
            theme === "dark" ? "bg-[#070708]" : "bg-[#F9FAFB]"
          )}>
            <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
              {/* Dealer Name */}
              <div className="space-y-2.5">
                <Label className={cn(
                  "text-base font-medium leading-6 tracking-[-0.2px]",
                  theme === "dark" ? "text-white" : "text-[#424242]"
                )}>
                  Dealer Name
                </Label>
                <Input
                  placeholder="John's Auto Dealer"
                  value={formData?.name || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className={cn(
                    "h-12 rounded-lg border text-base tracking-[-0.16px] font-satoshi",
                    theme === "dark"
                      ? "bg-[#282828] border-[#008CFF] text-white placeholder:text-white"
                      : "bg-white border-[#E2E2E2] text-[#424242] placeholder:text-gray-400"
                  )}
                />
              </div>

              {/* Phone and Email Row */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2.5">
                  <Label className={cn(
                    "text-base font-medium leading-6 tracking-[-0.2px]",
                    theme === "dark" ? "text-white" : "text-[#424242]"
                  )}>
                    Dealership Phone Number
                  </Label>
                  <Input
                    type="tel"
                    placeholder="Phone Number"
                    value={formData?.phone || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className={cn(
                      "h-12 rounded-lg border text-base tracking-[-0.16px] font-satoshi",
                      theme === "dark"
                        ? "bg-[#282828] border-[#737373] text-white placeholder:text-[#B1B1B1]"
                        : "bg-white border-[#E2E2E2] text-[#424242] placeholder:text-gray-400"
                    )}
                  />
                  {/* <button className="text-[#008CFF] text-sm font-bold">
                    Make it same as account
                  </button> */}
                </div>

                <div className="space-y-2.5">
                  <Label className={cn(
                    "text-base font-medium leading-6 tracking-[-0.2px]",
                    theme === "dark" ? "text-white" : "text-[#424242]"
                  )}>
                    Dealership Email
                  </Label>
                  <Input
                    type="email"
                    placeholder="Email"
                    value={formData?.email || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className={cn(
                      "h-12 rounded-lg border text-base tracking-[-0.16px] font-satoshi",
                      theme === "dark"
                        ? "bg-[#282828] border-[#737373] text-white placeholder:text-[#B1B1B1]"
                        : "bg-white border-[#E2E2E2] text-[#424242] placeholder:text-gray-400"
                    )}
                  />
                  {/* <button className="text-[#008CFF] text-sm font-bold">
                    Make it same as account
                  </button> */}
                </div>
              </div>

              {/* Street, State, Zipcode Row */}
              <div className="grid grid-cols-3 gap-6">
                <div className="space-y-2.5">
                  <Label className={cn(
                    "text-base font-medium leading-6 tracking-[-0.2px]",
                    theme === "dark" ? "text-white" : "text-[#424242]"
                  )}>
                    Street
                  </Label>
                  <Input
                    placeholder="Street"
                    value={formData?.street || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, street: e.target.value })
                    }
                    className={cn(
                      "h-12 rounded-lg border text-base tracking-[-0.16px] font-satoshi",
                      theme === "dark"
                        ? "bg-[#282828] border-[#737373] text-white placeholder:text-[#B1B1B1]"
                        : "bg-white border-[#E2E2E2] text-[#424242] placeholder:text-gray-400"
                    )}
                  />
                </div>

                <div className="space-y-2.5">
                  <Label className={cn(
                    "text-base font-medium leading-6 tracking-[-0.2px]",
                    theme === "dark" ? "text-white" : "text-[#424242]"
                  )}>
                    State
                  </Label>
                  <Select
                    value={formData?.state || ""}
                    onValueChange={(value) =>
                      setFormData({ ...formData, state: value })
                    }
                  >
                    <SelectTrigger className={cn(
                      "h-12 rounded-lg border text-base font-satoshi",
                      theme === "dark"
                        ? "bg-[#282828] border-[#737373] text-[#B1B1B1]"
                        : "bg-white border-[#E2E2E2] text-gray-400"
                    )}>
                      <SelectValue placeholder="State" />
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

                <div className="space-y-2.5">
                  <Label className={cn(
                    "text-base font-medium leading-6 tracking-[-0.2px]",
                    theme === "dark" ? "text-white" : "text-[#424242]"
                  )}>
                    Zipcode
                  </Label>
                  <Input
                    placeholder="Zipcode"
                    value={formData?.zipcode || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, zipcode: e.target.value })
                    }
                    className={cn(
                      "h-12 rounded-lg border text-base tracking-[-0.16px] font-satoshi",
                      theme === "dark"
                        ? "bg-[#282828] border-[#737373] text-white placeholder:text-[#B1B1B1]"
                        : "bg-white border-[#E2E2E2] text-[#424242] placeholder:text-gray-400"
                    )}
                  />
                </div>
              </div>

              {/* Dealer License Number */}
              <div className="space-y-2.5">
                <Label className={cn(
                  "text-base font-medium leading-6 tracking-[-0.2px]",
                  theme === "dark" ? "text-white" : "text-[#424242]"
                )}>
                  Dealer License Number
                </Label>
                <Input
                  placeholder="License Number"
                  value={formData?.license || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, license: e.target.value })
                  }
                  className={cn(
                    "h-12 rounded-lg border text-base tracking-[-0.16px] font-satoshi",
                    theme === "dark"
                      ? "bg-[#282828] border-[#737373] text-white placeholder:text-[#B1B1B1]"
                      : "bg-white border-[#E2E2E2] text-[#424242] placeholder:text-gray-400"
                  )}
                />
              </div>

              {/* License Certificate Upload */}
              <div className="space-y-2.5">
                <Label className={cn(
                  "text-base font-medium leading-6 tracking-[-0.2px]",
                  theme === "dark" ? "text-white" : "text-[#424242]"
                )}>
                  License Certificate
                </Label>
                <div className={cn(
                  "border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center gap-4 cursor-pointer transition",
                  theme === "dark"
                    ? "border-[#737373] bg-[#282828] hover:border-[#008CFF]"
                    : "border-gray-300 bg-gray-50 hover:border-[#008CFF]"
                )}>
                  <CloudUpload className={cn(
                    "w-6 h-6",
                    theme === "dark" ? "text-[#B1B1B1]" : "text-gray-400"
                  )} />
                  <span className={cn(
                    "text-base tracking-[-0.2px] font-satoshi",
                    theme === "dark" ? "text-[#B1B1B1]" : "text-gray-400"
                  )}>
                    Upload your license here
                  </span>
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
                    className="hidden"
                  />
                </div>
              </div>

              {/* Next Button */}
              <Button
                type="button"
                onClick={submit}
                className="w-auto h-12 rounded-[30px] bg-[#008CFF] px-7 font-satoshi text-base font-medium leading-6 tracking-[-0.2px] text-white hover:bg-[#0077d9] ml-auto"
              >
                Next
              </Button>
            </form>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className={cn(
        "flex justify-center items-center px-10 py-5 gap-7 border-t",
        theme === "dark" ? "bg-[#191919] border-[#282828]" : "bg-white border-gray-200"
      )}>
        <p className={cn(
          "text-base font-outfit",
          theme === "dark" ? "text-white" : "text-gray-900"
        )}>
          Copyright © 2024 OutTheDoor- All Rights Reserved
        </p>
        <div className={cn(
          "h-7 border-l",
          theme === "dark" ? "border-white" : "border-gray-900"
        )} />
        <a href="#" className={cn(
          "text-base font-outfit",
          theme === "dark" ? "text-white" : "text-gray-900"
        )}>
          Privacy Policy
        </a>
      </footer>
    </div>
  );
};

export default RegisterDealer;
