"use client";

import { useRouter } from "next/navigation";

//@ts-nocheck

const classes =
  "flex items-center justify-center px-4 h-10 leading-tight text-gray-500 bg-white border border-gray-300 hover:bg-gray-100 hover:text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white";

const selectedClasses =
  "flex items-center justify-center px-4 h-10 text-blue-600 border border-gray-300 bg-blue-50 hover:bg-blue-100 hover:text-blue-700 dark:border-gray-700 dark:bg-gray-700 dark:text-white";

export const Pagination = ({ searchParams, totalPages }) => {
  const router = useRouter();

  const onNext = () =>
    router.push(
      `?page=${searchParams.hasOwnProperty("page") ? parseInt(searchParams.page) + 1 : 2}`
    );

  const onPrev = () =>
    parseInt(searchParams.page) > 1 &&
    router.push(`?page=${parseInt(searchParams.page) - 1}`);

  return (
    <nav aria-label="Page navigation example">
      <ul className="inline-flex -space-x-px text-base h-10">
        {parseInt(searchParams.page) != 1 && (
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
              className={
                parseInt(searchParams.page) === idx + 1
                  ? selectedClasses
                  : classes
              }
              onClick={() => router.push(`?page=${idx + 1}`)}
            >
              {idx + 1}
            </a>
          </li>
        ))}

        {parseInt(searchParams.page) !== totalPages && (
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
