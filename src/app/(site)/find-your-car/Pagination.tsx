"use client";

import { useRouter } from "next/navigation";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

interface PaginationProps {
  searchParams: any;
  totalPages: number;
}

export const PaginationComponent = ({ searchParams, totalPages }: PaginationProps) => {
  const router = useRouter();
  const page = searchParams?.page ? parseInt(searchParams.page) : 1;

  const buildQueryString = () => {
    let queryString = "";
    if (searchParams?.searchKeys) {
      queryString += `&searchKeys=${encodeURIComponent(searchParams.searchKeys)}`;
    }
    return queryString;
  };

  const navigateToPage = (pageNum: number) => {
    const queryString = buildQueryString();
    router.replace(`?page=${pageNum}${queryString}`, { scroll: false });
  };

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    if (page <= 3) {
      pages.push(1, 2, 3, 4, "ellipsis", totalPages);
    } else if (page >= totalPages - 2) {
      pages.push(1, "ellipsis", totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
    } else {
      pages.push(1, "ellipsis", page - 1, page, page + 1, "ellipsis", totalPages);
    }

    return pages;
  };

  return (
    <Pagination>
      <PaginationContent className="gap-2">
        <PaginationItem>
          <PaginationPrevious
            onClick={() => page > 1 && navigateToPage(page - 1)}
            className={`
              h-[30px] px-3 rounded-[3px] text-sm font-medium transition-colors
              ${page === 1
                ? "pointer-events-none opacity-50 bg-white dark:bg-slate-900 text-[#606882] dark:text-slate-500"
                : "cursor-pointer bg-white dark:bg-slate-900 text-[#606882] dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800"
              }
            `}
          />
        </PaginationItem>

        {getPageNumbers().map((pageNum, idx) =>
          pageNum === "ellipsis" ? (
            <PaginationItem key={`ellipsis-${idx}`}>
              <PaginationEllipsis className="bg-white dark:bg-slate-900 text-[#606882] dark:text-slate-400 rounded-[3px] h-[30px] flex items-center px-2" />
            </PaginationItem>
          ) : (
            <PaginationItem key={pageNum}>
              <PaginationLink
                onClick={() => navigateToPage(pageNum as number)}
                isActive={page === pageNum}
                className={`
                  h-[30px] px-3 rounded-[3px] text-sm font-medium cursor-pointer transition-colors
                  ${page === pageNum
                    ? "bg-[#008CFF] dark:bg-blue-600 text-white border border-[#008CFF] dark:border-blue-600"
                    : "bg-white dark:bg-slate-900 text-[#606882] dark:text-slate-400 border border-transparent hover:bg-gray-50 dark:hover:bg-slate-800"
                  }
                `}
              >
                {pageNum}
              </PaginationLink>
            </PaginationItem>
          )
        )}

        <PaginationItem>
          <PaginationNext
            onClick={() => page < totalPages && navigateToPage(page + 1)}
            className={`
              h-[30px] px-3 rounded-[3px] text-sm font-medium transition-colors
              ${page === totalPages
                ? "pointer-events-none opacity-50 bg-white dark:bg-slate-900 text-[#606882] dark:text-slate-500"
                : "cursor-pointer bg-white dark:bg-slate-900 text-[#606882] dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800"
              }
            `}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
};
