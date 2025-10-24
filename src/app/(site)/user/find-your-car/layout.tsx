import Header from "@/components/Common/Dashboard/Header/index";

export default function FindYourCarLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div>
      {/* <Header /> */}
      {children}
    </div>
  );
}
