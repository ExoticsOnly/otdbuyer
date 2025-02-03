// @ts-nocheck
import { redirect } from "next/navigation";

import { getListings } from "./actions";
import { Pagination } from "./Pagination";
import Card from "@/components/FindCar/Card";
import FindYourCarLayout from "./layout";

export default async function FindYouCar({ searchParams }) {
  const { data = [], totalPages = 0 } = await getListings({ searchParams });

  return (
    <div className="flex flex-col justify-center">
      <div className="content-center flex flex-wrap justify-start max-w-screen-xl">
        {data.map((listing) => {
          return <Card {...listing} />;
        })}
      </div>
      <br />
      <div className="flex justify-center">
        <Pagination {...{ searchParams, totalPages }} />
      </div>
      <br />
    </div>
  );
}
