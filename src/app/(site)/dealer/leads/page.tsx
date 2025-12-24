"use client";

import { useEffect, useState } from "react";
import { Search, SortAsc } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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

import { formatDate } from "@/utils/format";
import { getLeads, getUsers } from "./actions";
import { IGetAndSetLeads } from "./types";
import { ILead, setLeads } from "../../../redux/leadsSlice";
import { IUser } from "../types";
import { searchMap, sortByOptions } from "./utils";
import { setUsers } from "../../../redux/usersSlice";
import { useAppDispatch, useAppSelector } from "../../../redux/hooks";
import AssignModal from "./components/AssignModal";
import ContactModal from "./components/ContactModal";
import ScheduleModal from "./components/ScheduleModal";
import { CircularCheckbox } from "@/components/ui/circular-checkbox";
import { useSession } from "next-auth/react";


/* Icons from provided SVGs */
const ContactIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    xmlns="http://www.w3.org/2000/svg"
    className="mr-0 sm:mr-2"
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M3.82211 1.36103C4.63367 0.554079 5.96992 0.697715 6.64946 1.60544L7.49012 2.72837C8.04304 3.46696 7.99426 4.49924 7.33792 5.15185L7.17874 5.31012C7.17179 5.33032 7.15492 5.39379 7.17364 5.51443C7.21579 5.78609 7.44264 6.36236 8.39499 7.3093C9.34699 8.2559 9.92736 8.48253 10.2029 8.52479C10.3277 8.54394 10.393 8.52609 10.4132 8.51904L10.6853 8.24858C11.2687 7.66842 12.1653 7.55998 12.8877 7.95269L14.1614 8.64507C15.252 9.23795 15.5276 10.7204 14.634 11.6089L13.687 12.5506C13.3886 12.8472 12.9873 13.0947 12.4976 13.1403C11.2916 13.2527 8.47946 13.1093 5.52472 10.1713C2.76611 7.42835 2.23674 5.03636 2.16976 3.85781L2.66895 3.82944L2.16976 3.85781C2.13589 3.26186 2.4175 2.75766 2.77571 2.40149L3.82211 1.36103ZM5.84893 2.20473C5.51118 1.75357 4.88166 1.7177 4.52721 2.07014L3.4808 3.1106C3.26086 3.3293 3.15503 3.57032 3.16815 3.80107C3.22136 4.73747 3.6489 6.89592 6.22981 9.46218C8.93745 12.1544 11.4382 12.2347 12.4048 12.1446C12.6023 12.1262 12.7987 12.0236 12.9819 11.8414L13.9289 10.8998C14.3139 10.517 14.229 9.82003 13.6838 9.52364L12.4101 8.83126C12.0584 8.64007 11.6464 8.70315 11.3903 8.9577L11.0867 9.25961L10.7342 8.90505C11.0867 9.25961 11.0862 9.26008 11.0858 9.26056L11.0848 9.26152L11.0828 9.2635L11.0784 9.26767L11.0687 9.27677C11.0616 9.28315 11.0536 9.29016 11.0446 9.29766C11.0265 9.31266 11.0042 9.32964 10.9776 9.34747C10.9242 9.38323 10.8537 9.42213 10.7652 9.45512C10.5846 9.52239 10.3465 9.55851 10.0513 9.51323C9.47339 9.4246 8.70789 9.03063 7.6899 8.01842C6.67224 7.00654 6.27495 6.24458 6.18546 5.66773C6.1397 5.37276 6.1762 5.13456 6.24428 4.95386C6.27765 4.8653 6.31697 4.79488 6.35306 4.74162C6.37106 4.71506 6.38819 4.69285 6.4033 4.67481C6.41086 4.66579 6.41792 4.6578 6.42435 4.65083L6.4335 4.6411L6.4377 4.63679L6.43969 4.63478L6.44066 4.63381C6.44114 4.63333 6.44162 4.63285 6.79416 4.98741L6.44162 4.63285L6.63283 4.44273C6.91856 4.15862 6.95858 3.68698 6.68959 3.32767L5.84893 2.20473Z"
      className="fill-[#1C274C] dark:fill-[#E5E7EB]"
    />
  </svg>
);

const FollowUpIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    xmlns="http://www.w3.org/2000/svg"
    className="mr-0 sm:mr-2"
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M10.9801 2.31246C11.1754 2.1172 11.492 2.1172 11.6872 2.31246L13.6872 4.31246C13.8825 4.50772 13.8825 4.82431 13.6872 5.01957L11.6872 7.01957C11.492 7.21483 11.1754 7.21483 10.9801 7.01957C10.7848 6.82431 10.7848 6.50772 10.9801 6.31246L12.1266 5.16602H6.00033C4.43552 5.16602 3.16699 6.43454 3.16699 7.99935C3.16699 9.56416 4.43552 10.8327 6.00033 10.8327H10.667C10.9431 10.8327 11.167 11.0565 11.167 11.3327C11.167 11.6088 10.9431 11.8327 10.667 11.8327H6.00033C3.88323 11.8327 2.16699 10.1164 2.16699 7.99935C2.167 5.88226 3.88324 4.16602 6.00033 4.16602H12.1266L10.9801 3.01957C10.7848 2.82431 10.7848 2.50772 10.9801 2.31246Z"
      className="fill-[#737373] dark:fill-[#E5E7EB]"
    />
  </svg>
);

const AssignIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    xmlns="http://www.w3.org/2000/svg"
    className="mr-0 sm:mr-2"
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M9.39982 1.59471C10.4141 0.580408 12.0586 0.580408 13.0729 1.59471C14.0872 2.60902 14.0872 4.25353 13.0729 5.26783L8.01027 10.3305C7.72494 10.6159 7.55068 10.7901 7.35647 10.9416C7.12765 11.1201 6.88007 11.2731 6.6181 11.398C6.39576 11.5039 6.16195 11.5818 5.77911 11.7094L3.99734 12.3034L3.56957 12.446C3.18667 12.5736 2.76452 12.4739 2.47912 12.1885C2.19373 11.9031 2.09407 11.481 2.2217 11.0981L2.95821 8.88855C3.08581 8.5057 3.16373 8.2719 3.26969 8.04955C3.39454 7.78759 3.54755 7.54001 3.72603 7.31119C3.87751 7.11697 4.05179 6.94271 4.33716 6.65738L9.39982 1.59471ZM3.97428 11.257L3.4107 10.6934L3.89631 9.23654C4.0377 8.81237 4.0961 8.63991 4.17242 8.47977C4.26602 8.28337 4.38073 8.09776 4.51454 7.92621C4.62364 7.78633 4.75178 7.65697 5.06793 7.34082L8.99525 3.4135C9.15736 3.82016 9.43164 4.31097 9.89416 4.7735C10.3567 5.23602 10.8475 5.5103 11.2542 5.67241L7.32684 9.59972C7.01069 9.91588 6.88133 10.044 6.74145 10.1531C6.5699 10.2869 6.38428 10.4016 6.18788 10.4952C6.02775 10.5716 5.85529 10.63 5.43112 10.7713L3.97428 11.257ZM12.051 4.87559C11.9684 4.85746 11.8652 4.8302 11.7478 4.78948C11.4252 4.67753 11.0007 4.46584 10.6013 4.06639C10.2018 3.66694 9.99013 3.24249 9.87817 2.91981C9.83746 2.80245 9.81019 2.69923 9.79207 2.61668L10.1069 2.30182C10.7307 1.67804 11.7421 1.67804 12.3658 2.30182C12.9896 2.9256 12.9896 3.93695 12.3658 4.56073L12.051 4.87559ZM2.16701 14.6673C2.16701 14.3912 2.39086 14.1673 2.66701 14.1673H13.3337V15.1673H2.66701C2.39086 15.1673 2.16701 14.9435 2.16701 14.6673Z"
      className="fill-[#737373] dark:fill-[#E5E7EB]"
    />
  </svg>
);
const MessageIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    xmlns="http://www.w3.org/2000/svg"
    className="mr-0 sm:mr-2"
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M2 3.5C2 2.67157 2.67157 2 3.5 2H12.5C13.3284 2 14 2.67157 14 3.5V10.5C14 11.3284 13.3284 12 12.5 12H9.41421L6.20711 15.2071C5.81658 15.5976 5.18342 15.5976 4.79289 15.2071L4.58579 15H3.5C2.67157 15 2 14.3284 2 13.5V3.5ZM3.5 3C3.22386 3 3 3.22386 3 3.5V13.5C3 13.7761 3.22386 14 3.5 14H5C5.26522 14 5.51957 14.1054 5.70711 14.2929L8 16.5858L10.2929 14.2929C10.4804 14.1054 10.7348 14 11 14H12.5C12.7761 14 13 13.7761 13 13.5V3.5C13 3.22386 12.7761 3 12.5 3H3.5Z"
      className="fill-[#737373] dark:fill-[#E5E7EB]"
    />
  </svg>
);

const getColumnMap = (userRole: string) => {
  const baseColumns: any = {
    type: "Type",
    name: "Name",
    email: "Email",
    phone: "Phone",
    year: "Year",
    make: "Make",
    model: "Model",
    createdAt: "Inquiry",
  };

  if (userRole === "DEALER" || userRole === "ADMIN") {
    return { ...baseColumns, assignedTo: "Assigned To", status: "Status" };
  }

  return { ...baseColumns, status: "Status" };
};

const getColumnOrder = (userRole: string) => {
  const baseOrder = ["type", "name", "email", "phone", "year", "make", "model", "createdAt"];

  if (userRole === "DEALER" || userRole === "ADMIN") {
    return [...baseOrder, "assignedTo", "status"];
  }

  return [...baseOrder, "status"];
};

const formatType = (type?: string | null) => {
  if (!type) return "—";
  if (type === "FAST_PASS") return "Fast Pass";
  if (type === "MESSAGE") return "Message";
  return type;
};

const Leads = () => {
  const router = useRouter();

  const [activeRow, setActiveRow] = useState<any>(undefined);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);

  const leads = useAppSelector((state) => state.leads);
  const { users } = useAppSelector((state) => state.users);
  const dispatch = useAppDispatch();

  const [currentPage, setCurrentPage] = useState(1);
  const [displayData, setDisplayData] = useState<ILead[]>([]);
  const [paginateTo, setPaginateTo] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [searchKeys] = useState<string[]>(Object.keys(searchMap));
  const [sortBy, setSortBy] = useState<Record<string, string | undefined>>({});
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  const isSingleSelection = selectedIds.size === 1;

  const { data: session } = useSession();
  const userRole = session?.user?.role || "";

  const columnMap = getColumnMap(userRole);
  const columnOrder = getColumnOrder(userRole);

  // Debounce search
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
      const newDisplayData = leads.map((lead: any) => {
        const leadCopy: any = { ...lead };

        // Add "assignedTo" field for display
        if (lead.User?.name) {
          leadCopy.assignedTo = lead.User.name;
        } else {
          leadCopy.assignedTo = "Unassigned";
        }

        // Preserve CarListing data for messaging
        if (lead.CarListing) {
          leadCopy.CarListing = lead.CarListing;
        }

        return leadCopy;
      });

      setDisplayData(newDisplayData);
    }
  }, [leads, users]);


  useEffect(() => {
    if (paginateTo) setCurrentPage(paginateTo);
  }, [paginateTo]);

  const getAndSetLeads = async ({ page, search, searchKeys, sortBy }: IGetAndSetLeads) => {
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
    let classes = "inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full";
    if (label === "CONTACTED") classes += " bg-[#5C6CFF] text-white";
    else if (label === "IN PROGRESS") classes += " bg-[#E7EBFF] text-[#1F3BB3]";
    else if (label === "ASSIGNED") classes += " bg-[#10B981] text-white";
    else classes += " bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-100";
    return <span className={classes}>{label}</span>;
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allIds = new Set(displayData.map((row: any) => Number(row.id)));
      setSelectedIds(allIds);
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectRow = (id: number, checked: boolean) => {
    const next = new Set(selectedIds);
    if (checked) next.add(id);
    else next.delete(id);
    setSelectedIds(next);
  };

  const isAllSelected = displayData.length > 0 && selectedIds.size === displayData.length;

  const getFirstSelectedRow = () => {
    const firstId = Array.from(selectedIds)[0];
    return displayData.find((row: any) => Number(row.id) === firstId);
  };

  const handleContact = () => {
    const row = getFirstSelectedRow();
    if (!row) return;
    setActiveRow(row);
    setShowContactModal(true);
  };

  const handleFollowUp = () => {
    const row = getFirstSelectedRow();
    if (!row) return;
    setActiveRow(row);
    setShowScheduleModal(true);
  };

  const handleAssign = () => {
    const row = getFirstSelectedRow();
    if (!row) return;
    setActiveRow(row);
    setShowAssignModal(true);
  };

  const handleMessage = async () => {
    const row = getFirstSelectedRow();
    if (!row) return;

    try {
      // Check if lead has a listing attached
      if (row.CarListing?.id) {
        // Direct conversation creation with listingId
        const response = await fetch('/api/conversations/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            listingId: row.CarListing.id,
            leadId: row.id,
            leadEmail: row.email,
            leadName: row.name
          })
        });

        if (!response.ok) {
          throw new Error('Failed to create conversation');
        }

        const conversation = await response.json();
        router.push(`/dealer/messages?conversation=${conversation.id}`);
      } else {
        // No listing attached - show error or modal to select listing
        alert('This lead is not associated with a specific vehicle listing. Please associate it with a listing first.');
      }
    } catch (error) {
      console.error('Failed to create conversation:', error);
      alert('Failed to start conversation. Please try again.');
    }
  };


  return (
    <div className="space-y-4 mt-6">
      {/* Header bar */}
      <Card className="border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden dark:bg-[#282828] dark:border-[#424242]">
        <CardContent className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 pt-4 pb-4">
          {/* Search */}
          <div className="relative w-full sm:flex-1 sm:max-w-md">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF] dark:text-[#BBBEC9]" />
            <Input
              placeholder="Search"
              className="pl-11 h-11 rounded-none bg-[#F9FAFB] border border-[#E5E7EB] text-sm dark:bg-[#282828] dark:border-[#737373] dark:text-white dark:placeholder:text-[#B1B1B1]"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Actions + Sort */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto [scrollbar-gutter:stable] pb-1">
              <div className="flex items-center gap-2 flex-nowrap sm:flex-wrap">
                {/* Message button - NEW */}
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!isSingleSelection}
                  onClick={handleMessage}
                  className="h-11 rounded-none border border-[#E5E7EB] bg-white text-sm font-medium text-[#4B5563] px-3 sm:px-4 flex items-center gap-2 dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a] disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                >
                  <MessageIcon />
                  <span className="hidden sm:inline">Message</span>
                </Button>

                {/* Contact button */}
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!isSingleSelection}
                  onClick={handleContact}
                  className="h-11 rounded-none border border-[#E5E7EB] bg-white text-sm font-medium text-[#4B5563] px-3 sm:px-4 flex items-center gap-2 dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a] disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                >
                  <ContactIcon />
                  <span className="hidden sm:inline">Contact</span>
                </Button>

                {/* Follow Up button */}
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!isSingleSelection}
                  onClick={handleFollowUp}
                  className="h-11 rounded-none border border-[#E5E7EB] bg-white text-sm font-medium text-[#4B5563] px-3 sm:px-4 flex items-center gap-2 dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a] disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                >
                  <FollowUpIcon />
                  <span className="hidden sm:inline">Follow Up</span>
                </Button>

                {/* Assign button - only for DEALER/ADMIN */}
                {(userRole === "DEALER" || userRole === "ADMIN") && (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!isSingleSelection}
                    onClick={handleAssign}
                    className="h-11 rounded-none border border-[#E5E7EB] bg-white text-sm font-medium text-[#4B5563] px-3 sm:px-4 flex items-center gap-2 dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a] disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                  >
                    <AssignIcon />
                    <span className="hidden sm:inline">Assign Leads</span>
                  </Button>
                )}

                {/* Sort By */}
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="h-11 rounded-none border border-[#E5E7EB] bg-white text-sm font-medium text-[#4B5563] px-3 sm:px-4 flex items-center gap-2 dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a] flex-shrink-0"
                    >
                      <SortAsc className="h-4 w-4 text-[#9CA3AF]" />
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
                              checked={
                                sortBy[Object.keys(type)[0]] === Object.values(type)[0]
                              }
                              onCheckedChange={(checked: any) => {
                                if (checked) {
                                  setSortBy({ ...sortBy, ...type });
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
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      {displayData.length > 0 && (
        <Card className="border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden dark:bg-[#282828] dark:border-[#424242]">
          <CardContent className="p-0">
            <div className="w-full overflow-x-auto">
              <Table className="min-w-[980px]">
                <TableHeader>
                  <TableRow className="border-b border-[#E5E7EB] bg-[#F9FAFB] dark:bg-[#333333] dark:border-[#424242]">
                    <TableHead className="w-10 px-3 sm:px-6">
                      <CircularCheckbox checked={isAllSelected} onCheckedChange={handleSelectAll} />
                    </TableHead>
                    {columnOrder.map((key) => (
                      <TableHead
                        key={key}
                        className="text-xs font-medium text-[#6B7280] py-3 px-3 sm:px-6 dark:text-[#737373]"
                      >
                        {columnMap[key]}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {displayData.map((row: any, index: number) => {
                    const isSelected = selectedIds.has(Number(row.id));
                    return (
                      <TableRow
                        key={row.id || index}
                        className="border-b border-[#F3F4F6] hover:bg-[#F9FAFB] dark:border-[#424242] dark:hover:bg-[#2e2e2e]"
                      >
                        <TableCell className="px-3 sm:px-6">
                          <CircularCheckbox
                            checked={isSelected}
                            onCheckedChange={(checked: any) => handleSelectRow(Number(row.id), checked)}
                          />
                        </TableCell>

                        {columnOrder.map((key) => (
                          <TableCell
                            key={key}
                            className="whitespace-nowrap text-sm text-[#111827] py-3 px-3 sm:px-6 dark:text-white"
                          >
                            {key === "type" ? (
                              <div className="flex items-center gap-2">
                                {formatType(row[key])}
                                {/* Add indicator if lead has listing */}
                                {/* {row.CarListing?.id && (
                                  <span
                                    className="inline-flex items-center justify-center w-5 h-5 text-xs bg-green-100 text-green-600 rounded-full dark:bg-green-900 dark:text-green-300"
                                    title="Has associated listing"
                                  >
                                    🚗
                                  </span>
                                )} */}
                              </div>
                            ) : key === "status" ? (
                              renderStatusPill(row[key])
                            ) : key === "assignedTo" ? (
                              row[key] || "Unassigned"
                            ) : (
                              row[key] ?? "—"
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
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-4 sm:px-6 py-4 border-t border-[#E5E7EB] bg-white dark:bg-[#282828] dark:border-[#424242]">
              <div className="text-sm text-[#6B7280] dark:text-[#B1B1B1]">
                Showing {displayData.length} of {totalCount} entries
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (currentPage > 1) setPaginateTo(currentPage - 1);
                  }}
                  disabled={currentPage === 1}
                  className="h-9 rounded-none px-3 border-[#E5E7EB] text-xs text-[#4B5563] dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a]"
                >
                  Prev
                </Button>

                <span className="text-xs text-white px-3 py-1 rounded-none bg-[#008CFF]">
                  {currentPage}
                </span>

                <span className="text-xs mr-1 text-[#6B7280] dark:text-[#B1B1B1]">
                  of {totalPages || 1}
                </span>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (currentPage < totalPages) setPaginateTo(currentPage + 1);
                  }}
                  disabled={currentPage === totalPages}
                  className="h-9 rounded-none px-3 border-[#E5E7EB] text-xs text-[#4B5563] dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a]"
                >
                  Next
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Modals */}
      {showContactModal && <ContactModal row={activeRow} setShowContactModal={setShowContactModal} />}
      {showAssignModal && (
        <AssignModal row={activeRow} setShowAssignModal={setShowAssignModal} users={users} />
      )}
      {showScheduleModal && (
        <ScheduleModal row={activeRow} setShowScheduleModal={setShowScheduleModal} />
      )}
    </div>
  );
};

export default Leads;