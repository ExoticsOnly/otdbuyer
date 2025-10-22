import { SetStateAction, useState } from "react";
import { ModalActions, ModalContent } from "semantic-ui-react";

import { Button, Column, Modal } from "../../../../components";
import { dispatchNotification } from "../../../api";
import { IListing } from "../types";
import { manufacturerOptions } from "../utils";
import { putListing } from "../actions";
import { setListings } from "../../../../redux/listingsSlice";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";
import CarForm from "./CarForm";

interface EditModalProps {
  row: IListing;
  setActiveRow: React.Dispatch<SetStateAction<IListing | undefined>>;
  setShowEditModal: (value: boolean) => void;
}

const EditModal = ({ row, setActiveRow, setShowEditModal }: EditModalProps) => {
  const dispatch = useAppDispatch();
  const listings = useAppSelector((state: any) => state.listings);
  const [formData, setFormData] = useState({
    ...row,
    make: manufacturerOptions.find((opt: any) => {
      return opt.text === row.make;
    })?.value,
    listingPrice: row?.listingPrice && parseFloat(String(row.listingPrice)?.replace(/[$,]/g, "")),
    otdPrice: row?.otdPrice && parseFloat(String(row.otdPrice)?.replace(/[$,]/g, "")),
  });

  // Adapter to match CarForm's expected setter signature: (value: IListing | undefined) => void
  const handleSetFormData = (value: IListing | undefined) => {
    // Cast to any because formData shape differs from IListing in this component;
    // this adapter forwards the value into the local state setter.
    setFormData(value as any);
  };

  const onClick = async () => {
    const data = await putListing({ formData });

    if (data) {
      const idx = listings.findIndex((l: any) => l.id === row.id);
      let listingsCopy = JSON.parse(JSON.stringify(listings));

      if (idx !== -1) {
        listingsCopy[idx] = data;

        dispatch(setListings(listingsCopy));
        setShowEditModal(false);
      } else {
        dispatchNotification({
          message:
            "Error updating clientside after serverside update. Refresh browser.",
          type: "ERROR",
        });
      }
    }

    setActiveRow(undefined);
    setShowEditModal(false);
  };

  return (
    <Modal close={() => setShowEditModal(false)} open={true} size="tiny">
      <div>
        <h1>Edit Car Listing</h1>
        <p>Update car details as needed.</p>
      </div>
      <br />
      <ModalContent>
        <CarForm {...{ formData, setFormData: handleSetFormData }} />
      </ModalContent>
      <br />
      <ModalActions>
        <Column>
          <Button
            primary
            onClick={async () => {
              await onClick();
            }}
            style={{ width: "100%" }}
          >
            Update
          </Button>
          <br />
          <Button
            secondary
            onClick={() => {
              setShowEditModal(false);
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

export default EditModal;
