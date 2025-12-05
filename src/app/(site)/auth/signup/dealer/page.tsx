"use client";
// import { useEffect, useState } from "react";
// import { useRouter, useSearchParams, usePathname } from "next/navigation";
// import { signOut, useSession } from "next-auth/react";
// import { Check, Circle } from "lucide-react";
// import { cn } from "@/lib/utils";

// import { Button } from "@/components/ui/button";
// import { Card, CardContent } from "@/components/ui/card";
// import Header from "@/components/Header";
// import { getUserCheck } from "./actions";
// import { ILayout } from "./types";
// import { Price } from "@/types/priceItem";
// import CreateAccount from "./CreateAccount";
// import Integrations from "./Integrations";
// import ManagementSoftware from "./ManagementSoftware";
// import Packages from "./Packages";
// import PaymentMethod from "./PaymentMethod";
// import RegisterDealer from "./RegisterDealer";
// import { useTheme } from "next-themes";
// import { Footer } from "react-day-picker";
// import FooterWrapper from "@/components/Footer/FooterWrapper";
// import ChooseYourPurpose from "../ChooseYourPurpose";
// import { signIn } from "next-auth/react";

// const sidebarData = [
//   {
//     title: "Create Account",
//     subtitle: "Sign up to create your dealer account.",
//   },
//   {
//     title: "Register as a dealer",
//     subtitle: "Join our network and start selling today.",
//   },
//   {
//     title: "Dealer Management Software",
//     subtitle: "Manage your inventory and sales seamlessly.",
//   },
//   {
//     title: "Set Up Integration",
//     subtitle: "Connect your systems for smooth operations.",
//   },
//   {
//     title: "Payment Method",
//     subtitle: "Add your payment method to complete the process.",
//   },
// ];

// const Layout = ({ children, plan, step, setStep }: any) => {
//   const { theme } = useTheme();

//   return (
//     <>
//       <Header />
//       <div
//         className={cn(
//           "min-h-screen p-8 lg:px-60 lg:py-8 flex mb-20 mt-20",
//           theme === "dark" ? "bg-background" : "bg-[#F7F7F7]"
//         )}
//       >
//         <div className="w-full flex gap-6">
//           {/* Sidebar */}
//           <div className="w-96 flex-shrink-0 self-start sticky top-28">
//             <Card
//               className={cn(
//                 "p-6 border-none rounded-2xl",
//                 theme === "dark" ? "bg-card" : "bg-white"
//               )}
//             >
//               <div className="space-y-6 relative">
//                 {sidebarData.map(({ title, subtitle }, idx) => (
//                   <div key={idx} className="relative">
//                     {/* Connector Line */}
//                     {idx < sidebarData.length - 1 && (
//                       <div
//                         className={cn(
//                           "absolute left-2.5 top-10 w-0.5 h-16",
//                           theme === "dark" ? "bg-[#008CFF]" : "bg-[#008CFF]"
//                         )}
//                       />
//                     )}

//                     <div
//                       onClick={() => step > idx + 1 && setStep(idx + 1)}
//                       className={cn(
//                         "flex gap-3 relative z-10",
//                         step > idx + 1 && "cursor-pointer"
//                       )}
//                     >
//                       <div className="flex-shrink-0 mt-1">
//                         {step > idx + 1 ? (
//                           <Check className="w-5 h-5 text-[#008CFF]" />
//                         ) : (
//                           <Circle
//                             className={cn(
//                               "w-5 h-5",
//                               step >= idx + 1
//                                 ? "text-[#008CFF] fill-[#008CFF]"
//                                 : theme === "dark"
//                                   ? "text-muted-foreground"
//                                   : "text-gray-300"
//                             )}
//                           />
//                         )}
//                       </div>
//                       <div>
//                         <p
//                           className={cn(
//                             "font-bold text-sm",
//                             step >= idx + 1
//                               ? "text-[#008CFF]"
//                               : theme === "dark"
//                                 ? "text-muted-foreground"
//                                 : "text-[#737373]"
//                           )}
//                         >
//                           {title}
//                         </p>
//                         <p
//                           className={cn(
//                             "text-sm",
//                             theme === "dark"
//                               ? "text-muted-foreground"
//                               : "text-[#737373]"
//                           )}
//                         >
//                           {subtitle}
//                         </p>
//                       </div>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </Card>
//           </div>

//           {/* Main Content */}
//           <div className="flex-1 space-y-4">
//             {/* Pricing Card */}
//             <Card
//               className={cn(
//                 "p-6 border-none rounded-2xl",
//                 theme === "dark" ? "bg-card" : "bg-white"
//               )}
//             >
//               <div className="flex items-center justify-between">
//                 <div>
//                   <p
//                     className={cn(
//                       "text-sm",
//                       theme === "dark"
//                         ? "text-muted-foreground"
//                         : "text-[#737373]"
//                     )}
//                   >
//                     Car Listing {plan?.nickname}
//                   </p>
//                   <p
//                     className={cn(
//                       "text-lg font-bold",
//                       theme === "dark" ? "text-foreground" : "text-[#424242]"
//                     )}
//                   >
//                     ${plan?.unit_amount}.00{" "}
//                     <span className="text-sm font-normal">/monthly</span>
//                   </p>
//                 </div>
//                 <Button
//                   onClick={() => setStep(2)}
//                   className="bg-[#008CFF] hover:bg-[#0077d9] text-white rounded-full"
//                 >
//                   Change Plan
//                 </Button>
//               </div>
//             </Card>

//             {/* Content Card */}
//             <Card
//               className={cn(
//                 "p-6 border-none rounded-2xl",
//                 theme === "dark" ? "bg-card" : "bg-white"
//               )}
//             >
//               {children}
//             </Card>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// };

const Signup = () => {
  // const router = useRouter();
  // const pathname = usePathname();
  // const searchParams = useSearchParams();
  // const { data: session, update } = useSession();

  // // Get step from URL, default to 0
  // const step = parseInt(searchParams.get("step") || "0", 10);

  // const [plan, setPlan] = useState<any>();
  // const [password, setPassword] = useState("");
  // const [firstName, setFirstName] = useState("");
  // const [lastName, setLastName] = useState("");
  // const [purpose, setPurpose] = useState<"sell" | "buy" | "dealer">();


  // // Function to update step in URL
  // const setStep = (newStep: number) => {
  //   const params = new URLSearchParams(searchParams.toString());
  //   params.set("step", newStep.toString());
  //   router.push(`${pathname}?${params.toString()}`, { scroll: false });
  // };


  // useEffect(() => {
  //   if (plan) {
  //     (async () => {
  //       // const auth = await getUserCheck();

  //       if (session?.user) {
  //         setStep(3);
  //       } else {
  //         setStep(2);
  //       }
  //     })();
  //   }
  // }, [plan]);

  // const onChoose = async (purpose: "sell" | "buy" | "dealer") => {
  //   console.log("Chosen Purpose:", purpose);

  //   try {
  //     // Get email from session
  //     const email = session?.user?.email;

  //     if (!email) {
  //       console.error("No email found in session");
  //       return;
  //     }

  //     // Determine role based on purpose
  //     const role = purpose === "dealer" ? "DEALER" : "USER";

  //     if (role !== "DEALER") {

  //       // Call the update role API
  //       const response = await fetch("/api/v1/update-user-role", {
  //         method: "POST",
  //         headers: {
  //           "Content-Type": "application/json",
  //         },
  //         body: JSON.stringify({
  //           email,
  //           role,
  //         }),
  //       });

  //       if (!response.ok) {
  //         const error = await response.json();
  //         console.error("Failed to update role:", error.message);
  //         return;
  //       }

  //       const data = await response.json();
  //       console.log("Role updated successfully:", data);

  //     }



  //     // Navigate based on purpose
  //     if (purpose === "dealer") {
  //       // Update session and continue dealer flow
  //       await update();
  //       setPurpose(purpose);
  //       setStep(2);
  //     } else {
  //       // Use fetchSession provider to refresh the session without password
  //       await signIn("fetchSession", {
  //         email: email,
  //         redirect: false,
  //       });

  //       // Small delay to ensure session is refreshed
  //       await new Promise(resolve => setTimeout(resolve, 500));

  //       // Now redirect
  //       if(purpose === "sell") {
  //         window.location.href = "/sell-your-car?page=1";
  //       } else {
  //       window.location.href = "/find-your-car?page=1";
  //       }
  //     }
  //   } catch (error) {
  //     console.error("Error updating role:", error);
  //   }
  // };



  return (
    <>
      {/* {step === 0 && (
        <CreateAccount
          {...{
            setStep,
            password,
            setPassword,
            firstName,
            setFirstName,
            lastName,
            setLastName,
          }}
        />
      )}

      {step === 1 && <ChooseYourPurpose {...{ setStep, onChoose }} />}
      {step === 2 && <Packages {...{ setPlan, setStep }} />}
      {step > 2 && (
        <Layout {...{ plan, step, setStep }}>
          {step === 3 && <RegisterDealer {...{ setStep }} />}
          {step === 4 && <ManagementSoftware {...{ setStep }} />}
          {step === 5 && <Integrations {...{ setStep }} />}
          {step === 6 && <PaymentMethod {...{ plan }} />}
        </Layout>
      )}
      <FooterWrapper /> */}
    </>
  );
};

export default Signup;
