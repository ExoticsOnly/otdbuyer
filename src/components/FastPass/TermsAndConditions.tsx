// components/FastPass/TermsAndConditions.tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { X } from "lucide-react";
import { useFastPass } from "@/app/context/FastPassContext";

interface FastPassStep1Props {
    isOpen: boolean;
    onClose: () => void;
}

export default function TermsAndConditions({ isOpen, onClose }: FastPassStep1Props) {
    const { formData, updateFormData, setCurrentStep } = useFastPass();
    const [isChecked, setIsChecked] = useState(formData.termsAccepted);

    const handleNext = () => {
        updateFormData({ termsAccepted: isChecked });
        setCurrentStep(2); // Move to next step
    };

    const handleBack = () => {
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose} modal={true}>
            <DialogContent className="max-w-[670px] p-0 gap-0 bg-white dark:bg-slate-900 border border-[#E2E2E2] dark:border-slate-700 max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <DialogHeader className="px-8 pt-6 pb-0">
                    <div className="flex flex-row justify-between items-start gap-2">
                        <div className="flex flex-col items-start gap-0.5">
                            <DialogTitle className="text-[28px] font-bold leading-10 tracking-[-0.5px] text-[#2E2E2E] dark:text-slate-50">
                                Fast Pass
                            </DialogTitle>
                            <DialogDescription className="text-lg font-normal leading-7 tracking-[-0.2px] text-[#2E2E2E] dark:text-slate-400 opacity-80">
                                Lorem Ipsme
                            </DialogDescription>
                        </div>
                        <button
                            onClick={onClose}
                            className="w-6 h-6 flex items-center justify-center hover:opacity-70 transition-opacity"
                        >
                            <X className="w-6 h-6 text-[#1C274C] dark:text-slate-400" />
                        </button>
                    </div>
                </DialogHeader>

                {/* Scrollable Content */}
                <div className="px-8 py-10 flex flex-col gap-10 overflow-y-auto flex-1">
                    {/* Terms Section */}
                    <div className="flex flex-col gap-4">
                        <h3 className="text-[28px] font-bold leading-10 tracking-[-0.5px] text-[#424242] dark:text-slate-50">
                            Terms & Condition
                        </h3>

                        <div className="flex flex-col gap-4 text-base font-medium leading-6 tracking-[-0.2px] text-[#B1B1B1] dark:text-slate-400">
                            <p>
                                Fermentum lectus tellus velit in egestas et elementum amet cras. Mi sit elementum
                                pellentesque turpis feugiat elit turpis. Suscipit orci sed non arcu mattis quis. Faucibus
                                nascetur tortor diam nulla at blandit vestibulum ac. Egestas sed sed amet massa. Tempor et a
                                mi eget massa maecenas in sit faucibus. Cras amet blandit tellus dui urna orci. Vitae imperdiet
                                parturient tincidunt in proin fringilla et tempus. Sagittis dis suscipit tristique id pulvinar
                                mollis. Quam convallis sodales sapien faucibus viverra integer amet curabitur tristique. Lacus
                                egestas urna metus urna. Magna tellus urna tincidunt fringilla amet quam nunc adipiscing.
                            </p>

                            <p>
                                Nunc ultricies netus pretium integer proin enim in orci ut. Magna viverra sem elit tellus.
                                Nisl lacus pharetra justo vehicula tristique. Leo condimentum enim placerat sagittis vulputate
                                ornare commodo. Duis auctor vitae semper sapien nec amet in augue. Commodo commodo feugiat
                                suscipit odio fusce sed. Iaculis montes scelerisque ac cras risus hac odio. Viverra bibendum
                                integer ut non scelerisque orci. Quam viverra tellus ornare posuere quis volutpat metus. Donec
                                fermentum sollicitudin consequat pharetra. Est bibendum pretium ut dolor. Nunc urna fermentum arcu
                                elementum consectetur faucibus cum vulputate enim. Fames consequat sed diam fames gravida amet neque
                                tempor tortor. Sem praesent id scelerisque egestas pretium condimentum etiam sollicitudin ultrices.
                            </p>

                            <p>
                                Sed aliquet egestas morbi vitae leo suspendisse tempus gravida tellus. Nec sollicitudin sed volutpat
                                ultricies facilisis. Venenatis amet eget vivamus elementum lacus adipiscing vulputate tristique.
                                Bibendum ut sed ultrices dictum velit sed faucibus. Maecenas sed nam ut hac consequat eu. Enim
                                interdum scelerisque senectus sed. Sit eu mattis dictumst ut posuere nec ac libero.
                            </p>

                            <p>
                                Morbi lacus facilisis praesent sapien pulvinar. Leo aliquet sed nulla semper. Sollicitudin tortor
                                convallis lacus ipsum elementum egestas fringilla vitae egestas. Commodo viverra auctor odio
                                tincidunt nunc sit est vestibulum. Bibendum duis in nisl neque enim sit.
                            </p>
                        </div>
                    </div>

                    {/* Checkbox */}
                    <div className="flex items-start gap-3">
                        <div className="relative w-6 h-6 flex-shrink-0 mt-0.5">
                            <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={(e) => setIsChecked(e.target.checked)}
                                className="sr-only peer"
                                id="terms-checkbox"
                            />
                            <label
                                htmlFor="terms-checkbox"
                                className={`w-6 h-6 rounded-md flex items-center justify-center cursor-pointer transition-all ${isChecked
                                        ? "bg-[#008CFF] border-[#008CFF]"
                                        : "border-2 border-[#B1B1B1] dark:border-slate-600 bg-transparent"
                                    }`}
                            >
                                {isChecked && (
                                    <svg
                                        width="16"
                                        height="16"
                                        viewBox="0 0 12 12"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path
                                            d="M2 6L5 9L10 3"
                                            stroke="white"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                )}
                            </label>
                        </div>
                        <label
                            htmlFor="terms-checkbox"
                            className="text-base font-medium leading-6 tracking-[-0.2px] text-[#737373] dark:text-slate-400 cursor-pointer flex-1"
                        >
                            By proceeding, you agree to the platform's Terms of Service and Payment Terms, including
                            the use of Stripe for payment processing.
                        </label>
                    </div>
                </div>

                {/* Footer Buttons */}
                <div className="px-8 pb-8 flex gap-6">
                    <Button
                        onClick={handleBack}
                        variant="outline"
                        className="flex-1 h-12 bg-white dark:bg-slate-800 border border-[#008CFF] dark:border-blue-500 text-[#008CFF] dark:text-blue-400 rounded-[30px] text-base font-medium hover:bg-[#008CFF]/5 dark:hover:bg-blue-500/10"
                    >
                        Back
                    </Button>
                    <Button
                        onClick={handleNext}
                        disabled={!isChecked}
                        className="flex-1 h-12 bg-[#008CFF] hover:bg-[#0077DD] text-white rounded-[30px] text-base font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Accept
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
