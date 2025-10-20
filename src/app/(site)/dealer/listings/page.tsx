"use client"
import { SetStateAction, useEffect, useState } from "react";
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
import { formatCurrency, formatDate } from "../../../utils";
import { getListings } from "./actions";
import { manufacturerOptions, searchMap, sortByOptions } from "./utils";
import { IGetAndSetLeads } from "../leads/types";
import { IListing } from "./types";
import { setListings } from "../../../redux/listingsSlice";
import { useAppDispatch, useAppSelector } from "../../../redux/hooks";
import CreateModal from "./components/CreateModal";
import DeleteModal from "./components/DeleteModal";
import EditModal from "./components/EditModal";
import PauseModal from "./components/PauseModal";

export const columnMap = {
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
  ///////////////
  // modal state
  const [activeRow, setActiveRow] = useState<IListing | undefined>(undefined);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  ///////////////
  // table state
  const data = useAppSelector((state: any) => state.listings);

  const dispatch = useAppDispatch();

  const [currentPage, setCurrentPage] = useState(1);
  // const [data, setData] = useState([]);
  // const [pageSize, setPageSize] = useState(10);
  const [paginateTo, setPaginateTo] = useState<number>(1);
  const [search, setSearch] = useState("");
  const [searchKeys, setSearchKeys] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<Record<string, any>>({});
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    (async () => {
      getAndSetListings({ page: currentPage, sortBy });
    })();
  }, []);

  useEffect(() => {
    if (paginateTo || Object.keys(sortBy).length > 0) {
      getAndSetListings({ page: paginateTo, search, searchKeys, sortBy });
    }
  }, [paginateTo, sortBy]);

  const getAndSetListings = async ({
    page,
    search,
    searchKeys,
    sortBy,
  }: IGetAndSetLeads) => {
    const { currentPage, data, pageSize, totalCount, totalPages } =
      await getListings({ page, search, searchKeys, sortBy });

    data.forEach((row: IListing, idx: number) => {
      row.make = manufacturerOptions.find((opt) => {
        return opt.value === row.make;
      })?.text;
      row.dateAdded = row.dateAdded ? formatDate(row.dateAdded) : row.dateAdded;
      if (row.listingPrice !== undefined && row.listingPrice !== null) {
        const listingPriceNum =
          typeof row.listingPrice === "number"
            ? row.listingPrice
            : Number(row.listingPrice);
        row.listingPrice = !isNaN(listingPriceNum)
          ? formatCurrency(listingPriceNum)
          : row.listingPrice;
      }
      if (row.otdPrice !== undefined && row.otdPrice !== null) {
        const otdPriceNum =
          typeof row.otdPrice === "number" ? row.otdPrice : Number(row.otdPrice);
        row.otdPrice = !isNaN(otdPriceNum)
          ? formatCurrency(otdPriceNum)
          : row.otdPrice;
      }
    });

    currentPage && setCurrentPage(currentPage);
    data && dispatch(setListings(data));
    // pageSize && setPageSize(pageSize);
    totalCount && setTotalCount(totalCount);
    totalPages && setTotalPages(totalPages);
  };

  const updateSearchKeys = ({
    data,
    key,
    search,
  }: {
    data: { checked: boolean };
    key: string;
    search: string;
  }) => {
    //@ts-ignore
    setSearchKeys((prev: object[]) => {
      if (data.checked) {
        return [...prev, { [key]: search }];
      }

      return prev.filter((obj: object) => !obj.hasOwnProperty(key));
    });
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
                    checked={
                      searchKeys.find((obj) => obj.hasOwnProperty(key))
                        ? true
                        : false
                    }
                    onChange={(_, data) => {
                      updateSearchKeys({ data, key, search });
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
            onChange={(e) => {
              setSearch(e.target.value);
            }}
            onSubmit={async () => {
              await getAndSetListings({
                page: currentPage,
                search,
                searchKeys,
              });
            }}
            value={search}
          />
        </Popup>
        <div>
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
                          ? true
                          : false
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

          <Button
            primary
            onClick={() => {
              setActiveRow({} as IListing);
              setShowCreateModal(true);
            }}
          >
            Add New Car
          </Button>
        </div>
      </Segment>

      {data.length > 0 && (
        <Table
          {...{
            ActionCol: ({ row }: any) => (
              <ActionMenu row={row}>
                <ActionItem
                  onClick={() => {
                    setActiveRow(row);
                    setShowEditModal(true);
                  }}
                >
                  <Icon name="edit" /> Edit
                </ActionItem>
                <ActionItem
                  onClick={() => {
                    setActiveRow(row);
                    setShowPauseModal(true);
                  }}
                >
                  <Icon name="pause" /> Pause
                </ActionItem>
                <ActionItem
                  onClick={() => {
                    setActiveRow(row);
                    setShowDeleteModal(true);
                  }}
                >
                  <Icon name="remove" /> Remove
                </ActionItem>
              </ActionMenu>
            ),
            columnOrder,
            columns: columnOrder.map((key: keyof typeof columnMap) => columnMap[key]),
            currentPage,
            setPaginateTo,
            onPrev: () => {
              getAndSetListings({ page: currentPage - 1 });
            },
            onNext: () => {
              getAndSetListings({ page: currentPage + 1 });
            },
            rows: data,
            totalCount,
            totalPages,
          }}
        />
      )}
      {activeRow && (
        <>
          {showCreateModal && (
            <CreateModal
              {...{ row: activeRow, setActiveRow, setShowCreateModal }}
       
      //  is not assignable to type 
            />
          )}
          {showEditModal && (
            // <EditModal {...{ row: activeRow, setActiveRow, setShowEditModal }} />
            <EditModal
              row={activeRow}
              setActiveRow={setActiveRow}
              setShowEditModal={setShowEditModal}
            />
          )}
          {showPauseModal && (
            <PauseModal
              row={activeRow}
              setActiveRow={setActiveRow}
              setShowPauseModal={setShowPauseModal}
            />
          )}
          {showDeleteModal && (
            <DeleteModal
              row={activeRow}
              setActiveRow={setActiveRow}
              setShowDeleteModal={setShowDeleteModal}
            />
          )}
        </>
      )}
    </>
  );
};

export default Listings;
