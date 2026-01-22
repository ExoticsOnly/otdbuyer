"use client";

import { useEffect, useState } from "react";
import { Edit, Pause, Trash2, Search, SortAsc, CheckCircle, Check, Eye } from "lucide-react";


import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CircularCheckbox } from "@/components/ui/circular-checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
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
  "model",
  "year",
  "vin",
  "listingPrice",
  "otdPrice",
  "dateAdded",
  "stock",
  "daysListed",
  "inquiries",
  "status",
];

// ✅ Status pill helper
const renderStatusPill = (value?: string | null) => {
  if (!value) return "—";

  const status = value.toLowerCase();
  let classes = "inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full";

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
      classes += " bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-100";
      break;
    default:
      classes += " bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-100";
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
  const [searchKeys] = useState<string[]>(Object.keys(searchMap));
  const [sortBy, setSortBy] = useState<Record<string, any>>({});
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const router = useRouter();

  // Derived selection state
  const hasSelection = selectedRows.size > 0;
  const isSingleSelection = selectedRows.size === 1;

  const getSelectedRows = () => {
    const selectedIds = Array.from(selectedRows);
    return data.filter((row: any) => selectedIds.includes(row.id));
  };

  const hasAlreadyPausedListing = () => {
    const selectedListings = getSelectedRows();
    return selectedListings.some(
      (listing: IListing) => listing.status?.toLowerCase() === "paused"
    );
  };

  const hasAlreadySoldListing = () => {
    const selectedListings = getSelectedRows();
    return selectedListings.some(
      (listing: IListing) => listing.status?.toLowerCase() === "sold"
    );
  };

  const handleViewListing = () => {
    const row = getFirstSelectedRow();
    if (!row) return;
    router.push(`/find-your-car/${row.id}`);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, debouncedSearch, sortBy]);

  const getAndSetListings = async ({ page, search, searchKeys, sortBy }: IGetAndSetLeads) => {
    const searchParams: Record<string, string> = {};
    if (page !== undefined && page !== null) searchParams.page = String(page);
    if (search) searchParams.search = search;
    if (searchKeys && searchKeys.length) searchParams.searchKeys = JSON.stringify(searchKeys);
    if (sortBy && Object.keys(sortBy).length) searchParams.sortBy = JSON.stringify(sortBy);

    const { currentPage, data, totalCount, totalPages } = await getListings({ searchParams });

    currentPage && setCurrentPage(currentPage);
    if (data) {
      const normalizedData = data.map((row: any) => ({
        ...row,
        dateAdded: row.dateAdded instanceof Date ? row.dateAdded.toISOString() : row.dateAdded,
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
    const matchedManufacturer = manufacturerOptions.find((opt) => opt.value === row.make);

    return {
      ...row,
      make: matchedManufacturer ? matchedManufacturer.text : row.make,
      dateAdded: row.dateAdded ? formatDate(row.dateAdded) : row.dateAdded,
      listingPrice:
        row.listingPrice !== undefined && row.listingPrice !== null
          ? formatCurrency(typeof row.listingPrice === "number" ? row.listingPrice : Number(row.listingPrice))
          : row.listingPrice,
      otdPrice:
        row.otdPrice !== undefined && row.otdPrice !== null
          ? formatCurrency(typeof row.otdPrice === "number" ? row.otdPrice : Number(row.otdPrice))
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
    if (checked) newSelected.add(id);
    else newSelected.delete(id);
    setSelectedRows(newSelected);
  };

  const isAllSelected = data.length > 0 && selectedRows.size === data.length;

  const getFirstSelectedRow = () => {
    const firstId = Array.from(selectedRows)[0];
    return data.find((row: any) => row.id === firstId);
  };

  const handleEdit = async () => {
    const row = getFirstSelectedRow();
    if (!row) return;

    setIsLoadingEdit(true);

    try {
      const fullListingData = await getFullListing(row.id);
      setActiveRow(fullListingData || row);
      setShowEditModal(true);
    } catch (error) {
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
        <CardContent className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 pt-4 sm:pt-6 pb-4">
          {/* Search input */}
          <div className="relative w-full sm:flex-1 sm:max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground dark:text-[#BBBEC9]" />
            <Input
              placeholder="Search listings..."
              className="pl-10 h-11 rounded-none dark:bg-[#282828] dark:border-[#737373] dark:text-white dark:placeholder:text-[#B1B1B1]"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Actions toolbar (mobile: horizontal scroll) */}
          <div className="w-full sm:w-auto overflow-x-auto [scrollbar-gutter:stable] pb-1">
            <div className="flex items-center gap-2 flex-nowrap sm:flex-wrap">
              <Button
                variant="outline"
                size="sm"
                disabled={!isSingleSelection}
                onClick={handleViewListing}
                className="rounded-none dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a] disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0 h-11"
              >
                <Eye className="sm:mr-2 h-4 w-4" />
                <span className="hidden sm:inline">View Listing</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                disabled={!isSingleSelection || isLoadingEdit}
                onClick={handleEdit}
                className="rounded-none dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a] disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0 h-11"
              >
                <Edit className="sm:mr-2 h-4 w-4" />
                <span className="hidden sm:inline">{isLoadingEdit ? "Loading..." : "Edit"}</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                disabled={!hasSelection || hasAlreadyPausedListing() || hasAlreadySoldListing()}
                onClick={handlePause}
                className="rounded-none dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a] disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0 h-11"
              >
                <Pause className="sm:mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Pause</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                disabled={!hasSelection || hasAlreadySoldListing()}
                onClick={handleMarkAsSold}
                className="rounded-none dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a] disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0 h-11"
              >
                <CheckCircle className="sm:mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Mark Sold</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                disabled={!hasSelection}
                onClick={handleDelete}
                className="rounded-none dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a] disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0 h-11"
              >
                <Trash2 className="sm:mr-2 h-4 w-4 text-red-500" />
                <span className="hidden sm:inline">Delete</span>
              </Button>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="h-11 rounded-none border border-[#E5E7EB] bg-white text-sm font-medium text-[#4B5563] px-3 sm:px-4 flex items-center gap-2 dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a] flex-shrink-0"
                  >
                    <SortAsc className="h-4 w-4 text-[#9CA3AF] dark:text-[#9CA3AF]" />
                    <span className="hidden sm:inline">Sort By</span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-64 rounded-none border border-[#E5E7EB] shadow-md dark:bg-[#282828] dark:border-[#424242]">
                  <div className="space-y-4">
                    <h4 className="font-medium text-sm text-[#111827] dark:text-white">Sort by</h4>
                    <div className="space-y-2">
                      {sortByOptions.map(({ type, value }) => (
                        <div key={value} className="flex items-center space-x-2">
                          <CircularCheckbox
                            id={value}
                            checked={sortBy[Object.keys(type)[0]] === Object.values(type)[0]}
                            onCheckedChange={(checked: any) => {
                              if (checked) {
                                setSortBy(type);
                              }
                            }}
                          />
                          <label
                            htmlFor={value}
                            className="text-sm font-normal cursor-pointer text-[#4B5563] dark:text-[#B1B1B1]"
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
                className="rounded-none flex-shrink-0 h-11 bg-[#008CFF] dark:bg-[#008CFF] hover:bg-[#008CFF] hover:dark:bg-[#008CFF] text-white"
                onClick={() => router.push("/sell-your-car")}
              >
                Add New Car
              </Button>
            </div>
          </div>

        </CardContent>
      </Card>

      {/* Table */}
      {data.length > 0 && (
        <Card className="dark:bg-[#282828] dark:border-[#424242]">
          <CardContent className="p-0">
            {/* Mobile-safe horizontal scroll wrapper */}
            <div className="w-full overflow-x-auto">
              <Table className="min-w-[1200px]">
                <TableHeader>
                  <TableRow className="dark:border-[#424242] dark:hover:bg-transparent">
                    <TableHead className="w-12 dark:text-[#737373] px-3 sm:px-6">
                      <CircularCheckbox checked={isAllSelected} onCheckedChange={handleSelectAll} />
                    </TableHead>
                    {columnOrder.map((key) => (
                      <TableHead key={key} className="dark:text-[#737373] px-3 sm:px-6">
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
                        onClick={() => handleSelectRow(row.id, !isSelected)}
                      >
                        {/* Row checkbox - stops propagation */}
                        <TableCell className="px-3 sm:px-6">
                          <div onClick={(e) => e.stopPropagation()}>
                            <CircularCheckbox
                              checked={isSelected}
                              onCheckedChange={(checked) => handleSelectRow(row.id, checked as boolean)}
                            />
                          </div>
                        </TableCell>

                        {columnOrder.map((key: any) => {
                          // Clickable cells that navigate to detail page
                          const isNavigableCell = key === "thumbnail" || key === "make" || key === "vin";

                          return (
                            <TableCell
                              key={key}
                              className="dark:text-white px-3 sm:px-6 whitespace-nowrap"
                              onClick={
                                isNavigableCell
                                  ? (e) => {
                                    e.stopPropagation();
                                    router.push(`/find-your-car/${row.id}`);
                                  }
                                  : undefined
                              }
                              style={isNavigableCell ? { cursor: "pointer" } : undefined}
                            >
                              {key === "thumbnail" ? (
                                row.thumbnail ? (
                                  <img
                                    src={row.thumbnail}
                                    alt={row.make || "Car"}
                                    className="h-16 w-16 rounded-none object-cover"
                                    loading="lazy"
                                  />
                                ) : (
                                  "—"
                                )
                              ) : key === "status" ? (
                                renderStatusPill(row.status)
                              ) : (
                                formattedRow[key] ?? "—"
                              )}
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    );
                  })}
                </TableBody>

              </Table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-4 sm:px-6 py-4 border-t dark:border-[#424242]">
              <div className="text-sm text-muted-foreground dark:text-[#B1B1B1]">
                Showing {data.length} of {totalCount} results
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (currentPage > 1) setCurrentPage(currentPage - 1);
                  }}
                  disabled={currentPage === 1}
                  className="rounded-none h-9 dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a]"
                >
                  Previous
                </Button>

                <span className="text-sm dark:text-white">
                  Page {currentPage} of {totalPages || 1}
                </span>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
                  }}
                  disabled={currentPage === totalPages}
                  className="rounded-none h-9 dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a]"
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
            <CreateModal row={activeRow} setActiveRow={setActiveRow} setShowCreateModal={setShowCreateModal} />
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
