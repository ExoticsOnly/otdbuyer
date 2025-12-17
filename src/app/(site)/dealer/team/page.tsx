"use client";
import { useEffect, useState } from "react";
import { Edit, Mail, UserMinus, UserPlus, Search } from "lucide-react";
import { useSession } from "next-auth/react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";

import { getUsers } from "./actions";
import { setUsers } from "../../../redux/usersSlice";
import { useAppDispatch, useAppSelector } from "../../../redux/hooks";
import AddNewModal from "./components/AddNewModal";
import EditUserModal from "./components/EditUserModal";
import InviteModal from "./components/InviteModal";
import RemoveUserModal from "./components/RemoveUserModal";
import { IUser } from "../types";
import { CircularCheckbox } from "@/components/ui/circular-checkbox";

const columnMap = {
  email: "Email",
  name: "Full Name",
  role: "Role",
  status: "Status",
};

const columnOrder = ["name", "email", "role", "status"];

// ✅ Define searchable fields (like in Listings)
const searchMap = {
  name: "Name",
  email: "Email",
  role: "Role",
};

const Team = () => {
  // ✅ Get current session to check if user is selecting themselves
  const { data: session } = useSession();
  const currentUserId = session?.user?.id;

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
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [searchKeys] = useState<string[]>(Object.keys(searchMap));
  const [sortBy] = useState({});
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // Selection state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const isSingleSelection = selectedIds.size === 1;

  // ✅ Check if the selected user is the current user
  const selectedRow = isSingleSelection ? getFirstSelectedRow() : undefined;
  const isSelectingSelf = selectedRow?.id === currentUserId;

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [search]);

  // ✅ Fetch users on mount and when search/page changes
  useEffect(() => {
    getAndSetUsers({ page: currentPage, search: debouncedSearch, searchKeys, sortBy });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, debouncedSearch]);

  // ✅ Update display data whenever users Redux state changes
  useEffect(() => {
    setDisplayData(users);
  }, [users]);

  useEffect(() => {
    if (paginateTo) {
      setCurrentPage(paginateTo);
    }
  }, [paginateTo]);

  const getAndSetUsers = async ({
    page,
    search,
    searchKeys,
    sortBy,
  }: {
    page?: number;
    search?: string;
    searchKeys?: string[];
    sortBy?: any;
  }) => {
    setIsLoading(true);
    try {
      const { currentPage, data, totalCount, totalPages } = await getUsers({
        page,
        search,
        searchKeys,
        sortBy,
      });

      currentPage && setCurrentPage(currentPage);
      data && dispatch(setUsers(data));
      totalCount !== undefined && setTotalCount(totalCount);
      totalPages !== undefined && setTotalPages(totalPages);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allIds = new Set(displayData.map((row: IUser) => row.id));
      setSelectedIds(allIds);
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    const next = new Set(selectedIds);
    if (checked) next.add(id);
    else next.delete(id);
    setSelectedIds(next);
  };

  const isAllSelected = displayData.length > 0 && selectedIds.size === displayData.length;

  function getFirstSelectedRow() {
    const firstId = Array.from(selectedIds)[0];
    return displayData.find((row: IUser) => row.id === firstId);
  }

  const handleEditUser = () => {
    const row = getFirstSelectedRow();
    if (!row) return;
    setActiveRow(row);
    setShowEditUserModal(true);
  };

  const handleResendInvite = () => {
    const row = getFirstSelectedRow();
    if (!row) return;
    setActiveRow(row);
    setShowInviteModal(true);
  };

  const handleRemoveUser = () => {
    const row = getFirstSelectedRow();
    if (!row) return;
    setActiveRow(row);
    setShowRemoveUserModal(true);
  };

  const renderStatusBadge = (status?: string | null) => {
    if (!status || status === "Not Verified" || status === "Email Verification Pending") {
      return (
        <span className="inline-flex items-center px-4 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">
          PENDING
        </span>
      );
    }

    const label = status.toUpperCase();
    let classes = "inline-flex items-center px-4 py-1 text-xs font-semibold rounded-full";

    if (label === "ACTIVE") {
      classes += " bg-[#10B981] text-white";
    } else if (label === "INACTIVE") {
      classes += " bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-100";
    } else {
      classes += " bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-100";
    }

    return <span className={classes}>{label}</span>;
  };

  return (
    <div className="space-y-4 mt-6">
      {/* Header bar */}
      <Card className="border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden dark:bg-[#282828] dark:border-[#424242]">
        <CardContent className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 pt-4 sm:pt-5 pb-4">
          {/* Search */}
          <div className="relative w-full sm:flex-1 sm:max-w-md">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF] dark:text-[#BBBEC9]" />
            <Input
              placeholder="Search by name, email, or role..."
              className="pl-11 h-11 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] text-sm dark:bg-[#282828] dark:border-[#737373] dark:text-white dark:placeholder:text-[#B1B1B1]"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Action Buttons (mobile: horizontal scroll) */}
          <div className="w-full sm:w-auto overflow-x-auto [scrollbar-gutter:stable] pb-1">
            <div className="flex items-center gap-2 flex-nowrap sm:flex-wrap">
              <Button
                variant="outline"
                size="sm"
                disabled={!isSingleSelection}
                onClick={handleEditUser}
                className="h-11 rounded-xl border border-[#E5E7EB] bg-white text-sm font-medium text-[#4B5563] px-3 sm:px-4 flex items-center gap-2 dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a] disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
              >
                <Edit className="h-4 w-4" />
                <span className="hidden sm:inline">Edit User</span>
              </Button>

              {/* ✅ Disable if selecting self */}
              <Button
                variant="outline"
                size="sm"
                disabled={!isSingleSelection || isSelectingSelf}
                onClick={handleResendInvite}
                className="h-11 rounded-xl border border-[#E5E7EB] bg-white text-sm font-medium text-[#4B5563] px-3 sm:px-4 flex items-center gap-2 dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a] disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                title={isSelectingSelf ? "You cannot resend invite to yourself" : ""}
              >
                <Mail className="h-4 w-4" />
                <span className="hidden sm:inline">Resend Invite</span>
              </Button>

              {/* ✅ Disable if selecting self */}
              <Button
                variant="outline"
                size="sm"
                disabled={!isSingleSelection || isSelectingSelf}
                onClick={handleRemoveUser}
                className="h-11 rounded-xl border border-[#E5E7EB] bg-white text-sm font-medium text-[#4B5563] px-3 sm:px-4 flex items-center gap-2 dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a] disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                title={isSelectingSelf ? "You cannot remove yourself" : ""}
              >
                <UserMinus className="h-4 w-4" />
                <span className="hidden sm:inline">Remove User</span>
              </Button>

              <Button
                onClick={() => setShowAddNewModal(true)}
                className="h-11 rounded-xl bg-[#008CFF] text-white text-sm font-medium px-3 sm:px-4 flex items-center gap-2 hover:bg-[#0077DD] flex-shrink-0"
              >
                <UserPlus className="h-4 w-4" />
                <span className="hidden sm:inline">Add New Member</span>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden dark:bg-[#282828] dark:border-[#424242]">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-sm text-[#6B7280] dark:text-[#B1B1B1]">Loading...</div>
            </div>
          ) : displayData.length > 0 ? (
            <>
              {/* ✅ Wrap table in overflow-x-auto for horizontal scroll */}
              <div className="w-full overflow-x-auto">
                <Table className="min-w-[800px]">
                  <TableHeader>
                    <TableRow className="border-b border-[#E5E7EB] bg-[#F9FAFB] dark:bg-[#333333] dark:border-[#424242]">
                      <TableHead className="w-10 px-3 sm:px-6">
                        <CircularCheckbox checked={isAllSelected} onCheckedChange={handleSelectAll} />
                      </TableHead>
                      {columnOrder.map((key) => (
                        <TableHead
                          key={key}
                          className="text-xs font-medium text-[#6B7280] py-3 px-3 sm:px-6 dark:text-[#737373] whitespace-nowrap"
                        >
                          {columnMap[key as keyof typeof columnMap]}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {displayData.map((row: IUser, index: number) => {
                      const isSelected = selectedIds.has(row.id);
                      const isCurrentUser = row.id === currentUserId;

                      return (
                        <TableRow
                          key={row.id || index}
                          className={`border-b border-[#F3F4F6] hover:bg-[#F9FAFB] dark:border-[#424242] dark:hover:bg-[#2e2e2e] ${
                            isCurrentUser ? "bg-blue-50 dark:bg-blue-900/10" : ""
                          }`}
                        >
                          <TableCell className="px-3 sm:px-6">
                            <CircularCheckbox
                              checked={isSelected}
                              onCheckedChange={(checked: any) => handleSelectRow(row.id, checked)}
                            />
                          </TableCell>
                          {columnOrder.map((key) => (
                            <TableCell
                              key={key}
                              className="whitespace-nowrap text-sm text-[#111827] py-3 px-3 sm:px-6 dark:text-white"
                            >
                              {key === "name" && isCurrentUser ? (
                                <span className="flex items-center gap-2">
                                  {row[key as keyof IUser] as string}
                                  <span className="text-xs text-blue-600 dark:text-blue-400 font-semibold">
                                    (You)
                                  </span>
                                </span>
                              ) : key === "status" ? (
                                renderStatusBadge(row[key as keyof IUser] as string)
                              ) : (
                                (row[key as keyof IUser] as string) ?? "—"
                              )}
                            </TableCell>
                          ))}
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-4 sm:px-6 py-4 border-t border-[#E5E7EB] bg-white rounded-b-2xl dark:bg-[#282828] dark:border-[#424242]">
                <div className="text-sm text-[#6B7280] dark:text-[#B1B1B1]">
                  Showing {displayData.length} of {totalCount} entries
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-2">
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
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-12">
              <p className="text-sm text-[#6B7280] dark:text-[#B1B1B1]">
                {search ? "No team members found matching your search." : "No team members found."}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      {showAddNewModal && (
        <AddNewModal
          setShowAddNewModal={setShowAddNewModal}
          users={users}
          onSuccess={() => {
            getAndSetUsers({ page: currentPage, search: debouncedSearch, searchKeys, sortBy });
          }}
        />
      )}
      {showEditUserModal && (
        <EditUserModal
          row={activeRow}
          setShowEditUserModal={setShowEditUserModal}
          users={users}
          onSuccess={() => {
            getAndSetUsers({ page: currentPage, search: debouncedSearch, searchKeys, sortBy });
          }}
        />
      )}
      {showInviteModal && <InviteModal row={activeRow} setShowInviteModal={setShowInviteModal} />}
      {showRemoveUserModal && (
        <RemoveUserModal
          row={activeRow}
          setShowRemoveUserModal={setShowRemoveUserModal}
          users={users}
          onSuccess={() => {
            getAndSetUsers({ page: currentPage, search: debouncedSearch, searchKeys, sortBy });
            setSelectedIds(new Set());
          }}
        />
      )}
    </div>
  );
};

export default Team;
