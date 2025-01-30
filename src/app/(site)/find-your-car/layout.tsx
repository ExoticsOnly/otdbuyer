import Header from "@/components/Common/Dashboard/Header/index";
import Sidebar from "@/components/FindCar/Sidebar";

export default function FindYourCarLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div>
      <Header />
      <div className="flex">
        <Sidebar />
        {children}
      </div>
    </div>
  );
}
