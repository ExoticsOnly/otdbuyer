export default function ModalCloseButton({ closeModal }: any) {
  return (
    <button
      onClick={() => closeModal(false)}
      aria-label="Close"
      style={{ zIndex: 999999 }}
      className="
        absolute right-4 top-4
        flex h-9 w-9 items-center justify-center
        rounded-full
		bg-gray-300
		hover:bg-gray-400
        dark:bg-[#282828] text-white
        shadow-md
        dark:hover:bg-[#3a3a3a]
        transition
      "
    >
      <span className="text-base font-semibold leading-none">×</span>
    </button>
  );
}
