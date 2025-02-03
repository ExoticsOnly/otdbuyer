"use client";

import { useRouter } from "next/navigation";

//@ts-nocheck
const classes =
  "flex items-center justify-center px-4 h-10 leading-tight text-gray-500 bg-white border border-gray-300 hover:bg-gray-100 hover:text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white";

const selectedClasses =
  "flex items-center justify-center px-4 h-10 text-blue-600 border border-gray-300 bg-blue-50 hover:bg-blue-100 hover:text-blue-700 dark:border-gray-700 dark:bg-gray-700 dark:text-white";

export const Pagination = ({ searchParams, totalPages }) => {
  const router = useRouter();
  console.log( searchParams , 'searchparam')
  console.log('RENDER')
  let page = searchParams?.page ? parseInt(searchParams.page) : 1;
  let queryString = "";

  if (searchParams?.searchKeys) {
    queryString += `&searchKeys=${encodeURIComponent(searchParams.searchKeys)}`;
  }

  const onNext = () =>
    router.replace(`?page=${page + 1}${queryString}`);

  const onPrev = () =>
    page > 1 &&
    router.replace(`?page=${page - 1}${queryString}`);

  return (
    <nav aria-label="Page navigation example">
      <ul className="inline-flex -space-x-px text-base h-10">
        {page != 1 && (
          <li>
            <a href="#" className={classes} onClick={() => onPrev()}>
              Previous
            </a>
          </li>
        )}

        {[...Array(totalPages)].map((_, idx) => (
          <li key={idx}>
            <a
              href="#"
              className={page === idx + 1 ? selectedClasses : classes}
              onClick={() => router.replace(`?page=${idx + 1}${queryString}`)}
            >
              {idx + 1}
            </a>
          </li>
        ))}

        {page !== totalPages && page !== totalPages - 1 && (
          <li>
            <a href="#" className={classes} onClick={() => onNext()}>
              Next
            </a>
          </li>
        )}
      </ul>
    </nav>
  );
};
