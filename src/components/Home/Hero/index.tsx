import Image from "next/image";
import React from "react";
import brandData from "./brandData";
import Link from "next/link";
import Header from "@/components/Header";

const Hero = () => {
  return (
    <>
      <Header />
      <section className="relative z-1 overflow-hidden pb-17.5 pt-30 lg:pb-20 lg:pt-30 xl:pb-25 xl:pt-[170px]">
        <div className="w-1/2 flex flex-col pl-20 pr-20">
          <h1 className="mb-5 font-satoshi text-heading-4 font-bold -tracking-[1.6px] text-black dark:text-white lg:text-heading-2 xl:text-[58px] xl:leading-[1.12]">
            Buy smarter. Drive happier. <br />
            Know your total cost upfront.
          </h1>

          <div className="bg-white flex justify-between">
            <div>
              <select>
                <option>Condition</option>
              </select>
              <select>
                <option>Any Makes</option>
              </select>
              <select>
                <option>Any Models</option>
              </select>
              <select>
                <option>Price</option>
              </select>
            </div>
            <button>Submit</button>
          </div>
          <br />
          <div className="bg-white flex justify-between">
            <input placeholder="Not sure what your looking for? Get Ai recommendations..."></input>
            <button>Submit</button>
          </div>
        </div>
      </section>
    </>
  );
};

export default Hero;
