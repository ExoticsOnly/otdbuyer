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
} from "../../components";
import { getUsers } from "./actions";
import { searchMap } from "./utils";
import { setUsers } from "../../redux/usersSlice";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import AddNewModal from "./components/AddNewModal";
import EditUserModal from "./components/EditUserModal";
import InviteModal from "./components/InviteModal";
import RemoveUserModal from "./components/RemoveUserModal";
import { IGetAndSetLeads } from "../leads/types";
import { IUser } from "../../layout/types";

export const columnMap = {
  email: "Email",
  make: "Make",
  name: "Full Name",
  role: "Role",
  status: "Status",
};

const columnOrder = ["name", "email", "status", "role"];

const Team = () => {
  ///////////////
  // modal state
  const [activeRow, setActiveRow] = useState<IUser | undefined>(undefined);
  const [showAddNewModal, setShowAddNewModal] = useState(false);
  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showRemoveUserModal, setShowRemoveUserModal] = useState(false);

  ///////////////
  // table state
  const { users } = useAppSelector((state) => state.users);

  const dispatch = useAppDispatch();

  const [currentPage, setCurrentPage] = useState(1);
  const [displayData, setDisplayData] = useState<IUser[]>([]);
  // const [pageSize, setPageSize] = useState(10);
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

        //   if (obj.followupDate) {
        //     const date = new Date(obj.followupDate);
        //     const formattedDate = `${date.toLocaleString("en-US", { month: "short" })}, ${String(date.getDate()).padStart(2, "0")}, ${date.getFullYear()} ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;

        //     obj.followupDate = formattedDate;
        //   }

        //   const userMatch = users.find((user) => {
        //     return d.userId === user.id;
        //   });

        //   if (userMatch && userMatch !== -1) {
        //     obj.userId = userMatch.name;
        //   }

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
    const { currentPage, data, /*pageSize,*/ totalCount, totalPages } =
      await getUsers({ page, search, searchKeys, sortBy });

    // users.forEach((row, idx) => {
    //   // TODO: format if needed
    // });

    currentPage && setCurrentPage(currentPage);
    data && dispatch(setUsers(data));
    // pageSize && setPageSize(pageSize);
    totalCount && setTotalCount(totalCount);
    totalPages && setTotalPages(totalPages);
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
            //   await getAndSetUsers({
            //     page: currentPage,
            //     search,
            //     searchKeys,
            //     sortBy,
            //   });
            // }}
            value={search}
          />
        </Popup>
        <Button
          primary
          onClick={() => {
            setShowAddNewModal(true);
          }}
        >
          <Icon name="plus square outline" />
          Add New Member
        </Button>
      </Segment>

      {displayData.length > 0 && (
        <Table
          {...{
            ActionCol: ({ row }: { row: IUser }) => (
              <ActionMenu row={row}>
                <ActionItem
                  onClick={() => {
                    setActiveRow(row);
                    setShowEditUserModal(true);
                  }}
                >
                  <Icon name="refresh" /> Edit User
                </ActionItem>
                <ActionItem
                  onClick={() => {
                    setActiveRow(row);
                    setShowInviteModal(true);
                  }}
                >
                  <Icon name="mail outline" /> Resend Invite
                </ActionItem>
                <ActionItem
                  onClick={() => {
                    setActiveRow(row);
                    setShowRemoveUserModal(true);
                  }}
                >
                  <Icon name="remove user" /> Remove User
                </ActionItem>
              </ActionMenu>
            ),
            columnOrder,
            columns: columnOrder.map(
              (key) => columnMap[key as keyof object]
            ),
            count: true,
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

      {showAddNewModal && (
        <AddNewModal {...{ row: activeRow, setShowAddNewModal, users }} />
      )}
      {showEditUserModal && (
        <EditUserModal {...{ row: activeRow, setShowEditUserModal, users }} />
      )}
      {showInviteModal && (
        <InviteModal {...{ row: activeRow, setShowInviteModal }} />
      )}
      {showRemoveUserModal && (
        <RemoveUserModal
          {...{ row: activeRow, setShowRemoveUserModal, users }}
        />
      )}
    </>
  );
};

export default Team;
