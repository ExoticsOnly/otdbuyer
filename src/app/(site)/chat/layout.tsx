import Header from "@/components/Header";

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="">
      <Header />
      <div className="pt-20">
      {children}

        </div>
    </div>
  );
}
