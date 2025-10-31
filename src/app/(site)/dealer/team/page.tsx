"use client";
import { useEffect, useState } from "react";
import { MoreHorizontal, Edit, Mail, UserMinus, UserPlus, Search } from "lucide-react";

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
import { Badge } from "@/components/ui/badge";

import { getUsers } from "./actions";
import { searchMap } from "./utils";
import { setUsers } from "../../../redux/usersSlice";
import { useAppDispatch, useAppSelector } from "../../../redux/hooks";
import AddNewModal from "./components/AddNewModal";
import EditUserModal from "./components/EditUserModal";
import InviteModal from "./components/InviteModal";
import RemoveUserModal from "./components/RemoveUserModal";
import { IGetAndSetLeads } from "../leads/types";
import { IUser } from "../types";

export const columnMap = {
  email: "Email",
  make: "Make",
  name: "Full Name",
  role: "Role",
  status: "Status",
};

const columnOrder = ["name", "email", "status", "role"];

const Team = () => {
  // Modal state
  const [activeRow, setActiveRow] = useState<IUser | undefined>(undefined);
  const [showAddNewModal, setShowAddNewModal] = useState(false);
  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showRemoveUserModal, setShowRemoveUserModal] = useState(false);

  // Table state
  const { users } = useAppSelector((state) => state.users);
  const dispatch = useAppDispatch();

  const [currentPage, setCurrentPage] = useState(1);
  const [displayData, setDisplayData] = useState<IUser[]>([]);
  const [paginateTo, setPaginateTo] = useState<number>(1);
  const [search, setSearch] = useState("");
  const [searchKeys, setSearchKeys] = useState<string[]>([]);
  const [sortBy, _] = useState({});
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    if (users.length === 0) {
      getAndSetUsers({ page: currentPage, search, searchKeys, sortBy });
    }
  }, [users]);

  useEffect(() => {
    if (users.length > 0) {
      const newDisplayData = users.map((d) => {
        const obj = Object.assign({}, d);
        return obj;
      });
      setDisplayData(newDisplayData);
    }
  }, [users]);

  useEffect(() => {
    if (paginateTo) {
      getAndSetUsers({ page: paginateTo, search, searchKeys, sortBy });
    }
  }, [paginateTo]);

  const getAndSetUsers = async ({
    page,
    search,
    searchKeys,
    sortBy,
  }: IGetAndSetLeads) => {
    const { currentPage, data, totalCount, totalPages } = await getUsers({
      page,
      search,
      searchKeys,
      sortBy,
    });

    currentPage && setCurrentPage(currentPage);
    data && dispatch(setUsers(data));
    totalCount && setTotalCount(totalCount);
    totalPages && setTotalPages(totalPages);
  };

  return (
    <div className="space-y-4">
      {/* Header with Search and Add Button */}
      <Card>
        <CardContent className="flex items-center justify-between gap-4 pt-6">
          {/* Search with filters */}
          <Popover>
            <PopoverTrigger asChild>
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search team members..."
                  className="pl-10"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      getAndSetUsers({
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

          {/* Add New Member Button */}
          <Button onClick={() => setShowAddNewModal(true)}>
            <UserPlus className="mr-2 h-4 w-4" />
            Add New Member
          </Button>
        </CardContent>
      </Card>

      {/* Table */}
      {displayData.length > 0 && (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  {columnOrder.map((key) => (
                    <TableHead key={key}>
                      {columnMap[key as keyof typeof columnMap]}
                    </TableHead>
                  ))}
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayData.map((row: IUser, index: number) => (
                  <TableRow key={row.id || index}>
                    <TableCell>{index + 1}</TableCell>
                    {columnOrder.map((key) => (
                      <TableCell key={key}>
                        {key === "status" ? (
                          <Badge
                            variant={
                              row[key as keyof IUser] === "Active"
                                ? "default"
                                : "secondary"
                            }
                          >
                            {row[key as keyof IUser] as string === null ? "Not Verified" : (row[key as keyof IUser] as string)}
                          </Badge>
                        ) : (
                          (row[key as keyof IUser] as string)
                        )}
                      </TableCell>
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
                              setShowEditUserModal(true);
                            }}
                          >
                            <Edit className="mr-2 h-4 w-4" />
                            Edit User
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setActiveRow(row);
                              setShowInviteModal(true);
                            }}
                          >
                            <Mail className="mr-2 h-4 w-4" />
                            Resend Invite
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setActiveRow(row);
                              setShowRemoveUserModal(true);
                            }}
                            className="text-destructive"
                          >
                            <UserMinus className="mr-2 h-4 w-4" />
                            Remove User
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
      {showAddNewModal && (
        <AddNewModal setShowAddNewModal={setShowAddNewModal} users={users} />
      )}
      {showEditUserModal && (
        <EditUserModal
          row={activeRow}
          setShowEditUserModal={setShowEditUserModal}
          users={users}
        />
      )}
      {showInviteModal && (
        <InviteModal row={activeRow} setShowInviteModal={setShowInviteModal} />
      )}
      {showRemoveUserModal && (
        <RemoveUserModal
          row={activeRow}
          setShowRemoveUserModal={setShowRemoveUserModal}
          users={users}
        />
      )}
    </div>
  );
};

export default Team;
