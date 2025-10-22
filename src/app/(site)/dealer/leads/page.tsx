"use client"
import { useEffect, useState } from "react";
import { Icon } from "semantic-ui-react";

import {
  ActionItem,
  ActionMenu,
  Button,
  Checkbox,
  Column,
  Input,
  Popup,
  Row,
  Segment,
  Table,
} from "../../../components";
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
  ///////////////
  // modal state
  const [activeRow, setActiveRow] = useState<IUser | undefined>();
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);

  ///////////////
  // table state
  const leads = useAppSelector((state) => state.leads);
  const { users } = useAppSelector((state) => state.users);

  const dispatch = useAppDispatch();

  const [currentPage, setCurrentPage] = useState(1);
  const [displayData, setDisplayData] = useState<ILead[]>([]);
  // const [pageSize, setPageSize] = useState(10);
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
      // TODO: format if needed
      row.createdAt = formatDate(row.createdAt);
    });

    currentPage && setCurrentPage(currentPage);
    data && dispatch(setLeads(data));
    // pageSize && setPageSize(pageSize);
    totalCount && setTotalCount(totalCount);
    totalPages && setTotalPages(totalPages);
  };

  const getAndSetUsers = async (query: {}) => {
    const data = await getUsers(query);
    // dropdown formatting
    dispatch(setUsers(data.data));
  };

  return (
    <>
      <Segment>
        <Popup
          content={
            <Column>
              {Object.entries(searchMap).map(([key, val]) => (
                <Row
                  style={{
                    alignItems: "center",
                    justifyContent: "flex-start",
                    padding: "2px 0px",
                  }}
                >
                  <Checkbox
                    checked={searchKeys.includes(key)}
                    onChange={(_, data) => {
                      if (data.checked) {
                        setSearchKeys([...searchKeys, key]);
                      } else {
                        const searchKeysCopy = [...searchKeys];
                        const matchIdx = searchKeysCopy.findIndex((k) => {
                          return key === k;
                        });

                        searchKeysCopy.splice(matchIdx, 1);

                        setSearchKeys(searchKeysCopy);
                      }
                    }}
                  />
                  &nbsp;&nbsp;{val}
                </Row>
              ))}
            </Column>
          }
          on="click"
          pinned
          position="left center"
        >
          <Input
            search
            onChange={async (e) => {
              await setSearch(e.target.value);
            }}
            // onSubmit={async () => {
            //   await getAndSetLeads({
            //     page: currentPage,
            //     search,
            //     searchKeys,
            //     sortBy,
            //   });
            // }}
            value={search}
          />
        </Popup>
        <Popup
          content={
            <Column>
              {sortByOptions.map(({ type, value }) => (
                <Row
                  style={{
                    alignItems: "center",
                    justifyContent: "flex-start",
                    padding: "2px 0px",
                  }}
                >
                  <Checkbox
                    checked={
                      sortBy[Object.keys(type)[0]] === Object.values(type)[0]
                    }
                    onChange={(_, data) => {
                      if (data.checked) {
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
                  &nbsp;&nbsp;{value}
                </Row>
              ))}
            </Column>
          }
          on="click"
          pinned
          position="left center"
        >
          <Button secondary>Sort By</Button>
        </Popup>
      </Segment>

      {displayData.length > 0 && (
        <Table
          {...{
            ActionCol: ({ row }) => (
              <ActionMenu row={row}>
                <ActionItem
                  onClick={() => {
                    setActiveRow(row);
                    setShowAssignModal(true);
                  }}
                >
                  <Icon name="edit" /> Assign
                </ActionItem>
                <ActionItem
                  onClick={() => {
                    setActiveRow(row);
                    setShowScheduleModal(true);
                  }}
                >
                  <Icon name="calendar outline" /> Schedule
                </ActionItem>
              </ActionMenu>
            ),
            columnOrder,
            columns: columnOrder.map((key: any) => columnMap[key]),
            currentPage,
            setPaginateTo,
            onPrev: () => {
              getAndSetUsers({ page: currentPage - 1 });
            },
            onNext: () => {
              getAndSetUsers({ page: currentPage + 1 });
            },
            rows: displayData,
            totalCount,
            totalPages,
          }}
        />
      )}

      {showAssignModal && (
        <AssignModal {...{ row: activeRow, setShowAssignModal, users }} />
      )}
      {showScheduleModal && (
        <ScheduleModal {...{ row: activeRow, setShowScheduleModal }} />
      )}
    </>
  );
};

export default Leads;
