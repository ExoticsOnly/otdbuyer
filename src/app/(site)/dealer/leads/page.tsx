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

import { formatDate } from "../../../utils";
import { getLeads, getUsers } from "./actions";
import { IGetAndSetLeads } from "./types";
import { ILead, setLeads } from "../../../redux/leadsSlice";
import { IUser } from "../types";
import { searchMap, sortByOptions } from "./utils";
import { setUsers } from "../../../redux/usersSlice";
import { useAppDispatch, useAppSelector } from "../../../redux/hooks";
import AssignModal from "./components/AssignModal";
import ScheduleModal from "./components/ScheduleModal";

export const columnMap: any = {
  createdAt: "Inquiry",
  email: "Email",
  followupMethod: "Follow Up",
  followupDate: "Date",
  make: "Make",
  model: "Model",
  name: "Name",
  phone: "Phone",
  priority: "Priority",
  status: "Status",
  type: "Type",
  year: "Year",
  userId: "Assigned",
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
  "userId",
  "priority",
  "status",
  "followupMethod",
  "followupDate",
];

const Leads = () => {
  // Modal state
  const [activeRow, setActiveRow] = useState<any>(undefined);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);

  // Table state
  const leads = useAppSelector((state) => state.leads);
  const { users } = useAppSelector((state) => state.users);

  const dispatch = useAppDispatch();

  const [currentPage, setCurrentPage] = useState(1);
  const [displayData, setDisplayData] = useState<ILead[]>([]);
  const [paginateTo, setPaginateTo] = useState(1);
  const [search, setSearch] = useState("");
  const [searchKeys, setSearchKeys] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<Record<string, string | undefined>>({});
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    (async () => {
      await getAndSetUsers({ page: currentPage });
    })();
  }, []);

  useEffect(() => {
    if (users) {
      getAndSetLeads({ page: currentPage, search, searchKeys, sortBy });
    }
  }, [users]);

  useEffect(() => {
    if (leads) {
      const newDisplayData = leads.map((lead) => {
        const leadCopy = Object.assign({}, lead);

        if (leadCopy.followupDate) {
          const date = new Date(leadCopy.followupDate);
          const formattedDate = `${date.toLocaleString("en-US", { month: "short" })}, ${String(date.getDate()).padStart(2, "0")}, ${date.getFullYear()} ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
          leadCopy.followupDate = formattedDate;
        }

        if (users) {
          const userMatch = users.find((user) => {
            return lead.userId === user.id;
          });

          if (userMatch) {
            leadCopy.userId = userMatch.name;
          }
        }

        return leadCopy;
      });

      setDisplayData(newDisplayData);
    }
  }, [leads]);

  useEffect(() => {
    if (paginateTo) {
      getAndSetLeads({ page: paginateTo, search, searchKeys, sortBy });
    }
  }, [paginateTo]);

  const getAndSetLeads = async ({
    page,
    search,
    searchKeys,
    sortBy,
  }: IGetAndSetLeads) => {
    const { currentPage, data, pageSize, totalCount, totalPages } =
      await getLeads({ page, search, searchKeys, sortBy });

    data.forEach((row: any, idx: number) => {
      row.createdAt = formatDate(row.createdAt);
    });

    currentPage && setCurrentPage(currentPage);
    data && dispatch(setLeads(data));
    totalCount && setTotalCount(totalCount);
    totalPages && setTotalPages(totalPages);
  };

  const getAndSetUsers = async (query: {}) => {
    const data = await getUsers(query);
    dispatch(setUsers(data.data));
  };

  return (
    <div className="space-y-4">
      {/* Header with Search and Actions */}
      <Card>
        <CardContent className="flex items-center justify-between gap-4 pt-6">
          {/* Search with filters */}
          <Popover>
            <PopoverTrigger asChild>
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search leads..."
                  className="pl-10"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      getAndSetLeads({
                        page: currentPage,
                        search,
                        searchKeys,
                        sortBy,
                      });
                    }
                  }}
                />
              </div>
            </PopoverTrigger>
            <PopoverContent className="w-64">
              <div className="space-y-4">
                <h4 className="font-medium text-sm">Search in:</h4>
                <div className="space-y-2">
                  {Object.entries(searchMap).map(([key, val]) => (
                    <div key={key} className="flex items-center space-x-2">
                      <Checkbox
                        id={key}
                        checked={searchKeys.includes(key)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSearchKeys([...searchKeys, key]);
                          } else {
                            const searchKeysCopy = [...searchKeys];
                            const matchIdx = searchKeysCopy.findIndex(
                              (k) => key === k
                            );
                            searchKeysCopy.splice(matchIdx, 1);
                            setSearchKeys(searchKeysCopy);
                          }
                        }}
                      />
                      <label
                        htmlFor={key}
                        className="text-sm font-normal cursor-pointer"
                      >
                        {val}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </PopoverContent>
          </Popover>

          {/* Sort button */}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline">
                <SortAsc className="mr-2 h-4 w-4" />
                Sort By
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64">
              <div className="space-y-4">
                <h4 className="font-medium text-sm">Sort by:</h4>
                <div className="space-y-2">
                  {sortByOptions.map(({ type, value }) => (
                    <div key={value} className="flex items-center space-x-2">
                      <Checkbox
                        id={value}
                        checked={
                          sortBy[Object.keys(type)[0]] ===
                          Object.values(type)[0]
                        }
                        onCheckedChange={(checked) => {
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
                        className="text-sm font-normal cursor-pointer"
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
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  {columnOrder.map((key) => (
                    <TableHead key={key}>{columnMap[key]}</TableHead>
                  ))}
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayData.map((row: any, index: number) => (
                  <TableRow key={row.id || index}>
                    {columnOrder.map((key) => (
                      <TableCell key={key}>{row[key]}</TableCell>
                    ))}
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => {
                              setActiveRow(row);
                              setShowAssignModal(true);
                            }}
                          >
                            <Edit className="mr-2 h-4 w-4" />
                            Assign
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setActiveRow(row);
                              setShowScheduleModal(true);
                            }}
                          >
                            <Calendar className="mr-2 h-4 w-4" />
                            Schedule
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Pagination */}
            <div className="flex items-center justify-between px-6 py-4 border-t">
              <div className="text-sm text-muted-foreground">
                Showing {displayData.length} of {totalCount} results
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
                >
                  Previous
                </Button>
                <span className="text-sm">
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
