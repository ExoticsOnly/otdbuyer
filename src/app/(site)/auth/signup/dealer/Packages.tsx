import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { CarIcon } from "./components/Car";
import { IPackages } from "./types";
import { cn } from "@/lib/utils";

export const mockPackages = [
  {
    listings: 10,
    monthly: 99.0,
    yearly: 999.0,
    features: [
      "Nationwide listings",
      "Fast Pass high quality leads",
      "Dealer Dashboard with listing analytics",
      "Custom dealer page with only your listings",
    ],
  },
  {
    listings: 50,
    monthly: 399.0,
    yearly: 3999.0,
    features: [
      "Nationwide listings",
      "Fast Pass high quality leads",
      "Dealer Dashboard with listing analytics",
      "Custom dealer page with only your listings",
    ],
  },
  {
    listings: 100,
    monthly: 599.0,
    yearly: 5999.0,
    features: [
      "Nationwide listings",
      "Fast Pass high quality leads",
      "Dealer Dashboard with listing analytics",
      "Custom dealer page with only your listings",
    ],
  },
];

const Packages = ({ setPlan, setStep }: IPackages) => {
  return (
    <div className="flex justify-center items-center min-h-screen p-8">
      <Card className="w-full max-w-7xl p-8 min-h-[75vh]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 min-h-[70vh]">
          {mockPackages.map((p, idx) => (
            <Card
              key={idx}
              className={cn(
                "flex flex-col p-18 transition-all hover:shadow-lg min-h-full",
                idx % 2 === 1 && "border-blue-500 border-2"
              )}
            >
              <CardHeader className="p-0 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-16 h-16 bg-blue-50 rounded-2xl">
                    <CarIcon inverted={false} />
                  </div>
                  <p className="text-lg">
                    <span className="font-bold">{p.listings}</span> Car
                    Listings
                  </p>
                </div>
              </CardHeader>

              <hr className="my-4" />

              <CardContent className="p-0 flex-1 space-y-6">
                <div>
                  <p className="text-lg">
                    <span className="text-4xl font-bold">${p.monthly}</span>{" "}
                    /monthly
                  </p>
                  <p className="text-lg mt-2">
                    <span className="text-5xl font-bold">${p.yearly}</span>{" "}
                    /yearly
                  </p>
                </div>

                <div className="space-y-3">
                  {p.features.map((feature, idx2) => (
                    <div key={idx2} className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                </div>

                <Button
                  variant={idx === 0 || idx === 2 ? "default" : "outline"}
                  className="w-full mt-auto"
                  size="lg"
                  onClick={() => {
                    setPlan(p);
                    setStep(1);
                  }}
                >
                  Get Started
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default Packages;
