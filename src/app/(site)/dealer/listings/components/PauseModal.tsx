import { ModalActions } from "semantic-ui-react";

import { Button, Column, Modal } from "../../../../components";
import { IPauseModal } from "../types";
import { putListing } from "../actions";
import { setListings } from "../../../../redux/listingsSlice";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";

const PauseModal = ({ row, setActiveRow, setShowPauseModal }: IPauseModal) => {
  const dispatch = useAppDispatch();
  const listings = useAppSelector((state:any) => state.listings);

  const onClick = async () => {
    const successCb = () => {
      const idx = listings.findIndex((l:any) => l.id === row.id);

      if (idx !== -1) {
        const listingsCopy = JSON.parse(JSON.stringify(listings));

        listingsCopy[idx].status = "Paused";
        dispatch(setListings(listingsCopy));
      } else {
        // TODO: handle missing clientside state match
      }
    };

    const updatedListing: any = {
      row: {
        ...row,
        dateAdded: new Date(String(row.dateAdded)),
        listingPrice: row?.listingPrice && parseFloat(String(row.listingPrice).replace(/[$,]/g, "")),
        status: "Paused",
      },
      successCb,
    };

    await putListing(updatedListing);

    setActiveRow(undefined);
    setShowPauseModal(false);
  };

  return (
    <Modal open={true} size="mini">
      <div style={{ textAlign: "center" }}>
        <h1>Pause Car Listing</h1>
        <p>Temporarily pause this car listing.</p>
      </div>
      <br />
      <br />
      <ModalActions>
        <Column>
          <Button
            primary
            onClick={async () => await onClick()}
            style={{ width: "100%" }}
          >
            Pause
          </Button>
          <br />
          <Button
            secondary
            onClick={() => {
              setShowPauseModal(false);
            }}
            style={{ width: "100%" }}
          >
            Cancel
          </Button>
        </Column>
      </ModalActions>
    </Modal>
  );
};

export default PauseModal;
