"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { updateFacebookPageId, getFacebookPageId } from "@/app/actions/user";
import { dispatchNotification } from "@/app/(site)/api";
import Card from "@/components/Common/Dashboard/Card";
import FormButton from "@/components/Common/Dashboard/FormButton";
import Loader from "@/components/Common/Loader";

const FacebookSettings = () => {
  const { data: session, update } = useSession();
  const [facebookPageId, setFacebookPageId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  // ✅ Fetch current Facebook Page ID on mount
  useEffect(() => {
    const fetchFacebookPageId = async () => {
      setIsFetching(true);
      try {
        const result = await getFacebookPageId();
        if (result.success && result.facebookPageId) {
          setFacebookPageId(result.facebookPageId);
        }
      } catch (error) {
        console.error("Error fetching Facebook Page ID:", error);
      } finally {
        setIsFetching(false);
      }
    };

    fetchFacebookPageId();
  }, []);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    setIsLoading(true);
    try {
      const result = await updateFacebookPageId(facebookPageId);
      
      if (result.success) {
        // Update session
        await update({
          ...session,
          user: {
            ...session?.user,
            facebookPageId: facebookPageId,
          },
        });

        dispatchNotification({
          message: "Facebook Page ID updated successfully!",
          type: "SUCCESS",
        });
      } else {
        dispatchNotification({
          message: result.error || "Failed to update Facebook Page ID",
          type: "ERROR",
        });
      }
    } catch (error) {
      console.error("Error updating Facebook Page ID:", error);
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
          Facebook Messenger Settings
        </h3>

        <form onSubmit={handleSave} className='space-y-5.5'>
          {/* Facebook Page ID Input */}
          <div>
            <label className='mb-3 block font-satoshi text-base font-medium text-dark dark:text-white'>
              Facebook Page ID
            </label>
            <input
              type="text"
              name="facebookPageId"
              value={facebookPageId}
              onChange={(e) => setFacebookPageId(e.target.value)}
              placeholder="Enter your Facebook Page ID or username"
              className='w-full rounded-[10px] border border-stroke bg-gray-2 px-5.5 py-3.5 font-satoshi text-base font-medium text-dark outline-none transition placeholder:text-dark-5 focus:border-primary disabled:cursor-not-allowed disabled:bg-gray-2 disabled:text-dark-5 dark:border-stroke-dark dark:bg-white/5 dark:text-white dark:placeholder:text-dark-6 dark:focus:border-primary'
            />
            <p className="mt-3 font-satoshi text-sm text-dark-5 dark:text-dark-6">
              Enter your Facebook Page username (e.g., "yourpage") or Page ID. This will be used for the Messenger button on your listings.
            </p>
            {facebookPageId && (
              <p className="mt-2 font-satoshi text-sm text-primary">
                Preview: https://m.me/{facebookPageId}
              </p>
            )}
          </div>

          {/* Info Box */}
          <div className="rounded-[10px] bg-primary/10 p-5 dark:bg-primary/20">
            <h4 className="mb-3 font-satoshi text-base font-semibold text-dark dark:text-white">
              How to find your Facebook Page ID:
            </h4>
            <ol className="list-decimal list-inside space-y-2 font-satoshi text-sm text-dark-5 dark:text-dark-6">
              <li>Go to your Facebook Business Page</li>
              <li>Click on "About" in the left menu</li>
              <li>Scroll down to find your Page ID or username</li>
              <li>Copy the username (preferred) or Page ID</li>
            </ol>
          </div>

          {/* Messenger Icon Preview */}
          {facebookPageId && (
            <div className="rounded-[10px] border border-stroke bg-gray-2 p-5 dark:border-stroke-dark dark:bg-white/5">
              <p className="mb-3 font-satoshi text-sm font-medium text-dark dark:text-white">
                Button Preview:
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#0084FF] hover:bg-[#006BD6] flex items-center justify-center transition-all">
                  <svg className="w-5 h-5 text-white fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C6.5 2 2 6.14 2 11.25c0 2.88 1.42 5.45 3.65 7.15V22l3.45-1.89c.92.25 1.89.39 2.9.39 5.5 0 10-4.14 10-9.25S17.5 2 12 2zm1.03 12.41l-2.49-2.65-4.87 2.65 5.36-5.69 2.55 2.65 4.81-2.65-5.36 5.69z"/>
                  </svg>
                </div>
                <span className="font-satoshi text-sm text-dark-5 dark:text-dark-6">
                  This button will appear on your listings
                </span>
              </div>
            </div>
          )}

          {/* Save Button */}
          <FormButton disabled={!facebookPageId || isLoading}>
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

export default FacebookSettings;
