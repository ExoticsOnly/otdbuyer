"use client";

import { useEffect, useState } from "react";
import { Edit, Pause, Trash2, Search, SortAsc, CheckCircle, Check } from "lucide-react";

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
import { getFullListing, getListings } from "@/app/actions/listings";
import { manufacturerOptions, searchMap, sortByOptions } from "@/utils/listings";
import { IGetAndSetLeads } from "../leads/types";
import { IListing } from "@/types/listings";
import { setListings } from "../../../redux/listingsSlice";
import { useAppDispatch, useAppSelector } from "../../../redux/hooks";
import CreateModal from "@/components/Listings/CreateModal";
import DeleteModal from "@/components/Listings/DeleteModal";
import EditModal from "@/components/Listings/EditModal";
import PauseModal from "@/components/Listings/PauseModal";
import PublishModal from "@/components/Listings/PublishModal";
import MarkSoldModal from "@/components/Listings/MarkAsSoldModal";
import { useRouter } from "next/navigation";

const columnMap = {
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

// helper: difference in days (UTC)
const getDaysBetween = (from: Date, to: Date) => {
  const utc1 = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const utc2 = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.floor((utc2 - utc1) / msPerDay);
};

// ✅ Helper function to render status pills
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

// Control which columns appear at which breakpoint (to avoid overflow on md)
const getColVisibilityClass = (key: keyof typeof columnMap) => {
  // Keep core columns visible on md
  const always = ["make", "year", "model", "listingPrice", "status"] as const;
  if (always.includes(key as any)) return "";

  // Medium screens get a bit more, but not everything
  if (key === "inquiries") return "hidden lg:table-cell";
  if (key === "otdPrice") return "hidden lg:table-cell";
  if (key === "vin") return "hidden xl:table-cell";
  if (key === "stock") return "hidden xl:table-cell";
  if (key === "dateAdded") return "hidden xl:table-cell";
  if (key === "daysListed") return "hidden xl:table-cell";

  return "";
};

const Listings = () => {
  // Modal state
  const [activeRow, setActiveRow] = useState<IListing | undefined>(undefined);
  const [selectedRowsData, setSelectedRowsData] = useState<IListing[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showMarkSoldModal, setShowMarkSoldModal] = useState(false);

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
    const { currentPage, data, totalCount, totalPages } = await getListings({
      page,
      search,
      searchKeys,
      sortBy,
    });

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
        thumbnail: row.thumbnail ?? row.thumbnailS3 ?? row.images?.[0] ?? "",
      }));

      dispatch(setListings(normalizedData));
    }
    totalCount && setTotalCount(totalCount);
    totalPages && setTotalPages(totalPages);
  };

  const formatRowData = (row: any) => {
    const matchedManufacturer = manufacturerOptions.find((opt) => opt.value === row.make);

    const dateAddedRaw = row.dateAdded ? new Date(row.dateAdded) : undefined;
    const daysListed = dateAddedRaw != null ? getDaysBetween(dateAddedRaw, new Date()) : undefined;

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
      daysListed,
    };
  };

  // Selection handlers
  const handleSelectAll = (checked: boolean) => {
    if (checked) setSelectedRows(new Set(data.map((row: any) => row.id)));
    else setSelectedRows(new Set());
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

  const getSelectedRows = () => {
    const selectedIds = Array.from(selectedRows);
    return data.filter((row: any) => selectedIds.includes(row.id));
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

  const handleEdit = async () => {
    const row = getFirstSelectedRow();
    if (!row) return;
    const fullListingData = await getFullListing(row.id);
    if (fullListingData) {
      setActiveRow(fullListingData);
      setShowEditModal(true);
    }
  };

  return (
    <div className="space-y-4 mt-10">
      {/* Header with Search and Actions */}
      <Card className="dark:bg-[#282828] dark:border-[#424242]">
        <CardContent className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-4 pt-4 md:pt-6 pb-4">
          {/* Search input */}
          <div className="relative w-full md:flex-1 md:max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground dark:text-[#BBBEC9]" />
            <Input
              placeholder="Search listings..."
              className="pl-10 h-11 rounded-none dark:bg-[#282828] dark:border-[#737373] dark:text-white dark:placeholder:text-[#B1B1B1]"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Actions (wrap on mobile, no horizontal scroll) */}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!isSingleSelection}
              onClick={handleEdit}
              className="rounded-none dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a] disabled:opacity-50 disabled:cursor-not-allowed h-11"
            >
              <Edit className="h-4 w-4 md:mr-2" />
              <span className="hidden md:inline">Edit</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              disabled={!hasSelection}
              onClick={handlePause}
              className="rounded-none dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a] disabled:opacity-50 disabled:cursor-not-allowed h-11"
            >
              <Pause className="h-4 w-4 md:mr-2" />
              <span className="hidden md:inline">Pause</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              disabled={!hasSelection}
              onClick={handleMarkAsSold}
              className="rounded-none dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a] disabled:opacity-50 disabled:cursor-not-allowed h-11"
            >
              <CheckCircle className="h-4 w-4 md:mr-2" />
              <span className="hidden md:inline">Mark Sold</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              disabled={!hasSelection}
              onClick={handleDelete}
              className="rounded-none dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a] disabled:opacity-50 disabled:cursor-not-allowed h-11"
            >
              <Trash2 className="h-4 w-4 text-red-500 md:mr-2" />
              <span className="hidden md:inline">Delete</span>
            </Button>

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="rounded-none dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a] h-11"
                >
                  <SortAsc className="h-4 w-4 md:mr-2" />
                  <span className="hidden md:inline">Sort By</span>
                </Button>
              </PopoverTrigger>

              <PopoverContent className="w-64 dark:bg-[#282828] dark:border-[#424242] rounded-none">
                <div className="space-y-3">
                  <h4 className="font-medium text-sm dark:text-white">Sort by:</h4>
                  <div className="space-y-1">
                    {sortByOptions.map(({ type, value }) => {
                      const isSelected =
                        sortBy[Object.keys(type)[0]] === Object.values(type)[0];

                      return (
                        <div
                          key={value}
                          className="flex items-center justify-between cursor-pointer hover:bg-neutral-200 dark:hover:bg-[#3a3a3a] p-2 rounded-none"
                          onClick={() => setSortBy(type)}
                        >
                          <span className="text-sm font-normal dark:text-[#B1B1B1]">
                            {value}
                          </span>
                          {isSelected && <Check className="h-4 w-4 text-blue-500" />}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            <Button
              className="rounded-none h-11"
              onClick={() => router.push("/dealer/listings/add")}
            >
              Add New Car
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* ✅ Mobile cards (no horizontal scroll) */}
      {data.length > 0 && (
        <div className="md:hidden space-y-3">
          {data.map((row: any, index: number) => {
            const formattedRow = formatRowData(row);
            const isSelected = selectedRows.has(row.id);
            const thumb = row.thumbnail || row.images?.[0] || "";

            return (
              <Card
                key={row.id || index}
                className="dark:bg-[#282828] dark:border-[#424242] cursor-pointer"
                onClick={() => router.push(`/find-your-car/${row.id}`)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div
                      className="pt-1"
                      onClick={(e: any) => e.stopPropagation()}
                    >
                      <CircularCheckbox
                        checked={isSelected}
                        onCheckedChange={(checked: any) =>
                          handleSelectRow(row.id, checked as boolean)
                        }
                      />
                    </div>

                    {thumb ? (
                      <img
                        src={thumb}
                        alt={row.make || "Car"}
                        className="h-16 w-16 object-cover rounded-none flex-shrink-0"
                        loading="lazy"
                      />
                    ) : (
                      <div className="h-16 w-16 bg-gray-100 dark:bg-slate-800 rounded-none flex-shrink-0" />
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#111827] dark:text-white truncate">
                            {formattedRow.make} {formattedRow.model} ({formattedRow.year ?? "—"})
                          </p>
                          <p className="text-xs text-[#6B7280] dark:text-[#B1B1B1] truncate">
                            VIN: {row.vin ?? "—"}
                          </p>
                        </div>
                        <div className="flex-shrink-0">{renderStatusPill(row.status)}</div>
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <div>
                          <p className="text-[11px] text-[#6B7280] dark:text-[#B1B1B1]">Listing</p>
                          <p className="text-sm text-[#111827] dark:text-white">
                            {formattedRow.listingPrice ?? "—"}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-[#6B7280] dark:text-[#B1B1B1]">OTD</p>
                          <p className="text-sm text-[#111827] dark:text-white">
                            {formattedRow.otdPrice ?? "—"}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-[#6B7280] dark:text-[#B1B1B1]">Inquiries</p>
                          <p className="text-sm text-[#111827] dark:text-white">
                            {formattedRow.inquiries ?? "—"}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-[#6B7280] dark:text-[#B1B1B1]">Days listed</p>
                          <p className="text-sm text-[#111827] dark:text-white">
                            {formattedRow.daysListed ?? "—"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Table */}
      {data.length > 0 && (
        <Card className="dark:bg-[#282828] dark:border-[#424242]">
          <CardContent className="p-0">
            {/* ✅ horizontal scroll wrapper (like previous listings page) */}
            <div className="w-full overflow-x-auto">
              {/* min width ensures overflow => scroll, not compression */}
              <Table className="min-w-[1300px]">
                <TableHeader>
                  <TableRow className="dark:border-[#424242] dark:hover:bg-transparent">
                    {/* Select-all checkbox column */}
                    <TableHead className="w-12 dark:text-[#737373] px-6">
                      <div onClick={(e: any) => e.stopPropagation()}>
                        <CircularCheckbox
                          checked={isAllSelected}
                          onCheckedChange={handleSelectAll}
                        />
                      </div>
                    </TableHead>

                    {/* Thumbnail column header */}
                    <TableHead className="w-20 dark:text-[#737373] px-6">
                      {/* Optional */}
                    </TableHead>

                    {/* Data columns */}
                    {columnOrder.map((key) => (
                      <TableHead key={key} className="dark:text-[#737373] px-6 whitespace-nowrap">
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
                        {/* Row checkbox */}
                        <TableCell className="px-6 whitespace-nowrap">
                          <div onClick={(e: any) => e.stopPropagation()}>
                            <CircularCheckbox
                              checked={isSelected}
                              onCheckedChange={(checked) =>
                                handleSelectRow(row.id, checked as boolean)
                              }
                            />
                          </div>
                        </TableCell>

                        {/* Thumbnail cell (keeps row height stable) */}
                        <TableCell className="px-6 whitespace-nowrap">
                          {row.thumbnail && (
                            <img
                              src={row.thumbnail || row.images?.[0] || ""}
                              alt={row.make || "Car"}
                              className="h-20 w-20 rounded object-cover"
                              loading="lazy"
                            />
                          )}
                        </TableCell>

                        {/* Data cells (no wrapping => no taller rows) */}
                        {columnOrder.map((key: any) => (
                          <TableCell key={key} className="dark:text-white px-6 whitespace-nowrap">
                            {key === "status"
                              ? renderStatusPill(row[key])
                              : formattedRow[key] ?? "—"}
                          </TableCell>
                        ))}
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {/* Pagination (unchanged) */}
            <div className="flex items-center justify-between px-6 py-4 border-t dark:border-[#424242]">
              <div className="text-sm text-muted-foreground dark:text-[#B1B1B1]">
                Showing {data.length} of {totalCount} results
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (currentPage > 1) setCurrentPage(currentPage - 1);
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
                    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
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
