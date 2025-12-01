import { ReactNode, SetStateAction, useState } from "react";
import {
  Icon,
  Label,
  Menu,
  MenuItem,
  Table as SemanticTable,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
} from "semantic-ui-react";
import styled from "styled-components";

import { Dropdown, Row, Segment } from ".";
import { IUser } from "../(site)/dealer/types";
import { putAssignedLead } from "../(site)/dealer/leads/actions";
import { putListing } from "../(site)/dealer/listings/actions";
import { setLeads } from "../redux/leadsSlice";
import { setListings } from "../redux/listingsSlice";
import { statusOptions as leadStatusOptions } from "../(site)/dealer/leads/utils";
import { statusOptions as listingStatusOptions } from "@/utils/listings";
import { useAppDispatch, useAppSelector } from "../redux/hooks";

export interface ITable {
  ActionCol?: (props: { row: IUser }) => ReactNode;
  columnOrder: string[];
  columns: string[];
  count?: boolean;
  currentPage: number;
  onNext: () => void;
  onPrev: () => void;
  rows: object[];
  setPaginateTo: (page: number) => void;
  totalCount: number;
  totalPages: number;
}

const BaseLabel = styled(Label)`
  border-radius: 30px !important;
  text-transform: uppercase !important;

  &.draft,
  &.open {
    background-color: #e5e7eb;
    color: #1c274c;
  }

  &.contacted,
  &.paused {
    background-color: #635bff;
    color: #f3f4f6;
  }

  &.in,
  &.published {
    background-color: #f3f4f6;
    color: #635bff;
  }

  &.closed,
  &.sold {
    background-color: #f23030;
    color: #f3f4f6;
  }
`;

const BaseTable = styled(SemanticTable)`
  background-color: ${(p: { theme: any }) => p.theme.layout} !important;
  color: ${(p: { theme: any }) => p.theme.text} !important;

  thead tr th {
    background-color: ${(p: { theme: any }) => p.theme.layout} !important;
    color: ${(p: { theme: any }) => p.theme.text} !important;
  }

  tfoot tr th {
    background-color: ${(p: { theme: any }) => p.theme.layout} !important;
    color: ${(p: { theme: any }) => p.theme.text} !important;
  }
`;

const StyledMenu = styled(Menu)`
  background-color: ${(p: { theme: any }) => p.theme.layout} !important;

  .item {
    color: ${(p: { theme: any }) => p.theme.text} !important;
  }

  .icon.item {
    background-color: ${(p: { theme: any }) => p.theme.layoutSecondary} !important;
  }

  .active.item {
    background-color: ${(p: { theme: any }) => p.theme.active} !important;
    color: #fff !important;
  }
`;

const getStatus = () => {
  if (window.location.href.includes("/leads")) {
    return leadStatusOptions;
  } else if (window.location.href.includes("/listing")) {
    return listingStatusOptions;
  }
};

const updateStatus = async ({ id, status }: { id: number; status: string }) => {
  if (!status) {
    return console.error("Missing status to update");
  }

  if (window.location.href.includes("/leads")) {
    return putAssignedLead({ formData: { id, status } });
  } else if (window.location.href.includes("/listing")) {
    return putListing({ formData: { id, status } });
  }
};

const StatusLabel = ({ children, id }: { children: ReactNode; id: string }) => {
  const dispatch = useAppDispatch();
  const leads = useAppSelector((state) => state.leads);
  const listings = useAppSelector((state) => state.listings);
  const [showDropdown, setShowDropdown] = useState(false);

  // update status for row
  const onStatusChange = async (val: string) => {
    const data = await updateStatus({ id: Number(id), status: val });

    // update global state
    if (window.location.href.includes("leads")) {
      const leadsCopy = [...leads];
      const leadIdx = leads.findIndex((lead: any) => {
        return lead.id === data.id;
      });

      leadsCopy[leadIdx] = data;

      dispatch(setLeads(leadsCopy));
    } else if (window.location.href.includes("listing")) {
      const listingsCopy = [...listings];
      const leadIdx = listings.findIndex((listing: any) => {
        return listing.id === data.id;
      });

      listingsCopy[leadIdx] = data;

      dispatch(setListings(listingsCopy));
    }

    setShowDropdown(false);
  };

  return (
    <div>
      <BaseLabel
        className={children ? String(children).split(" ")[0].toLowerCase() : ""}
        onClick={() => {
          setShowDropdown(!showDropdown);
        }}
        style={{ cursor: "pointer" }}
      >
        {children}
      </BaseLabel>
      {showDropdown && (
        <Segment style={{ position: "absolute" }}>
          <Dropdown
            onChange={(_, { value }: { value: string }) => {
              onStatusChange(value);
            }}
            options={getStatus() || []}
            placeholder="Select Status"
          />
        </Segment>
      )}
    </div>
  );
};

const Table = ({
  ActionCol,
  columnOrder,
  columns,
  count = false,
  currentPage,
  onNext,
  onPrev,
  rows,
  setPaginateTo,
  totalCount,
  totalPages,
}: ITable) => (
  <>
    <BaseTable celled>
      <TableHeader>
        <TableRow>
          {count && <TableHeaderCell key={0}>No.</TableHeaderCell>}
          {columns &&
            columns.map((cell: string, idx: number) => (
              <TableHeaderCell key={idx + 1}>{cell}</TableHeaderCell>
            ))}
          {ActionCol && (
            <TableHeaderCell style={{ width: "48px" }}></TableHeaderCell>
          )}
        </TableRow>
      </TableHeader>

      <TableBody>
        {rows &&
          rows.map((row: any, idx: number) => (
            <TableRow key={idx}>
              {count && <TableCell>{idx + 1}.</TableCell>}
              {columnOrder.map((key: string, idx2: number) => (
                <TableCell key={idx2}>
                  {key === "status" ? (
                    <StatusLabel id={row.id}>{row[key]}</StatusLabel>
                  ) : (
                    row[key]
                  )}
                </TableCell>
              ))}
              {ActionCol && (
                <TableCell>
                  <ActionCol row={row} />
                </TableCell>
              )}
            </TableRow>
          ))}
      </TableBody>
    </BaseTable>
    <Segment>
      <Row style={{ alignItems: "center" }}>
        <div>
          <p>
            Showing {currentPage === 1 ? 1 : currentPage * 10 - 10} to{" "}
            {currentPage * 10} of {totalCount} entries
          </p>
        </div>
        <TableRow>
          <TableHeaderCell colSpan="3">
            <StyledMenu id="menu" floated="right" pagination>
              {currentPage != 1 && (
                <MenuItem as="a" icon onClick={() => onPrev()}>
                  <Icon name="chevron left" />
                  &nbsp;Prev
                </MenuItem>
              )}
              {[...Array(totalPages)].map((_, idx) => (
                <MenuItem
                  active={currentPage === idx + 1}
                  as="a"
                  key={idx}
                  onClick={() => setPaginateTo(idx + 1)}
                >
                  {idx + 1}
                </MenuItem>
              ))}
              {currentPage !== totalPages && (
                <MenuItem as="a" icon onClick={() => onNext()}>
                  Next&nbsp;
                  <Icon name="chevron right" />
                </MenuItem>
              )}
            </StyledMenu>
          </TableHeaderCell>
        </TableRow>
      </Row>
    </Segment>
  </>
);

export { Table };
