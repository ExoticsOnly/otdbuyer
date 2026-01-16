import Header from "@/components/Header";

export default function Demo({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="dark:bg-background min-h-screen">
      <Header />
      <div className="pt-20">
      {children}

        </div>
    </div>
  );
}
