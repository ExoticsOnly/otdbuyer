import { ModalActions } from "semantic-ui-react";

import { Button, Column, Modal } from "../../../../components";
import { delListing } from "../actions";
import { IDeleteModal } from "../types";
import { setListings } from "../../../../redux/listingsSlice";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";
import { useSession } from "next-auth/react";

const DeleteModal = ({ row, setActiveRow, setShowDeleteModal }: IDeleteModal) => {
  const dispatch = useAppDispatch();
  const listings = useAppSelector((state:any) => state.listings);

  const onClick = async () => {
    const successCb = () => {
      const idx = listings.findIndex((l:any) => l.id === row.id);

      if (idx !== -1) {
        const listingsCopy = JSON.parse(JSON.stringify(listings));

        listingsCopy.splice(idx, 1);
        dispatch(setListings(listingsCopy));
      } else {
        // TODO: handle missing clientside state match
      }
    };

    //@ts-ignore
    await delListing({ id: row.id, successCb });
    setActiveRow(undefined);
    setShowDeleteModal(false);
  };

  return (
    <Modal open={true} size="mini">
      <div style={{ textAlign: "center" }}>
        <h1>Are your sure, you want to remove this Listing?</h1>
        <p>You can't undo this action.</p>
      </div>
      <br />
      <br />
      <ModalActions>
        <Column>
          <Button
            error
            onClick={async () => await onClick()}
            style={{ width: "100%" }}
          >
            Yes, Remove
          </Button>
          <br />
          <Button
            secondary
            onClick={() => {
              setShowDeleteModal(false);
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

export default DeleteModal;
