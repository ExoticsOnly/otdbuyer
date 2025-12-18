import { FastPassProvider } from "@/app/context/FastPassContext";
import Header from "@/components/Header";

export default function FindYourCarLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <FastPassProvider>
    <div className="dark:bg-[#1F1F1F]">
      <Header />
      {children}
    </div>
      </FastPassProvider>
  );
}
