import { useState } from "react";
import { ModalActions, ModalContent } from "semantic-ui-react";

import { Button, Column, Modal } from "../../../../components";
import { formatDate } from "../../../../utils";
import { IListing } from "../types";
import { isCompleteForm } from "../utils";
import { postListing } from "../actions";
import { setListings } from "../../../../redux/listingsSlice";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";
import CarForm from "./CarForm";

const CreateModal = ({
  setShowCreateModal,
}: {
  setShowCreateModal: (value: boolean) => void;
}) => {
  const dispatch = useAppDispatch();
  const listings = useAppSelector((state: any) => state.listings);
  const [formData, setFormData] = useState({
    dateAdded: formatDate(new Date().toString()),
    daysListed: "0",
    status: "draft",
  });

  const onClick = async () => {
    const successCb = (data: IListing) => {
      let listingsCopy = JSON.parse(JSON.stringify(listings));

      listingsCopy = [{ ...data }, ...listingsCopy];

      dispatch(setListings(listingsCopy));
      setShowCreateModal(false);
    };

    await postListing({ formData, successCb });
  };

  return (
    <Modal close={() => setShowCreateModal(false)} open={true} size="tiny">
      <div>
        <h1>Create Car Listing</h1>
        <p>Create car listing as needed.</p>
      </div>
      <br />
      <ModalContent>
        <CarForm {...{ formData, setFormData }} />
      </ModalContent>
      <br />
      <ModalActions>
        <Column>
          <Button
            disabled={!isCompleteForm(formData)}
            primary
            onClick={async () => {
              await onClick();
            }}
            style={{ width: "100%" }}
          >
            Create
          </Button>
          <br />
          <Button
            secondary
            onClick={() => {
              setShowCreateModal(false);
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

export default CreateModal;
