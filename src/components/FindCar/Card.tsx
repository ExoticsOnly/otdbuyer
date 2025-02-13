export interface ICard {
  id: number,
  listingPrice: number,
  mileage: number,
  model: string,
  otdPrice: number,
  thumbnailS3: string,
  year: number
}

const Card = ({
  id,
  listingPrice,
  mileage,
  model,
  otdPrice,
  thumbnailS3,
  year,
}: ICard) => (
  <div className="block max-w-sm m-3 p-6 bg-white border border-gray-200 rounded-lg shadow-sm hover:bg-gray-100 dark:bg-gray-800 dark:border-gray-700 dark:hover:bg-gray-700 w-1/3">
    <div>
      <img src={thumbnailS3} />
    </div>
    <h5 className="mb-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
      {model} {year}
    </h5>
    <p className="font-normal text-gray-700 dark:text-gray-400">{mileage} miles</p>
    <h5 className="mb-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
      ${otdPrice}
    </h5>
    <p className="font-normal text-gray-700 dark:text-gray-400">
      {listingPrice} listing price
    </p>
    <br />
    <a href={`/find-your-car/${id}`}>View Details</a>
  </div>
);

export default Card;
