"use client";
import { useEffect, useState } from "react";
import { Edit, Pause, Play, Trash2, Search, SortAsc, Eye, CheckCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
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
import { getListings } from "@/app/actions/listings";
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
import { useRouter } from "next/navigation";
import MarkSoldModal from "@/components/Listings/MarkAsSoldModal";
import { CircularCheckbox } from "@/components/ui/circular-checkbox";
import { useSession } from "next-auth/react";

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
  const [searchKeys, setSearchKeys] = useState<string[]>(Object.keys(searchMap));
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
  }, [currentPage, debouncedSearch, sortBy]);

  const getAndSetListings = async ({
    page,
    search,
    searchKeys,
    sortBy,
  }: IGetAndSetLeads) => {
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
        dateAdded:
          row.dateAdded instanceof Date
            ? row.dateAdded.toISOString()
            : row.dateAdded,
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

  // Get all selected rows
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

  return (
    <div className="space-y-4 mt-10">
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

          {/* Actions + Sort/Add (always visible) */}
          <div className="flex items-center gap-2">
            {/* View/Edit – example with Edit only, view is commented */}
            {/* <Button
              variant="outline"
              size="sm"
              disabled={!isSingleSelection}
              onClick={() => {
                const row = getFirstSelectedRow();
                if (row) {
                  router.push(`/find-your-car/${row.id}`);
                }
              }}
              className="dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Eye className="mr-2 h-4 w-4" />
              View Listing
            </Button> */}

            <Button
              variant="outline"
              size="sm"
              disabled={!isSingleSelection}
              onClick={() => {
                const row = getFirstSelectedRow();
                if (row) {
                  setActiveRow(row);
                  setShowEditModal(true);
                }
              }}
              className="dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Button>

            <Button
              variant="outline"
              size="sm"
              disabled={!hasSelection}
              onClick={handlePause}
              className="dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Pause className="mr-2 h-4 w-4" />
              Pause
            </Button>

            <Button
              variant="outline"
              size="sm"
              disabled={!hasSelection}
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
              <p className="dark:text-white">Delete</p>
            </Button>

            {/* Sort */}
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

            {/* Add new car */}
            <Button
              onClick={() => {
                router.push("/dealer/listings/add");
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
                    <div onClick={(e: any) => e.stopPropagation()}>
                      <CircularCheckbox
                        checked={isAllSelected}
                        onCheckedChange={handleSelectAll}
                      />
                    </div>
                  </TableHead>

                  {columnOrder.map((key) => (
                    <TableHead
                      key={key}
                      className="dark:text-[#737373]"
                    >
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
                      onClick={() =>
                        router.push(`/find-your-car/${row.id}`)
                      }
                    >
                      <TableCell>
                        <div onClick={(e: any) => e.stopPropagation()}>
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
                          {key === "make" ? (
                            <div className="flex items-center gap-3">
                              {row.thumbnail && (
                                <img
                                  src={
                                    row.thumbnail ||
                                    row.images[0] ||
                                    ""
                                  }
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
