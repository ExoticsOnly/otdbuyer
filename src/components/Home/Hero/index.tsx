import Image from "next/image";
import React from "react";
import Link from "next/link";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Search, Sparkles } from "lucide-react";

const Hero = () => {
  return (
    <>
      <Header />
      <section className="relative z-10 overflow-hidden pb-20 pt-30 lg:pb-25 lg:pt-35 xl:pb-30 xl:pt-40">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl">
            {/* Heading */}
            <h1 className="mb-8 text-center font-satoshi text-4xl font-bold leading-tight tracking-tight text-black dark:text-white md:text-5xl lg:text-6xl xl:text-[58px] xl:leading-[1.12]">
              Buy smarter. Drive happier.
              <br />
              <span className="text-primary">Know your total cost upfront.</span>
            </h1>

            {/* Search Card */}
            <Card className="mb-4 p-6 shadow-lg">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Select>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Condition" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="used">Used</SelectItem>
                    <SelectItem value="certified">Certified Pre-Owned</SelectItem>
                  </SelectContent>
                </Select>

                <Select>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Any Makes" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="toyota">Toyota</SelectItem>
                    <SelectItem value="honda">Honda</SelectItem>
                    <SelectItem value="ford">Ford</SelectItem>
                    <SelectItem value="chevrolet">Chevrolet</SelectItem>
                  </SelectContent>
                </Select>

                <Select>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Any Models" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Models</SelectItem>
                    <SelectItem value="sedan">Sedan</SelectItem>
                    <SelectItem value="suv">SUV</SelectItem>
                    <SelectItem value="truck">Truck</SelectItem>
                  </SelectContent>
                </Select>

                <Select>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Price" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0-10000">Under $10,000</SelectItem>
                    <SelectItem value="10000-20000">$10,000 - $20,000</SelectItem>
                    <SelectItem value="20000-30000">$20,000 - $30,000</SelectItem>
                    <SelectItem value="30000+">$30,000+</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button className="mt-4 w-full" size="lg">
                <Search className="mr-2 h-4 w-4" />
                Search Vehicles
              </Button>
            </Card>

            {/* AI Recommendations */}
            <Card className="p-4 shadow-md">
              <div className="flex flex-col gap-3 md:flex-row md:items-center">
                <div className="relative flex-1">
                  <Sparkles className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Not sure what you're looking for? Get AI recommendations..."
                    className="pl-10"
                  />
                </div>
                <Button variant="secondary" className="md:w-auto">
                  Get Recommendations
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </section>
    </>
  );
};

export default Hero;
