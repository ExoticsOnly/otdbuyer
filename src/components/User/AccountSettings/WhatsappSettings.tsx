"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { updateWhatsappBusinessNumber, getWhatsappBusinessNumber } from "@/app/actions/user";
import { dispatchNotification } from "@/app/(site)/api";
import Card from "@/components/Common/Dashboard/Card";
import FormButton from "@/components/Common/Dashboard/FormButton";
import Loader from "@/components/Common/Loader";

const WhatsappSettings = () => {
  const { data: session, update } = useSession();
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  // ✅ Fetch current WhatsApp Business Number on mount
  useEffect(() => {
    const fetchWhatsappNumber = async () => {
      setIsFetching(true);
      try {
        const result = await getWhatsappBusinessNumber();
        if (result.success && result.whatsappBusinessNumber) {
          setWhatsappNumber(result.whatsappBusinessNumber);
        }
      } catch (error) {
        console.error("Error fetching WhatsApp Business Number:", error);
      } finally {
        setIsFetching(false);
      }
    };

    fetchWhatsappNumber();
  }, []);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    setIsLoading(true);
    try {
      const result = await updateWhatsappBusinessNumber(whatsappNumber);
      
      if (result.success) {
        // Update session
        await update({
          ...session,
          user: {
            ...session?.user,
            whatsappBusinessNumber: whatsappNumber,
          },
        });

        dispatchNotification({
          message: "WhatsApp Business Number updated successfully!",
          type: "SUCCESS",
        });
      } else {
        dispatchNotification({
          message: result.error || "Failed to update WhatsApp Business Number",
          type: "ERROR",
        });
      }
    } catch (error) {
      console.error("Error updating WhatsApp Business Number:", error);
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
          WhatsApp Business Settings
        </h3>

        <form onSubmit={handleSave} className='space-y-5.5'>
          {/* WhatsApp Business Number Input */}
          <div>
            <label className='mb-3 block font-satoshi text-base font-medium text-dark dark:text-white'>
              WhatsApp Business Number
            </label>
            <input
              type="tel"
              name="whatsappNumber"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="Enter phone number (e.g., 19876543210)"
              className='w-full rounded-[10px] border border-stroke bg-gray-2 px-5.5 py-3.5 font-satoshi text-base font-medium text-dark outline-none transition placeholder:text-dark-5 focus:border-primary disabled:cursor-not-allowed disabled:bg-gray-2 disabled:text-dark-5 dark:border-stroke-dark dark:bg-white/5 dark:text-white dark:placeholder:text-dark-6 dark:focus:border-primary'
            />
            <p className="mt-3 font-satoshi text-sm text-dark-5 dark:text-dark-6">
              Enter your WhatsApp Business number in international format without + or spaces (e.g., 19876543210 for +1 987-654-3210)
            </p>
            {whatsappNumber && (
              <p className="mt-2 font-satoshi text-sm text-primary">
                Preview: https://wa.me/{whatsappNumber}
              </p>
            )}
          </div>

          {/* Info Box */}
          <div className="rounded-[10px] bg-green-500/10 p-5 dark:bg-green-500/20">
            <h4 className="mb-3 font-satoshi text-base font-semibold text-dark dark:text-white">
              How to format your WhatsApp number:
            </h4>
            <ol className="list-decimal list-inside space-y-2 font-satoshi text-sm text-dark-5 dark:text-dark-6">
              <li>Start with your country code (e.g., 1 for USA, 91 for India)</li>
              <li>Add your phone number without any spaces or special characters</li>
              <li>Example: +1 987-654-3210 becomes 19876543210</li>
              <li>Example: +91 98765 43210 becomes 919876543210</li>
            </ol>
          </div>

          {/* WhatsApp Icon Preview */}
          {whatsappNumber && (
            <div className="rounded-[10px] border border-stroke bg-gray-2 p-5 dark:border-stroke-dark dark:bg-white/5">
              <p className="mb-3 font-satoshi text-sm font-medium text-dark dark:text-white">
                Button Preview:
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#25D366] hover:bg-[#20BA5A] flex items-center justify-center transition-all">
                  <svg className="w-5 h-5 text-white fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                  </svg>
                </div>
                <span className="font-satoshi text-sm text-dark-5 dark:text-dark-6">
                  This button will appear on your listings
                </span>
              </div>
            </div>
          )}

          {/* Save Button */}
          <FormButton disabled={!whatsappNumber || isLoading}>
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

export default WhatsappSettings;
