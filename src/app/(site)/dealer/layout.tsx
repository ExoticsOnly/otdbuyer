"use client";
import { useState } from "react";
import Sidebar from "@/components/Common/Dashboard/Sidebar";

import { dealerMenuData, userMenuData } from "@/staticData/sidebarData";
import { Provider } from "react-redux";

import store from "../../redux/store";
import { useSession } from "next-auth/react";
import Header from "@/components/Header";

const AdminLayout = ({ children }: { children: React.ReactNode }) => {
    const [openSidebar, setOpenSidebar] = useState(false);
    const { data: session } = useSession();

    const ROLE = session?.user?.role;

    return (
        <>
            <Provider store={store}>
                <main className='min-h-screen bg-gray-2 dark:bg-[#191919]'>
                    <Header />
                    {/* <aside
                        className={`fixed left-0 top-0 z-[999] h-screen w-[290px] overflow-y-auto bg-white dark:bg-[#282828] border-r dark:border-[#424242] duration-300 ${openSidebar ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
                            }`}
                    >
                        <Sidebar sidebarData={ROLE === "USER" ? userMenuData : dealerMenuData} />
                    </aside> */}
                    {/* <div
                        onClick={() => setOpenSidebar(false)}
                        className={`fixed inset-0 z-[99] h-screen w-full bg-dark/80 lg:hidden ${openSidebar ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
                            }`}
                    ></div> */}
                    {/* <section className='lg:ml-[290px] dark:bg-[#191919] min-h-screen'> */}
                        {/* <Header openSidebar={openSidebar} setOpenSidebar={setOpenSidebar} /> */}
                        <div className='px-5 md:px-10 dark:bg-[#191919] pt-20 pb-15'>{children}</div>
                    {/* </section> */}
                </main>
            </Provider>
        </>
    );
};

export default AdminLayout;
