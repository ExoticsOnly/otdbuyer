"use client";

import { Dispatch, SetStateAction, useState } from "react";

const ContactModal = ({
  showContactModal,
  setShowContactModal,
}: {
  showContactModal: boolean;
  setShowContactModal: Dispatch<SetStateAction<boolean>>;
}) => {
  const [email, setEmail] = useState("");
  const [messageSent, setMessageSent] = useState(false);
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [phone, setPhone] = useState("");

  const sendMessage = () => {
    // TODO: api call
    if (true) {
      setMessageSent(true);
    }
  };

  return (
    <div
      aria-hidden="true"
      className={`${showContactModal ? "" : "hidden"} overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 justify-center items-center w-full md:inset-0 h-[calc(100%-1rem)] max-h-full fixed`}
      id="default-modal"
      //   tabindex="-1"
    >
      <div
        className="relative p-4 w-full max-w-2xl max-h-full"
        style={{
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
        }}
      >
        {messageSent ? (
          <div className="relative bg-white rounded-lg shadow-sm dark:bg-gray-700">
            <div className="justify-between p-4 md:p-5 border-b rounded-t dark:border-gray-600 border-gray-200 flex w-full">
              <div className="w-full  text-center">
                <div className="flex flex-col">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Thank You
                  </h2>
                </div>
                <p>Your Message has been sent.</p>
                <br />
                <div className="flex items-center p-4 md:p-5 border-t border-gray-200 rounded-b dark:border-gray-600">
                  <button
                    data-modal-hide="default-modal"
                    type="button"
                    className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800 w-full"
                    onClick={() => {
                      setShowContactModal(false);
                      setMessageSent(false);
                    }}
                  >
                    Okay
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative bg-white rounded-lg shadow-sm dark:bg-gray-700">
            <div className="justify-between p-4 md:p-5 border-b rounded-t dark:border-gray-600 border-gray-200 flex  text-left">
              <div>
                <div className="flex flex-col">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Contact Seller
                  </h3>
                </div>
                {/* <p>Send the seller your query</p> */}
              </div>
              <button
                type="button"
                className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm w-8 h-8 ms-auto inline-flex justify-center items-center dark:hover:bg-gray-600 dark:hover:text-white"
                data-modal-hide="default-modal"
                onClick={() => setShowContactModal(false)}
              >
                <svg
                  className="w-3 h-3"
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 14 14"
                >
                  <path
                    stroke="currentColor"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"
                  />
                </svg>
                <span className="sr-only">Close modal</span>
              </button>
            </div>
            <div className="p-4 md:p-5 space-y-4">
              <div className="flex flex-col">
                <label>Name</label>
                <input onChange={(e) => setName(e.target.value)} value={name} />
              </div>
              <div className="flex flex-col">
                <label>Phone</label>
                <input
                  onChange={(e) => setPhone(e.target.value)}
                  type="phone"
                  value={phone}
                />
              </div>
              <div className="flex flex-col">
                <label>Email</label>
                <input
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  value={email}
                />
              </div>
              <div className="flex flex-col">
                <label>Note</label>
                <textarea
                  onChange={(e) => setNote(e.target.value)}
                  value={note}
                />
              </div>
            </div>
            <div className="flex items-center p-4 md:p-5 border-t border-gray-200 rounded-b dark:border-gray-600">
              <button
                data-modal-hide="default-modal"
                type="button"
                className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800 w-full"
                onClick={() => sendMessage()}
              >
                Send Message
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default function DealerContact() {
  const [showContactModal, setShowContactModal] = useState(false);

  return (
    <>
      <button onClick={() => setShowContactModal(!showContactModal)}>
        Message Dealer
      </button>
      {/*@ts-ignore*/}
      {showContactModal && (
        <ContactModal
          showContactModal={showContactModal}
          setShowContactModal={setShowContactModal}
        />
      )}
    </>
  );
}
