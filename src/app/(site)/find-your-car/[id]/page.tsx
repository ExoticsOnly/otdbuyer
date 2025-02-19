import { getIndividualListing } from "./actions";
import Accordion from "@/components/FindCar/Accordion";
import Calculator from "@/components/FindCar/Calculator";
import DealerContact from "@/components/FindCar/DealerContact";

export default async function IndividualListing({
  params,
}: {
  params: { id: string };
}) {
  // Mock or fetched data
  const otdPrice = 0; // Replace with actual logic
  const mileage = 0;
  const listingPrice = 0;
  const fees = 0;
  const dealerName = "Dealer Name";
  const address = "123 Main St, City, State";

  const data = await getIndividualListing({ id: params?.id });

  console.log(data);

  const featuresMap = {};

  const overviewMap = {
    Features: "",
    "Body Style": "style",
    "Drive Type": "",
    "Exterior Color": "",
    "Interior Color": "",
    Engine: "engine",
    "Horse Power": "",
  };

  const safetyMap = {};

  return (
    <>
      <div className="p-10">
        <div className="flex justify-between p-5">
          <h1>
            <b>
              {data?.year} {data?.make.toUpperCase()} {data?.model}
            </b>
          </h1>
          <div className="flex flex-col">
            <label>OTD Price</label>
            <h3>${data?.otdPrice}</h3>
          </div>
        </div>

        <br />

        <div className="grid grid-cols-2">
          <div className="pr-5">
            <img className="m-auto" src={data?.thumbnailS3} />
            <br />
            <div className="flex justify-evenly">
              <div className="flex flex-col">
                <label>Mileage</label>
                {data?.mileage}
              </div>
              <div className="flex flex-col">
                <label>Transmission</label>
                {}
              </div>
              <div className="flex flex-col">
                <label>Fuel</label>
                {}
              </div>
              {/* <div className="flex flex-col">
                    <label>Miles</label>
                    {mileage}
                </div> */}
            </div>

            <br />

            <div>
              <Accordion title="Overview">
                {Object.entries(overviewMap).map(([key, val]) => (
                  <div key={key} className="flex justify-between">
                    <div>{key}</div>
                    <div>{val}</div>
                  </div>
                ))}
              </Accordion>
              {/* <Accordion {...{ title: "Features" }} />
            <Accordion {...{ title: "Safety" }} /> */}
            </div>
          </div>

          <div className="pl-5">
            <h3>
              <b>OutTheDoor Price Breakdown</b>
            </h3>
            <br />
            <div className="flex flex-col w-full">
              <div className="flex justify-between">
                <h4>
                  <b>Listing Price</b>
                </h4>
                <h4>
                  <b>{`$${data?.listingPrice}`}</b>
                </h4>
              </div>
              <br />

              <div className="flex justify-between">
                <p>Taxes</p>
                <p>{`$`}</p>
              </div>
              <br />
              <div className="flex justify-between">
                <p>Registration and Title Fees</p>
                <p>{`$`}</p>
              </div>
              <br />
              <div className="flex justify-between">
                <p>Dealer Fees</p>
                <p>{`$${data?.fees}`}</p>
              </div>
              <br />
              <div className="flex justify-between">
                <h4>
                  <b>OutTheDoor Price</b>
                </h4>
                <h4>
                  <b>{`$${data?.otdPrice}`}</b>
                </h4>
              </div>

              <br />

              <div className="flex justify-between">
                <div className="flex flex-col">
                  <h2>
                    <b>{dealerName}</b>
                  </h2>
                  <p>{address}</p>
                </div>
                <div>
                  <DealerContact />
                </div>
              </div>

              <br />

              <div>
                <h2>Simplify your car buying journey.</h2>
                <p>With Fast Pass, you can</p>
                <ul>
                  <li>Save time with pre-filled paperwork.</li>
                  <li>Skip the sales pitch and hassle.</li>
                  <li>Enjoy a stress-free, transparent process.</li>
                </ul>
                <p>No obligations. Just convenience</p>
                <br />
                <button>Get Started</button>
              </div>
            </div>
          </div>
        </div>
        <br />
        <Calculator
          {...{ listingPrice: data?.listingPrice, otdPrice: data?.otdPrice }}
        />
      </div>
    </>
  );
}
