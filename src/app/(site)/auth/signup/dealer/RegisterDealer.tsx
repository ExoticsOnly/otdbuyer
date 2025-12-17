"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useTheme } from "next-themes";
import { CloudUpload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import type { IDealerFormData } from "../../../../../types/dealerFormData";
import { statesOptions } from "./utils";
import { cn } from "@/lib/utils";
import { dispatchNotification } from "../../../api"; // <-- keep your correct path

async function createCompanyClient(formData: IDealerFormData) {
  const fileData = new FormData();

  Object.entries(formData).forEach(([key, val]) => {
    if (val instanceof File) {
      fileData.append("file", val); // must match route handler key
    } else if (Array.isArray(val) || (typeof val === "object" && val !== null)) {
      fileData.append(key, JSON.stringify(val));
    } else if (val !== undefined && val !== null) {
      fileData.append(key, String(val));
    }
  });

  const res = await fetch("/api/v1/company", {
    method: "POST",
    body: fileData,
    credentials: "include",
  });

  console.log("Create company response status:", res);

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message || "Failed to create company");
  return data;
}

const RegisterDealer = ({ setStep }: { setStep: (value: number) => void }) => {
  const [formData, setFormData] = useState<IDealerFormData>({ type: "used" } as IDealerFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { theme } = useTheme();
  const { update } = useSession();

  const submit = async () => {
    setIsSubmitting(true);
    try {
      await createCompanyClient(formData);
      dispatchNotification({ message: "Company Created", type: "SUCCESS" });
      await update();
      setStep(4);
    } catch (err: any) {
      dispatchNotification({ message: err?.message || "Something went wrong", type: "ERROR" });
    } finally {
      setIsSubmitting(false);
    }
  };


  return (
    <div className="w-full max-w-full pb-16 sm:pb-20 overflow-x-hidden">
      {/* Header */}
      <div className="text-center mb-6 sm:mb-8">
        <h1
          className={cn(
            "text-2xl sm:text-3xl font-bold mb-2",
            theme === "dark" ? "text-foreground" : "text-[#424242]"
          )}
        >
          Dealer Information
        </h1>
        <p
          className={cn(
            "text-sm sm:text-base px-4",
            theme === "dark"
              ? "text-muted-foreground"
              : "text-[#696D8C]"
          )}
        >
          Provide your dealership details and point of contact information
          <br className="hidden sm:block" />
          to help us assist you better.
        </p>
      </div>

      <form className="space-y-4 sm:space-y-6 pb-8 w-full max-w-full" onSubmit={(e) => e.preventDefault()}>
        {/* Dealer Name */}
        <div className="space-y-2 w-full">
          <Label
            className={cn(
              "text-sm sm:text-base font-semibold",
              theme === "dark" ? "text-foreground" : "text-[#424242]"
            )}
          >
            Dealer Name
          </Label>
          <Input
            placeholder="John's Auto Sales"
            value={formData?.name || ""}
            onChange={(e) =>
              setFormData({ ...formData, name: e.target.value })
            }
            className={cn(
              "h-11 rounded-lg border text-sm sm:text-base w-full",
              theme === "dark"
                ? "bg-background border-input text-foreground placeholder:text-muted-foreground"
                : "bg-white border-[#E2E2E2] text-[#424242] placeholder:text-[#B1B1B1]"
            )}
          />
        </div>

        {/* Phone and Email Row - Stack on mobile */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 w-full">
          <div className="space-y-2 min-w-0">
            <Label
              className={cn(
                "text-sm sm:text-base font-semibold",
                theme === "dark" ? "text-foreground" : "text-[#424242]"
              )}
            >
              Dealership contact phone number
            </Label>
            <Input
              type="tel"
              placeholder="(XXX) XXX-XXXX"
              value={formData?.phone || ""}
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
              className={cn(
                "h-11 rounded-lg border text-sm sm:text-base w-full",
                theme === "dark"
                  ? "bg-background border-input text-foreground placeholder:text-muted-foreground"
                  : "bg-white border-[#E2E2E2] text-[#424242] placeholder:text-[#B1B1B1]"
              )}
            />
          </div>

          <div className="space-y-2 min-w-0">
            <Label
              className={cn(
                "text-sm sm:text-base font-semibold",
                theme === "dark" ? "text-foreground" : "text-[#424242]"
              )}
            >
              Dealership contact email
            </Label>
            <Input
              type="email"
              placeholder="name@company.com"
              value={formData?.email || ""}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className={cn(
                "h-11 rounded-lg border text-sm sm:text-base w-full",
                theme === "dark"
                  ? "bg-background border-input text-foreground placeholder:text-muted-foreground"
                  : "bg-white border-[#E2E2E2] text-[#424242] placeholder:text-[#B1B1B1]"
              )}
            />
          </div>
        </div>

        {/* Street, State, Zipcode Row - Stack on mobile */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 w-full">
          <div className="space-y-2 min-w-0">
            <Label
              className={cn(
                "text-sm sm:text-base font-semibold",
                theme === "dark" ? "text-foreground" : "text-[#424242]"
              )}
            >
              Street
            </Label>
            <Input
              placeholder="123 Main St."
              value={formData?.street || ""}
              onChange={(e) =>
                setFormData({ ...formData, street: e.target.value })
              }
              className={cn(
                "h-11 rounded-lg border text-sm sm:text-base w-full",
                theme === "dark"
                  ? "bg-background border-input text-foreground placeholder:text-muted-foreground"
                  : "bg-white border-[#E2E2E2] text-[#424242] placeholder:text-[#B1B1B1]"
              )}
            />
          </div>

          <div className="space-y-2 min-w-0">
            <Label
              className={cn(
                "text-sm sm:text-base font-semibold",
                theme === "dark" ? "text-foreground" : "text-[#424242]"
              )}
            >
              State
            </Label>
            <Select
              value={formData?.state || ""}
              onValueChange={(value) =>
                setFormData({ ...formData, state: value })
              }
            >
              <SelectTrigger
                className={cn(
                  "h-11 rounded-lg border text-sm sm:text-base w-full",
                  theme === "dark"
                    ? "bg-background border-input text-muted-foreground"
                    : "bg-white border-[#E2E2E2] text-[#B1B1B1]"
                )}
              >
                <SelectValue placeholder="select state" />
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

          <div className="space-y-2 min-w-0">
            <Label
              className={cn(
                "text-sm sm:text-base font-semibold",
                theme === "dark" ? "text-foreground" : "text-[#424242]"
              )}
            >
              Zipcode
            </Label>
            <Input
              type="number"
              placeholder="12345"
              value={formData?.zipcode || ""}
              onChange={(e) =>
                setFormData({ ...formData, zipcode: e.target.value })
              }
              className={cn(
                "h-11 rounded-lg border text-sm sm:text-base w-full",
                theme === "dark"
                  ? "bg-background border-input text-foreground placeholder:text-muted-foreground"
                  : "bg-white border-[#E2E2E2] text-[#424242] placeholder:text-[#B1B1B1]"
              )}
            />
          </div>
        </div>

        {/* Dealer License and Total Fees Row - Stack on mobile */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 w-full">
          <div className="space-y-2 min-w-0">
            <Label
              className={cn(
                "text-sm sm:text-base font-semibold",
                theme === "dark" ? "text-foreground" : "text-[#424242]"
              )}
            >
              Dealer License
            </Label>
            <Input
              placeholder="Input text"
              value={formData?.license || ""}
              onChange={(e) =>
                setFormData({ ...formData, license: e.target.value })
              }
              className={cn(
                "h-11 rounded-lg border text-sm sm:text-base w-full",
                theme === "dark"
                  ? "bg-background border-input text-foreground placeholder:text-muted-foreground"
                  : "bg-white border-[#E2E2E2] text-[#424242] placeholder:text-[#B1B1B1]"
              )}
            />
          </div>

          <div className="space-y-2 min-w-0">
            <Label
              className={cn(
                "text-sm sm:text-base font-semibold",
                theme === "dark" ? "text-foreground" : "text-[#424242]"
              )}
            >
              Total Dealer fees
            </Label>
            <Input
              type="number"
              placeholder="0"
              className={cn(
                "h-11 rounded-lg border text-sm sm:text-base w-full",
                theme === "dark"
                  ? "bg-background border-input text-foreground placeholder:text-muted-foreground"
                  : "bg-white border-[#E2E2E2] text-[#424242] placeholder:text-[#B1B1B1]"
              )}
            />
          </div>
        </div>

        {/* Helper Text */}
        <p
          className={cn(
            "text-xs sm:text-sm",
            theme === "dark"
              ? "text-muted-foreground"
              : "text-[#696D8C]"
          )}
        >
          This should include any documentation fees, electronic filing fees and/or any fees you
          charge the customer that are not taxes or registration.
        </p>

        {/* Dealer License Upload */}
        <div className="space-y-2 w-full">
          <Label
            className={cn(
              "text-sm sm:text-base font-semibold",
              theme === "dark" ? "text-foreground" : "text-[#424242]"
            )}
          >
            Dealer License
          </Label>
          <div
            className={cn(
              "border-2 border-dashed rounded-lg p-6 sm:p-8 flex flex-col items-center justify-center gap-3 cursor-pointer transition w-full",
              theme === "dark"
                ? "border-input bg-background hover:border-[#008CFF]"
                : "border-[#D4D4D8] bg-[#F9FAFB] hover:border-[#008CFF]"
            )}
          >
            <CloudUpload
              className={cn(
                "w-5 h-5 sm:w-6 sm:h-6",
                theme === "dark"
                  ? "text-muted-foreground"
                  : "text-[#B1B1B1]"
              )}
            />
            <span
              className={cn(
                "text-xs sm:text-sm font-medium text-center",
                theme === "dark"
                  ? "text-muted-foreground"
                  : "text-[#696D8C]"
              )}
            >
              Click to upload or drag and drop
            </span>
            <span
              className={cn(
                "text-xs text-center",
                theme === "dark"
                  ? "text-muted-foreground"
                  : "text-[#B1B1B1]"
              )}
            >
              SVG, PNG, JPG or GIF (MAX. 800x400px)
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

        {/* Car Type Selection */}
        <div className="space-y-3 w-full">
          <Label
            className={cn(
              "text-sm sm:text-base font-semibold",
              theme === "dark" ? "text-foreground" : "text-[#424242]"
            )}
          >
            Select Car Type
          </Label>
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-8">
            <div className="flex items-center gap-3">
              <input
                type="radio"
                id="used"
                name="type"
                value="used"
                checked={formData.type === "used"}
                onChange={(e) =>
                  setFormData({ ...formData, type: e.target.value })
                }
                className="w-4 h-4 sm:w-5 sm:h-5 cursor-pointer flex-shrink-0"
              />
              <label
                htmlFor="used"
                className={cn(
                  "text-sm sm:text-base cursor-pointer",
                  theme === "dark" ? "text-foreground" : "text-[#424242]"
                )}
              >
                Used Car Dealer
              </label>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="radio"
                id="new"
                name="type"
                value="new"
                checked={formData.type === "new"}
                onChange={(e) =>
                  setFormData({ ...formData, type: e.target.value })
                }
                className="w-4 h-4 sm:w-5 sm:h-5 cursor-pointer flex-shrink-0"
              />
              <label
                htmlFor="new"
                className={cn(
                  "text-sm sm:text-base cursor-pointer",
                  theme === "dark" ? "text-foreground" : "text-[#424242]"
                )}
              >
                New Car Franchise Dealer
              </label>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-center pt-4 sm:pt-6 pb-8 w-full">
          <Button
            type="button"
            onClick={submit}
            className="bg-[#008CFF] hover:bg-[#0077d9] text-white px-8 sm:px-12 py-3 rounded-full text-sm sm:text-base font-medium w-full sm:w-auto max-w-full"
          >
            Next
          </Button>
        </div>

        {/* Sign In Link */}
        <div className="text-center text-xs sm:text-sm pb-8 w-full">
          <span
            className={cn(
              theme === "dark" ? "text-muted-foreground" : "text-[#696D8C]"
            )}
          >
            Already have an account?{" "}
          </span>
          <a
            href="#"
            className="text-[#008CFF] hover:underline font-semibold"
          >
            Sign In
          </a>
        </div>
      </form>
    </div>
  );
};

export default RegisterDealer;
