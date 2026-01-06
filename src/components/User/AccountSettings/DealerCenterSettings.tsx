"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { updateDealerCenterId, getDealerCenterId } from "@/app/actions/user";
import { dispatchNotification } from "@/app/(site)/api";
import Card from "@/components/Common/Dashboard/Card";
import FormButton from "@/components/Common/Dashboard/FormButton";
import Loader from "@/components/Common/Loader";

const DealerCenterSettings = () => {
  const { data: session, update } = useSession();
  const [dealerCenterId, setDealerCenterId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  // ✅ Fetch current DealerCenter ID on mount
  useEffect(() => {
    const fetchDealerCenterId = async () => {
      setIsFetching(true);
      try {
        const result = await getDealerCenterId();
        if (result.success && result.dealerCenterId) {
          setDealerCenterId(result.dealerCenterId);
        }
      } catch (error) {
        console.error("Error fetching DealerCenter ID:", error);
      } finally {
        setIsFetching(false);
      }
    };

    fetchDealerCenterId();
  }, []);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    setIsLoading(true);
    try {
      const result = await updateDealerCenterId(dealerCenterId);
      
      if (result.success) {
        // Update session
        await update({
          ...session,
          user: {
            ...session?.user,
            dealerCenterId: dealerCenterId,
          },
        });

        dispatchNotification({
          message: "DealerCenter ID updated successfully!",
          type: "SUCCESS",
        });
      } else {
        dispatchNotification({
          message: result.error || "Failed to update DealerCenter ID",
          type: "ERROR",
        });
      }
    } catch (error) {
      console.error("Error updating DealerCenter ID:", error);
      dispatchNotification({
        message: "An error occurred while updating",
        type: "ERROR",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) {
    return (
      <div className='w-full max-w-[525px]'>
        <Card>
          <div className="flex items-center justify-center py-8">
            <Loader style='border-dark dark:border-white' />
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className='w-full max-w-[525px]'>
      <Card>
        <h3 className='mb-9 font-satoshi text-custom-2xl font-bold tracking-[-.5px] text-dark dark:text-white'>
          DealerCenter Integration
        </h3>

        <form onSubmit={handleSave} className='space-y-5.5'>
          {/* DealerCenter ID Input */}
          <div>
            <label className='mb-3 block font-satoshi text-base font-medium text-dark dark:text-white'>
              DealerCenter ID
            </label>
            <input
              type="text"
              name="dealerCenterId"
              value={dealerCenterId}
              onChange={(e) => setDealerCenterId(e.target.value)}
              placeholder="Enter your DealerCenter ID"
              className='w-full rounded-[10px] border border-stroke bg-gray-2 px-5.5 py-3.5 font-satoshi text-base font-medium text-dark outline-none transition placeholder:text-dark-5 focus:border-primary disabled:cursor-not-allowed disabled:bg-gray-2 disabled:text-dark-5 dark:border-stroke-dark dark:bg-white/5 dark:text-white dark:placeholder:text-dark-6 dark:focus:border-primary'
            />
            <p className="mt-3 font-satoshi text-sm text-black dark:text-white">
              Enter your unique DealerCenter ID to sync your inventory automatically.
            </p>
          </div>

          {/* Info Box */}
          <div className="rounded-[10px] bg-primary/10 p-5 dark:bg-primary/20">
            <h4 className="mb-3 font-satoshi text-base font-semibold text-dark dark:text-white">
              About DealerCenter Integration:
            </h4>
            <ul className="list-disc list-inside space-y-2 font-satoshi text-sm text-dark dark:text-white">
              <li>Automatically sync your vehicle inventory</li>
              <li>Real-time updates from your DealerCenter account</li>
              <li>Seamless integration with your existing workflow</li>
              <li>Contact support if you need help finding your ID</li>
            </ul>
          </div>

          {/* Save Button */}
          <FormButton disabled={!dealerCenterId || isLoading}>
            {isLoading ? (
              <>
                Saving <Loader style='border-white' />
              </>
            ) : (
              "Save Changes"
            )}
          </FormButton>
        </form>
      </Card>
    </div>
  );
};

export default DealerCenterSettings;
