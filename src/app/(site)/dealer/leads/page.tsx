"use client";
import { useEffect, useState } from "react";
import { MoreHorizontal, Edit, Calendar, Search, SortAsc } from "lucide-react";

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

import { formatDate } from "@/utils/format";
import { getLeads, getUsers } from "./actions";
import { IGetAndSetLeads } from "./types";
import { ILead, setLeads } from "../../../redux/leadsSlice";
import { IUser } from "../types";
import { searchMap, sortByOptions } from "./utils";
import { setUsers } from "../../../redux/usersSlice";
import { useAppDispatch, useAppSelector } from "../../../redux/hooks";
import AssignModal from "./components/AssignModal";
import ScheduleModal from "./components/ScheduleModal";

const columnMap: any = {
  type: "Type",
  name: "Name",
  email: "Email",
  phone: "Phone",
  year: "Year",
  make: "Make",
  model: "Model",
  createdAt: "Inquiry",
  status: "Status",
};

const columnOrder = [
  "type",
  "name",
  "email",
  "phone",
  "year",
  "make",
  "model",
  "createdAt",
  "status",
];

const Leads = () => {
  const [activeRow, setActiveRow] = useState<any>(undefined);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);

  const leads = useAppSelector((state) => state.leads);
  const { users } = useAppSelector((state) => state.users);
  const dispatch = useAppDispatch();

  const [currentPage, setCurrentPage] = useState(1);
  const [displayData, setDisplayData] = useState<ILead[]>([]);
  const [paginateTo, setPaginateTo] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [searchKeys, setSearchKeys] = useState<string[]>(Object.keys(searchMap));
  const [sortBy, setSortBy] = useState<Record<string, string | undefined>>({});
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // debounce search
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    (async () => {
      await getAndSetUsers({});
    })();
  }, []);

  useEffect(() => {
    if (users) {
      getAndSetLeads({
        page: currentPage,
        search: debouncedSearch,
        searchKeys,
        sortBy,
      });
    }
  }, [users, currentPage, debouncedSearch, sortBy]);

  useEffect(() => {
    if (leads) {
      const newDisplayData = leads.map((lead) => {
        const leadCopy: any = { ...lead };

        if (users) {
          const userMatch = users.find((user: IUser) => lead.userId === user.id);
          if (userMatch) {
            leadCopy.userId = userMatch.name;
          }
        }

        return leadCopy;
      });

      setDisplayData(newDisplayData);
    }
  }, [leads, users]);

  useEffect(() => {
    if (paginateTo) setCurrentPage(paginateTo);
  }, [paginateTo]);

  const getAndSetLeads = async ({
    page,
    search,
    searchKeys,
    sortBy,
  }: IGetAndSetLeads) => {
    const { currentPage, data, totalCount, totalPages } = await getLeads({
      page,
      search,
      searchKeys,
      sortBy,
    });

    if (data) {
      data.forEach((row: any) => {
        row.createdAt = formatDate(row.createdAt);
      });
      dispatch(setLeads(data));
    }

    currentPage && setCurrentPage(currentPage);
    totalCount && setTotalCount(totalCount);
    totalPages && setTotalPages(totalPages);
  };

  const getAndSetUsers = async (query: {}) => {
    const data = await getUsers(query);
    dispatch(setUsers(data.data));
  };

  const renderStatusPill = (value?: string | null) => {
    if (!value) return "—";
    const label = value.toUpperCase();
    let classes =
      "inline-flex items-center px-4 py-1 text-xs font-semibold rounded-full";
    if (label === "CONTACTED") {
      classes += " bg-[#5C6CFF] text-white";
    } else if (label === "IN PROGRESS") {
      classes += " bg-[#E7EBFF] text-[#1F3BB3]";
    } else {
      classes += " bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-100";
    }
    return <span className={classes}>{label}</span>;
  };

  return (
    <div className="space-y-4 mt-6">
      {/* Header bar */}
      <Card className="border border-[#E5E7EB] shadow-sm rounded-2xl dark:bg-[#282828] dark:border-[#424242]">
        <CardContent className="flex items-center justify-between gap-4 pt-5 pb-5">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF] dark:text-[#BBBEC9]" />
            <Input
              placeholder="Search"
              className="pl-11 h-11 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] text-sm dark:bg-[#282828] dark:border-[#737373] dark:text-white dark:placeholder:text-[#B1B1B1]"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Sort By */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="h-11 rounded-xl border border-[#E5E7EB] bg-white text-sm font-medium text-[#4B5563] px-4 flex items-center gap-2 dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a]"
              >
                <SortAsc className="h-4 w-4 text-[#9CA3AF]" />
                Sort By
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 rounded-xl border border-[#E5E7EB] shadow-md dark:bg-[#282828] dark:border-[#424242]">
              <div className="space-y-4">
                <h4 className="font-medium text-sm text-[#111827] dark:text-white">
                  Sort by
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
        </CardContent>
      </Card>

      {/* Table */}
      {displayData.length > 0 && (
        <Card className="border border-[#E5E7EB] shadow-sm rounded-2xl dark:bg-[#282828] dark:border-[#424242]">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-[#E5E7EB] bg-[#F9FAFB] dark:bg-[#333333] dark:border-[#424242]">
                  {columnOrder.map((key) => (
                    <TableHead
                      key={key}
                      className="text-xs font-medium text-[#6B7280] py-3 px-6 dark:text-[#737373]"
                    >
                      {columnMap[key]}
                    </TableHead>
                  ))}
                  <TableHead className="text-right text-xs font-medium text-[#6B7280] py-3 px-6 dark:text-[#737373]">
                    {/* actions */}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayData.map((row: any, index: number) => (
                  <TableRow
                    key={row.id || index}
                    className="border-b border-[#F3F4F6] hover:bg-[#F9FAFB] dark:border-[#424242] dark:hover:bg-[#2e2e2e]"
                  >
                    {columnOrder.map((key) => (
                      <TableCell
                        key={key}
                        className="whitespace-nowrap text-sm text-[#111827] py-3 px-6 dark:text-white"
                      >
                        {key === "status"
                          ? renderStatusPill(row[key])
                          : row[key] ?? "—"}
                      </TableCell>
                    ))}
                    <TableCell className="text-right py-3 px-6">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-full hover:bg-[#E5E7EB] dark:hover:bg-[#424242] dark:text-white"
                          >
                            <MoreHorizontal className="h-4 w-4 text-[#6B7280]" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="rounded-xl border border-[#E5E7EB] shadow-md dark:bg-[#282828] dark:border-[#424242] dark:text-white"
                        >
                          <DropdownMenuItem
                            onClick={() => {
                              setActiveRow(row);
                              setShowScheduleModal(true);
                            }}
                            className="text-sm text-[#111827] dark:text-white dark:hover:bg-[#424242]"
                          >
                            <Calendar className="mr-2 h-4 w-4" />
                            Follow Up
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setActiveRow(row);
                              setShowAssignModal(true);
                            }}
                            className="text-sm text-[#111827] dark:text-white dark:hover:bg-[#424242]"
                          >
                            <Edit className="mr-2 h-4 w-4" />
                            Assign Leads
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Pagination */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-[#E5E7EB] bg-white rounded-b-2xl dark:bg-[#282828] dark:border-[#424242]">
              <div className="text-sm text-[#6B7280] dark:text-[#B1B1B1]">
                Showing {displayData.length} of {totalCount} entries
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
                  className="h-8 rounded-lg px-3 border-[#E5E7EB] text-xs text-[#4B5563] dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a]"
                >
                  Prev
                </Button>
                <span className="text-xs text-white px-3 py-1 rounded-md bg-[#008CFF]">
                  {currentPage}
                </span>
                <span className="text-xs mr-1 text-[#6B7280] dark:text-[#B1B1B1]">
                  of {totalPages || 1}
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
                  className="h-8 rounded-lg px-3 border-[#E5E7EB] text-xs text-[#4B5563] dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a]"
                >
                  Next
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Modals */}
      {showAssignModal && (
        <AssignModal
          row={activeRow}
          setShowAssignModal={setShowAssignModal}
          users={users}
        />
      )}
      {showScheduleModal && (
        <ScheduleModal
          row={activeRow}
          setShowScheduleModal={setShowScheduleModal}
        />
      )}
    </div>
  );
};

export default Leads;
