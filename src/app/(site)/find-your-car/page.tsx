// @ts-nocheck
import { redirect } from "next/navigation";

import Card from "@/components/FindCar/Card";
import { Pagination } from "./Pagination";
import { getListings } from "./actions";
import FindYourCarLayout from "./layout";

export default async function FindYouCar({ searchParams }) {
  const { data, totalPages } = await getListings({ ...searchParams });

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
