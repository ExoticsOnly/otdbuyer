"use client";
import { useEffect, useState } from "react";
import { Edit, Pause, Play, Trash2, Search, SortAsc, CheckCircle, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CircularCheckbox } from "@/components/ui/circular-checkbox";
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
import { getListings, getFullListing } from "@/app/actions/find-your-car";
import { manufacturerOptions, searchMap, sortByOptions } from "./utils";
import { IGetAndSetLeads } from "@/types/leads";
import { IListing } from "@/types/listings";
import { setListings } from "../../../../redux/listingsSlice";
import { useAppDispatch, useAppSelector } from "@/app/redux/hooks";
import CreateModal from "@/components/Listings/CreateModal";
import DeleteModal from "@/components/Listings/DeleteModal";
import EditModal from "@/components/Listings/EditModal";
import PauseModal from "@/components/Listings/PauseModal";
import PublishModal from "@/components/Listings/PublishModal";
import MarkSoldModal from "@/components/Listings/MarkAsSoldModal";

import { useRouter } from "next/navigation";

const columnMap = {
  // virtual image column (no header text)
  thumbnail: "",
  dateAdded: "Date Added",
  inquiries: "Inquiries",
  listingPrice: "Listing Price",
  make: "Make",
  model: "Model",
  otdPrice: "OTD Price",
  status: "Status",
  stock: "Stock No.",
  daysListed: "Days Listed",
  vin: "Vin No.",
  year: "Year",
};

const columnOrder: Array<keyof typeof columnMap> = [
  "thumbnail",
  "make",
  "vin",
  "year",
  "model",
  "listingPrice",
  "otdPrice",
  "dateAdded",
  "stock",
  "daysListed",
  "inquiries",
  "status",
];

// ✅ Status pill helper (same as dealer listings)
const renderStatusPill = (value?: string | null) => {
  if (!value) return "—";

  const status = value.toLowerCase();
  let classes =
    "inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full";

  switch (status) {
    case "sold":
      classes += " bg-[#EF4444] text-white";
      break;
    case "published":
      classes += " bg-[#E7EBFF] text-[#1F3BB3]";
      break;
    case "paused":
      classes += " bg-[#5C6CFF] text-white";
      break;
    case "draft":
      classes +=
        " bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-100";
      break;
    default:
      classes +=
        " bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-100";
  }

  return <span className={classes}>{value.toUpperCase()}</span>;
};

const Listings = () => {
  // Modal state
  const [activeRow, setActiveRow] = useState<IListing | undefined>(undefined);
  const [selectedRowsData, setSelectedRowsData] = useState<IListing[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [showMarkSoldModal, setShowMarkSoldModal] = useState(false);
  const [isLoadingEdit, setIsLoadingEdit] = useState(false);

  // Selection state
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());

  // Table state
  const data = useAppSelector((state: any) => state.listings);
  const dispatch = useAppDispatch();

  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [searchKeys, setSearchKeys] = useState<string[]>(Object.keys(searchMap));
  const [sortBy, setSortBy] = useState<Record<string, any>>({});
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const router = useRouter();

  // Derived selection state
  const hasSelection = selectedRows.size > 0;
  const isSingleSelection = selectedRows.size === 1;

  // ✅ Get all selected rows
  const getSelectedRows = () => {
    const selectedIds = Array.from(selectedRows);
    return data.filter((row: any) => selectedIds.includes(row.id));
  };

  // ✅ Check if any selected listing is already paused
  const hasAlreadyPausedListing = () => {
    const selectedListings = getSelectedRows();
    return selectedListings.some((listing: IListing) => 
      listing.status?.toLowerCase() === "paused"
    );
  };

  // ✅ Check if any selected listing is already sold
  const hasAlreadySoldListing = () => {
    const selectedListings = getSelectedRows();
    return selectedListings.some((listing: IListing) => 
      listing.status?.toLowerCase() === "sold"
    );
  };

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  // Trigger API call when debounced search, page, or sort changes
  useEffect(() => {
    getAndSetListings({
      page: currentPage,
      search: debouncedSearch,
      searchKeys,
      sortBy,
    });
  }, [currentPage, debouncedSearch, sortBy]);

  const getAndSetListings = async ({
    page,
    search,
    searchKeys,
    sortBy,
  }: IGetAndSetLeads) => {
    const searchParams: Record<string, string> = {};
    if (page !== undefined && page !== null) searchParams.page = String(page);
    if (search) searchParams.search = search;
    if (searchKeys && searchKeys.length)
      searchParams.searchKeys = JSON.stringify(searchKeys);
    if (sortBy && Object.keys(sortBy).length)
      searchParams.sortBy = JSON.stringify(sortBy);

    const { currentPage, data, totalCount, totalPages } = await getListings({
      searchParams,
    });

    currentPage && setCurrentPage(currentPage);
    if (data) {
      const normalizedData = data.map((row: any) => ({
        ...row,
        dateAdded:
          row.dateAdded instanceof Date
            ? row.dateAdded.toISOString()
            : row.dateAdded,
        subscriptionEndsAt:
          row.subscriptionEndsAt instanceof Date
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
      listingPrice:
        row.listingPrice !== undefined && row.listingPrice !== null
          ? formatCurrency(
            typeof row.listingPrice === "number"
              ? row.listingPrice
              : Number(row.listingPrice)
          )
          : row.listingPrice,
      otdPrice:
        row.otdPrice !== undefined && row.otdPrice !== null
          ? formatCurrency(
            typeof row.otdPrice === "number"
              ? row.otdPrice
              : Number(row.otdPrice)
          )
          : row.otdPrice,
    };
  };

  // Selection handlers
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allIds: any = new Set(data.map((row: any) => row.id));
      setSelectedRows(allIds);
    } else {
      setSelectedRows(new Set());
    }
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    const newSelected = new Set(selectedRows);
    if (checked) {
      newSelected.add(id);
    } else {
      newSelected.delete(id);
    }
    setSelectedRows(newSelected);
  };

  const isAllSelected = data.length > 0 && selectedRows.size === data.length;

  // Get first selected row for actions
  const getFirstSelectedRow = () => {
    const firstId = Array.from(selectedRows)[0];
    return data.find((row: any) => row.id === firstId);
  };

  const handleEdit = async () => {
    const row = getFirstSelectedRow();
    if (!row) {
      console.log("No row selected");
      return;
    }

    console.log("Fetching full listing for ID:", row.id);
    setIsLoadingEdit(true);

    try {
      const fullListingData = await getFullListing(row.id);
      console.log("Full listing data received:", fullListingData);

      if (fullListingData) {
        setActiveRow(fullListingData);
        setShowEditModal(true);
      } else {
        console.error("No data returned from getFullListing");
        setActiveRow(row);
        setShowEditModal(true);
      }
    } catch (error) {
      console.error("Error fetching full listing:", error);
      setActiveRow(row);
      setShowEditModal(true);
    } finally {
      setIsLoadingEdit(false);
    }
  };

  const handlePause = () => {
    const rows = getSelectedRows();
    setSelectedRowsData(rows);
    setShowPauseModal(true);
  };

  const handleMarkAsSold = () => {
    const rows = getSelectedRows();
    setSelectedRowsData(rows);
    setShowMarkSoldModal(true);
  };

  const handleDelete = () => {
    const rows = getSelectedRows();
    setSelectedRowsData(rows);
    setShowDeleteModal(true);
  };

  return (
    <div className="space-y-4">
      {/* Header with Search and Actions */}
      <Card className="dark:bg-[#282828] dark:border-[#424242]">
        <CardContent className="flex items-center justify-between gap-4 pt-6">
          {/* Search input */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground dark:text-[#BBBEC9]" />
            <Input
              placeholder="Search listings..."
              className="pl-10 dark:bg-[#282828] dark:border-[#737373] dark:text-white dark:placeholder:text-[#B1B1B1]"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Actions + Sort/Add always visible */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!isSingleSelection || isLoadingEdit}
              onClick={handleEdit}
              className="dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Edit className="mr-2 h-4 w-4" />
              {isLoadingEdit ? "Loading..." : "Edit"}
            </Button>

            {/* ✅ Pause button - disabled if already paused or sold */}
            <Button
              variant="outline"
              size="sm"
              disabled={!hasSelection || hasAlreadyPausedListing() || hasAlreadySoldListing()}
              onClick={handlePause}
              className="dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Pause className="mr-2 h-4 w-4" />
              Pause
            </Button>

            {/* ✅ Mark Sold button - disabled if already sold */}
            <Button
              variant="outline"
              size="sm"
              disabled={!hasSelection || hasAlreadySoldListing()}
              onClick={handleMarkAsSold}
              className="dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <CheckCircle className="mr-2 h-4 w-4" />
              Mark Sold
            </Button>

            <Button
              variant="outline"
              size="sm"
              disabled={!hasSelection}
              onClick={handleDelete}
              className="dark:bg-[#424242] dark:border-[#424242] dark:hover:bg-[#4a4a4a] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Trash2 className="mr-2 h-4 w-4" color="red" />
              Delete
            </Button>

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a]"
                >
                  <SortAsc className="mr-2 h-4 w-4" />
                  Sort By
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64 dark:bg-[#282828] dark:border-[#424242]">
                <div className="space-y-4">
                  <h4 className="font-medium text-sm dark:text-white">
                    Sort by:
                  </h4>
                  <div className="space-y-2">
                    {sortByOptions.map(({ type, value }) => {
                      const isSelected = sortBy[Object.keys(type)[0]] === Object.values(type)[0];

                      return (
                        <div
                          key={value}
                          className="flex items-center justify-between cursor-pointer hover:bg-[#3a3a3a] dark:hover:bg-[#3a3a3a] p-2 rounded"
                          onClick={() => {
                            setSortBy(type);
                          }}
                        >
                          <label
                            htmlFor={value}
                            className="text-sm font-normal cursor-pointer dark:text-[#B1B1B1]"
                          >
                            {value}
                          </label>
                          {isSelected && (
                            <Check className="h-4 w-4 text-blue-500" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            <Button
              onClick={() => {
                router.push("/sell-your-car");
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
                  <TableHead className="w-12 dark:text-[#737373]">
                    <CircularCheckbox
                      checked={isAllSelected}
                      onCheckedChange={handleSelectAll}
                    />
                  </TableHead>
                  {columnOrder.map((key) => (
                    <TableHead key={key} className="dark:text-[#737373]">
                      {columnMap[key]}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>

              <TableBody>
                {data.map((row: any, index: number) => {
                  const formattedRow = formatRowData(row);
                  const isSelected = selectedRows.has(row.id);

                  return (
                    <TableRow
                      key={row.id || index}
                      className="dark:border-[#424242] dark:hover:bg-[#2e2e2e] cursor-pointer"
                      onClick={() => router.push(`/find-your-car/${row.id}`)}
                    >
                      <TableCell>
                        <div
                          onClick={(e: any) => {
                            e.stopPropagation();
                          }}
                        >
                          <CircularCheckbox
                            checked={isSelected}
                            onCheckedChange={(checked) =>
                              handleSelectRow(row.id, checked)
                            }
                          />
                        </div>
                      </TableCell>

                      {columnOrder.map((key: any) => (
                        <TableCell key={key} className="dark:text-white">
                          {key === "thumbnail" ? (
                            row.thumbnail && (
                              <img
                                src={row.thumbnail}
                                alt={row.make || "Car"}
                                className="h-20 w-20 rounded object-cover"
                              />
                            )
                          ) : key === "status" ? (
                            renderStatusPill(row.status)
                          ) : (
                            formattedRow[key] ?? "—"
                          )}
                        </TableCell>
                      ))}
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
                      setCurrentPage(currentPage - 1);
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
                      setCurrentPage(currentPage + 1);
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
              search={debouncedSearch}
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
              search={debouncedSearch}
              searchKeys={searchKeys}
              sortBy={sortBy}
            />
          )}
        </>
      )}

      {/* Multi-selection modals */}
      {showPauseModal && selectedRowsData.length > 0 && (
        <PauseModal
          rows={selectedRowsData}
          setShowPauseModal={setShowPauseModal}
          getAndSetListings={getAndSetListings}
          currentPage={currentPage}
          search={debouncedSearch}
          searchKeys={searchKeys}
          sortBy={sortBy}
          setSelectedRows={setSelectedRows}
        />
      )}

      {showMarkSoldModal && selectedRowsData.length > 0 && (
        <MarkSoldModal
          rows={selectedRowsData}
          setShowMarkSoldModal={setShowMarkSoldModal}
          getAndSetListings={getAndSetListings}
          currentPage={currentPage}
          search={debouncedSearch}
          searchKeys={searchKeys}
          sortBy={sortBy}
          setSelectedRows={setSelectedRows}
        />
      )}

      {showDeleteModal && selectedRowsData.length > 0 && (
        <DeleteModal
          rows={selectedRowsData}
          setShowDeleteModal={setShowDeleteModal}
          getAndSetListings={getAndSetListings}
          currentPage={currentPage}
          search={debouncedSearch}
          searchKeys={searchKeys}
          sortBy={sortBy}
          setSelectedRows={setSelectedRows}
        />
      )}
    </div>
  );
};

export default Listings;
