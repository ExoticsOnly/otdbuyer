"use client";
import { useEffect, useState } from "react";
import { MoreHorizontal, Edit, Pause, Play, Trash2, Search, SortAsc } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";

import { formatCurrency, formatDate } from "@/utils/format";
import { getListings } from "@/app/actions/find-your-car";
import { manufacturerOptions, searchMap, sortByOptions } from "./utils";
import { IGetAndSetLeads } from "@/types/leads";
import { IListing } from "@/types/listings";
import { setListings } from "../../../../redux/listingsSlice";
import { useAppDispatch, useAppSelector } from "@/app/redux/hooks";
import CreateModal from "@/components/Listings/CreateModal";
import DeleteModal from "@/components/Listings/DeleteModal";
import EditModal from "@/components/Listings/EditModal";
import PauseModal from "@/components/Listings/PauseModal";

import { useRouter } from 'next/navigation';
import { dispatchNotification } from "@/app/(site)/api";
import PublishModal from "@/components/Listings/PublishModal";

const columnMap = {
  dateAdded: "Date Added",
  inquiries: "Inquiries",
  listingPrice: "Listing Price",
  make: "Make",
  model: "Model",
  otdPrice: "OTD Price",
  status: "Status",
  stock: "Stock No.",
  vin: "Vin No.",
  year: "Year",
};

const columnOrder: Array<keyof typeof columnMap> = [
  "make",
  "vin",
  "stock",
  "model",
  "year",
  "listingPrice",
  "otdPrice",
  "dateAdded",
  "status",
  "inquiries",
];

const Listings = () => {
  // Modal state
  const [activeRow, setActiveRow] = useState<IListing | undefined>(undefined);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);

  // Table state
  const data = useAppSelector((state: any) => state.listings);
  const dispatch = useAppDispatch();

  const [currentPage, setCurrentPage] = useState(1);
  const [paginateTo, setPaginateTo] = useState<number>(1);
  const [search, setSearch] = useState("");
  const [searchKeys, setSearchKeys] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<Record<string, any>>({});
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const router = useRouter();

  useEffect(() => {
    (async () => {
      getAndSetListings({ page: currentPage, sortBy });
    })();
  }, []);

  useEffect(() => {
    if (paginateTo || Object.keys(sortBy).length > 0) {
      getAndSetListings({ page: paginateTo, search, searchKeys, sortBy });
    }
  }, [paginateTo, sortBy]);

  const getAndSetListings = async ({
    page,
    search,
    searchKeys,
    sortBy,
  }: IGetAndSetLeads) => {
    const searchParams: Record<string, string> = {};
    if (page !== undefined && page !== null) searchParams.page = String(page);
    if (search) searchParams.search = search;
    if (searchKeys && searchKeys.length) searchParams.searchKeys = JSON.stringify(searchKeys);
    if (sortBy && Object.keys(sortBy).length) searchParams.sortBy = JSON.stringify(sortBy);

    const { currentPage, data, totalCount, totalPages } =
      await getListings({ searchParams });

    currentPage && setCurrentPage(currentPage);
    if (data) {
      const normalizedData = data.map((row: any) => ({
        ...row,
        dateAdded: row.dateAdded instanceof Date
          ? row.dateAdded.toISOString()
          : row.dateAdded,
        subscriptionEndsAt: row.subscriptionEndsAt instanceof Date
          ? row.subscriptionEndsAt.toISOString()
          : row.subscriptionEndsAt,
        thumbnailS3: row.thumbnailS3 ?? row.thumbnail ?? "",
        thumbnail: row.thumbnail ?? row.thumbnailS3 ?? "",
      }));

      dispatch(setListings(normalizedData));
    }
    totalCount && setTotalCount(totalCount);
    totalPages && setTotalPages(totalPages);
  };

  const formatRowData = (row: any) => {
    const matchedManufacturer = manufacturerOptions.find((opt) => {
      return opt.value === row.make;
    });

    return {
      ...row,
      make: matchedManufacturer ? matchedManufacturer.text : row.make,
      dateAdded: row.dateAdded ? formatDate(row.dateAdded) : row.dateAdded,
      listingPrice: row.listingPrice !== undefined && row.listingPrice !== null
        ? formatCurrency(typeof row.listingPrice === "number" ? row.listingPrice : Number(row.listingPrice))
        : row.listingPrice,
      otdPrice: row.otdPrice !== undefined && row.otdPrice !== null
        ? formatCurrency(typeof row.otdPrice === "number" ? row.otdPrice : Number(row.otdPrice))
        : row.otdPrice,
    };
  };

  const updateSearchKeys = ({
    data,
    key,
    search,
  }: {
    data: boolean;
    key: string;
    search: string;
  }) => {
    setSearchKeys((prev: any[]) => {
      if (data) {
        return [...prev, { [key]: search }];
      }
      return prev.filter((obj: any) => !obj.hasOwnProperty(key));
    });
  };

  return (
    <div className="space-y-4">
      {/* Header with Search and Actions */}
      <Card className="dark:bg-[#282828] dark:border-[#424242]">
        <CardContent className="flex items-center justify-between gap-4 pt-6">
          {/* Search with filters */}
          <Popover>
            <PopoverTrigger asChild>
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground dark:text-[#BBBEC9]" />
                <Input
                  placeholder="Search listings..."
                  className="pl-10 dark:bg-[#282828] dark:border-[#737373] dark:text-white dark:placeholder:text-[#B1B1B1]"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      getAndSetListings({
                        page: currentPage,
                        search,
                        searchKeys,
                      });
                    }
                  }}
                />
              </div>
            </PopoverTrigger>
            <PopoverContent className="w-64 dark:bg-[#282828] dark:border-[#424242]">
              <div className="space-y-4">
                <h4 className="font-medium text-sm dark:text-white">Search in:</h4>
                <div className="space-y-2">
                  {Object.entries(searchMap).map(([key, val]) => (
                    <div key={key} className="flex items-center space-x-2">
                      <Checkbox
                        id={key}
                        checked={searchKeys.some((obj: any) =>
                          obj.hasOwnProperty(key)
                        )}
                        onCheckedChange={(checked: any) => {
                          updateSearchKeys({
                            data: checked as boolean,
                            key,
                            search,
                          });
                        }}
                      />
                      <label
                        htmlFor={key}
                        className="text-sm font-normal cursor-pointer dark:text-[#B1B1B1]"
                      >
                        {val}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </PopoverContent>
          </Popover>

          {/* Sort and Add buttons */}
          <div className="flex items-center gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a]">
                  <SortAsc className="mr-2 h-4 w-4" />
                  Sort By
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64 dark:bg-[#282828] dark:border-[#424242]">
                <div className="space-y-4">
                  <h4 className="font-medium text-sm dark:text-white">Sort by:</h4>
                  <div className="space-y-2">
                    {sortByOptions.map(({ type, value }) => (
                      <div key={value} className="flex items-center space-x-2">
                        <Checkbox
                          id={value}
                          checked={
                            sortBy[Object.keys(type)[0]] ===
                            Object.values(type)[0]
                          }
                          onCheckedChange={(checked: any) => {
                            if (checked) {
                              setSortBy({
                                ...sortBy,
                                ...type,
                              });
                            } else {
                              const sortByCopy = { ...sortBy };
                              delete sortByCopy[Object.keys(type)[0]];
                              setSortBy(sortByCopy);
                            }
                          }}
                        />
                        <label
                          htmlFor={value}
                          className="text-sm font-normal cursor-pointer dark:text-[#B1B1B1]"
                        >
                          {value}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            <Button
              onClick={() => {
                router.push('/sell-your-car');
              }}
            >
              Add New Car
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      {data.length > 0 && (
        <Card className="dark:bg-[#282828] dark:border-[#424242]">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="dark:border-[#424242] dark:hover:bg-transparent">
                  {columnOrder.map((key) => (
                    <TableHead key={key} className="dark:text-[#737373]">{columnMap[key]}</TableHead>
                  ))}
                  <TableHead className="text-right dark:text-[#737373]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((row: any, index: number) => {
                  const formattedRow = formatRowData(row);

                  return (
                    <TableRow key={row.id || index} className="dark:border-[#424242] dark:hover:bg-[#2e2e2e]">
                      {columnOrder.map((key: any) => (
                        <TableCell key={key} className="dark:text-white">
                          {key === "make" ? (
                            <div className="flex items-center gap-3">
                              {row.thumbnail && (
                                <img
                                  src={row.thumbnail}
                                  alt={row.make || "Car"}
                                  className="h-20 w-20 rounded object-cover"
                                />
                              )}
                              <span>{formattedRow[key] || "—"}</span>
                            </div>
                          ) : (
                            formattedRow[key] ?? "—"
                          )}
                        </TableCell>
                      ))}

                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="dark:hover:bg-[#424242] dark:text-white">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="dark:bg-[#282828] dark:border-[#424242] dark:text-white">
                            <DropdownMenuItem
                              onClick={() => {
                                setActiveRow(row);
                                setShowEditModal(true);
                              }}
                              className="dark:hover:bg-[#424242]"
                            >
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => {
                                setActiveRow(row);
                                if (row.status === "paused") {
                                  setShowPublishModal(true);
                                } else {
                                  setShowPauseModal(true);
                                }
                              }}
                              className="dark:hover:bg-[#424242]"
                            >
                              {row.status === "paused" ? (
                                <>
                                  <Play className="mr-2 h-4 w-4" />
                                  Publish
                                </>
                              ) : (
                                <>
                                  <Pause className="mr-2 h-4 w-4" />
                                  Pause
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => {
                                setActiveRow(row);
                                setShowDeleteModal(true);
                              }}
                              className="text-destructive dark:hover:bg-[#424242]"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Remove
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            {/* Pagination */}
            <div className="flex items-center justify-between px-6 py-4 border-t dark:border-[#424242]">
              <div className="text-sm text-muted-foreground dark:text-[#B1B1B1]">
                Showing {data.length} of {totalCount} results
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (currentPage > 1) {
                      setPaginateTo(currentPage - 1);
                    }
                  }}
                  disabled={currentPage === 1}
                  className="dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a]"
                >
                  Previous
                </Button>
                <span className="text-sm dark:text-white">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (currentPage < totalPages) {
                      setPaginateTo(currentPage + 1);
                    }
                  }}
                  disabled={currentPage === totalPages}
                  className="dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a]"
                >
                  Next
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Modals */}
      {activeRow && (
        <>
          {showCreateModal && (
            <CreateModal
              row={activeRow}
              setActiveRow={setActiveRow}
              setShowCreateModal={setShowCreateModal}
            />
          )}
          {showEditModal && (
            <EditModal
              row={activeRow}
              setActiveRow={setActiveRow}
              setShowEditModal={setShowEditModal}
              getAndSetListings={getAndSetListings}
              currentPage={currentPage}
              search={search}
              searchKeys={searchKeys}
              sortBy={sortBy}
            />
          )}
          {showPauseModal && (
            <PauseModal
              row={activeRow}
              setActiveRow={setActiveRow}
              setShowPauseModal={setShowPauseModal}
              getAndSetListings={getAndSetListings}
              currentPage={currentPage}
              search={search}
              searchKeys={searchKeys}
              sortBy={sortBy}
            />
          )}
          {showPublishModal && (
            <PublishModal
              row={activeRow}
              setActiveRow={setActiveRow}
              setShowPublishModal={setShowPublishModal}
              getAndSetListings={getAndSetListings}
              currentPage={currentPage}
              search={search}
              searchKeys={searchKeys}
              sortBy={sortBy}
            />
          )}
          {showDeleteModal && (
            <DeleteModal
              row={activeRow}
              setActiveRow={setActiveRow}
              setShowDeleteModal={setShowDeleteModal}
              getAndSetListings={getAndSetListings}
              currentPage={currentPage}
              search={search}
              searchKeys={searchKeys}
              sortBy={sortBy}
            />
          )}
        </>
      )}
    </div>
  );
};

export default Listings;
