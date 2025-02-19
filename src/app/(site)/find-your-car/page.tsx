import { getListings } from "./actions";
import { Pagination } from "./Pagination";
import Card, { ICard } from "@/components/FindCar/Card";
import Sidebar from "@/components/FindCar/Sidebar";

export default async function FindYouCar({
  searchParams,
}: {
  searchParams: URLSearchParams;
}) {
  const {
    data = [],
    totalCount = 0,
    totalPages = 0,
  } = await getListings({ searchParams });

  return (
    <div className="flex">
      <Sidebar />

      <div className="flex flex-col justify-center">
        <h1 className="ml-3 mt-5">Showing Results ({totalCount} Found)</h1>
        <div className="content-center flex flex-wrap justify-start max-w-screen-xl">
          {data.map((listing: ICard) => {
            return <Card {...listing} />;
          })}
        </div>
        <br />
        <div className="flex justify-center">
          <Pagination {...{ searchParams, totalPages }} />
        </div>
        <br />
      </div>
    </div>
  );
}
