// components/FastPass/FastPassStep3.tsx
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
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { useFastPass } from "@/app/context/FastPassContext";
import Image from "next/image";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";

interface FastPassStep3Props {
    isOpen: boolean;
    onClose: () => void;
    vehicleData?: {
        year: string;
        make: string;
        model: string;
        trim?: string;
        engine?: string;
        image?: string;
    };
}

const timeSlots = [
    "10:00 AM",
    "11:00 AM",
    "12:00 PM",
    "3:00 PM",
    "4:00 PM",
    "5:00 PM",
];

export default function FastPassStep3({ isOpen, onClose, vehicleData }: FastPassStep3Props) {
    const { formData, updateFormData, setCurrentStep } = useFastPass();

    // Sub-step tracking (3a, 3b, 3c)
    const [subStep, setSubStep] = useState<'3a' | '3b' | '3c'>('3a');

    const [hopeToPurchase, setHopeToPurchase] = useState<'yes' | 'no' | ''>(formData.hopeToPurchase);
    const [selectedDate, setSelectedDate] = useState<Date | null>(formData.selectedDate);
    const [selectedTime, setSelectedTime] = useState(formData.selectedTime);
    const [paymentMethod, setPaymentMethod] = useState<'cash' | 'finance' | ''>(formData.paymentMethod);
    const [hasPreapprovedCheck, setHasPreapprovedCheck] = useState<'yes' | 'no' | ''>(formData.hasPreapprovedCheck);

    const handleNext = () => {
        // From sub-step 3a
        if (subStep === '3a') {
            updateFormData({
                hopeToPurchase,
                selectedDate,
                selectedTime,
            });

            // If user selected "Yes", go to payment method question (3b)
            if (hopeToPurchase === 'yes') {
                setSubStep('3b');
            } else {
                // If user selected "No", skip to next main step
                setCurrentStep(4);
            }
        }
        // From sub-step 3b
        else if (subStep === '3b') {
            updateFormData({
                paymentMethod,
            });

            // If user selected "Cash/Check", go to preapproved check question (3c)
            if (paymentMethod === 'cash') {
                setSubStep('3c');
            } else {
                // If user selected "Finance", skip to next main step
                setCurrentStep(4);
            }
        }
        // From sub-step 3c
        else if (subStep === '3c') {
            updateFormData({
                hasPreapprovedCheck,
            });
            // Go to next main step
            setCurrentStep(4);
        }
    };

    const handleBack = () => {
        // From sub-step 3c, go back to 3b
        if (subStep === '3c') {
            setSubStep('3b');
        }
        // From sub-step 3b, go back to 3a
        else if (subStep === '3b') {
            setSubStep('3a');
        }
        // From sub-step 3a, go back to main step 2
        else {
            updateFormData({
                hopeToPurchase,
                selectedDate,
                selectedTime,
                paymentMethod,
                hasPreapprovedCheck,
            });
            setCurrentStep(2);
        }
    };

    // Form validation for each sub-step
    const isFormValid = () => {
        if (subStep === '3a') {
            return hopeToPurchase !== '' && selectedDate !== null && selectedTime !== '';
        } else if (subStep === '3b') {
            return paymentMethod !== '';
        } else if (subStep === '3c') {
            return hasPreapprovedCheck !== '';
        }
        return false;
    };

    // Check if we should show payment method question
    const shouldShowPaymentMethod = hopeToPurchase === 'yes' && (subStep === '3b' || subStep === '3c');

    // Check if we should show preapproved check question
    const shouldShowPreapprovedCheck = hopeToPurchase === 'yes' && paymentMethod === 'cash' && subStep === '3c';

    return (
        <Dialog open={isOpen} onOpenChange={onClose} modal={true}>
            <DialogContent
                className={[
                    // Fit viewport on mobile
                    "w-[95vw] sm:w-full max-w-[670px]",
                    // Keep modal inside screen and scroll content inside
                    "max-h-[90dvh] overflow-hidden",
                    // Prevent accidental horizontal scroll from inner flex rows
                    "overflow-x-hidden",
                    // Layout
                    "p-0 gap-0 bg-white dark:bg-slate-900 border border-[#E2E2E2] dark:border-slate-700 flex flex-col",
                ].join(" ")}
            >
                {/* Header (shorter) */}
                <DialogHeader className="px-4 sm:px-8 pt-3 pb-2">
                    <div className="flex flex-row justify-between items-start gap-2 min-w-0">
                        <div className="flex flex-col items-start gap-0.5 min-w-0">
                            <DialogTitle className="text-[24px] sm:text-[28px] font-bold leading-9 sm:leading-10 tracking-[-0.5px] text-[#2E2E2E] dark:text-slate-50">
                                Fast Pass
                            </DialogTitle>
                            <DialogDescription className="text-base sm:text-lg font-normal leading-6 sm:leading-7 tracking-[-0.2px] text-[#2E2E2E] dark:text-slate-400 opacity-80">
                                Lorem Ipsme
                            </DialogDescription>
                        </div>

                        <button
                            onClick={onClose}
                            className="w-6 h-6 flex items-center justify-center hover:opacity-70 transition-opacity flex-shrink-0"
                            aria-label="Close"
                            type="button"
                        >
                            <X className="w-6 h-6 text-[#1C274C] dark:text-slate-400" />
                        </button>
                    </div>
                </DialogHeader>

                {/* Content - Scrollable */}
                <div className="px-4 sm:px-8 flex flex-col gap-6 overflow-y-scroll flex-1 min-w-0 [scrollbar-gutter:stable]">
                    {/* Divider */}
                    <div className="w-full h-px bg-[#E8E8E8] dark:bg-slate-700" />

                    {/* Vehicle Info */}
                    <div className="flex flex-col sm:flex-row items-center gap-8">
                        <div className="w-[216px] h-[99px] bg-white dark:bg-slate-800 rounded-lg flex items-center justify-center overflow-hidden">
                            {vehicleData?.image ? (
                                <Image
                                    src={vehicleData.image}
                                    alt={`${vehicleData.year} ${vehicleData.make} ${vehicleData.model}`}
                                    width={216}
                                    height={82}
                                    className="object-contain"
                                />
                            ) : (
                                <div className="w-full h-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                                    <span className="text-slate-400 text-sm">No image</span>
                                </div>
                            )}
                        </div>

                        <div className="flex-1 flex flex-col gap-0.5">
                            <h3 className="text-2xl font-medium leading-[30px] tracking-[-0.5px] text-[#424242] dark:text-slate-50">
                                {vehicleData?.year} {vehicleData?.make} {vehicleData?.model}
                            </h3>
                            {vehicleData?.trim && (
                                <p className="text-lg font-normal leading-7 tracking-[-0.2px] text-[#424242] dark:text-slate-400">
                                    {vehicleData.trim}
                                </p>
                            )}
                            {vehicleData?.engine && (
                                <p className="text-lg font-normal leading-7 tracking-[-0.2px] text-[#424242] dark:text-slate-400">
                                    {vehicleData.engine}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="w-full h-px bg-[#E8E8E8] dark:bg-slate-700" />

                    {/* Hope to Purchase Question - Always visible */}
                    <div className="flex flex-col gap-2">
                        <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                            Do you hope to purchase during your appointment
                        </label>
                        <div className="flex items-center gap-6">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="radio"
                                    name="purchase"
                                    checked={hopeToPurchase === 'yes'}
                                    onChange={() => setHopeToPurchase('yes')}
                                    className="sr-only"
                                />
                                <span
                                    className={`w-6 h-6 rounded-full flex items-center justify-center transition-all shrink-0 ${hopeToPurchase === 'yes'
                                        ? "bg-[#008CFF]"
                                        : "border border-[#D1D5DB] bg-[#F7F7F7] dark:bg-slate-800 dark:border-slate-600"
                                        }`}
                                >
                                    {hopeToPurchase === 'yes' && (
                                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                            <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    )}
                                </span>
                                <span className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                    Yes
                                </span>
                            </label>

                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="radio"
                                    name="purchase"
                                    checked={hopeToPurchase === 'no'}
                                    onChange={() => setHopeToPurchase('no')}
                                    className="sr-only"
                                />
                                <span
                                    className={`w-6 h-6 rounded-full flex items-center justify-center transition-all shrink-0 ${hopeToPurchase === 'no'
                                        ? "bg-[#008CFF]"
                                        : "border border-[#D1D5DB] bg-[#F7F7F7] dark:bg-slate-800 dark:border-slate-600"
                                        }`}
                                >
                                    {hopeToPurchase === 'no' && (
                                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                            <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    )}
                                </span>
                                <span className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                    No just test drive and see
                                </span>
                            </label>
                        </div>
                    </div>

                    {/* Show Calendar and Time only in sub-step 3a */}
                    {subStep === '3a' && (
                        <>
                            {/* Calendar Section */}
                            <div className="flex flex-col gap-2">
                                <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                    Select Date
                                </label>
                                <div className="calendar-wrapper">
                                    <style jsx global>{`
  .calendar-wrapper .react-calendar {
    width: 100%;
    border: 1px solid #ECECEC;
    border-radius: 4px;
    background: #FFFFFF;
    font-family: 'SF Pro Display', system-ui, sans-serif;
    padding: 8px 12px;
  }
  .dark .calendar-wrapper .react-calendar {
    background: #1e293b;
    border-color: #334155;
  }
  .react-calendar__navigation {
    display: flex;
    height: 24px;
    margin-bottom: 8px;
    align-items: center;
  }
  .react-calendar__navigation button {
    min-width: 24px;
    height: 24px;
    background: none;
    border: none;
    padding: 0;
    color: #008CFF;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .react-calendar__navigation button:disabled {
    opacity: 0.3;
  }
  .dark .react-calendar__navigation button {
    color: #0ea5e9;
  }
  .react-calendar__navigation__label {
    flex-grow: 1;
    font-weight: 400;
    font-size: 16px;
    line-height: 21px;
    color: #1A141F;
    pointer-events: none;
    text-align: center;
  }
  .dark .react-calendar__navigation__label {
    color: #e2e8f0;
  }
  .react-calendar__navigation__arrow {
    font-size: 16px;
  }
  .react-calendar__month-view__weekdays {
    text-align: center;
    font-weight: 400;
    font-size: 14px;
    line-height: 21px;
    color: #919191;
    margin-bottom: 4px;
  }
  .react-calendar__month-view__weekdays__weekday {
    padding: 2px 0;
    text-transform: capitalize;
  }
  .react-calendar__month-view__weekdays__weekday abbr {
    text-decoration: none;
  }
  .react-calendar__month-view__days {
    display: grid !important;
    grid-template-columns: repeat(7, 1fr);
    gap: 2px;
  }
  .react-calendar__tile {
    max-width: 100%;
    height: 31px;
    background: none;
    border: none;
    padding: 0;
    margin: 0;
    font-size: 12px;
    line-height: 17px;
    color: #262525;
    border-radius: 3.44px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background 0.2s;
  }
  .dark .react-calendar__tile {
    color: #e2e8f0;
  }
  .react-calendar__month-view__days__day--neighboringMonth {
    color: #C3C3C3 !important;
    background: transparent !important;
  }
  .dark .react-calendar__month-view__days__day--neighboringMonth {
    color: #64748b !important;
    background: transparent !important;
  }
  .react-calendar__tile--active {
    background: #008CFF !important;
    color: white !important;
    font-weight: 400;
  }
  .react-calendar__tile:enabled:hover:not(.react-calendar__tile--active) {
    background: #f0f0f0;
  }
  .dark .react-calendar__tile:enabled:hover:not(.react-calendar__tile--active) {
    background: #374151;
  }
  .react-calendar__tile--now {
    background: transparent;
  }
  .react-calendar__tile:disabled {
    background: transparent !important;
    color: #C3C3C3 !important;
    cursor: not-allowed;
  }
  .dark .react-calendar__tile:disabled {
    background: transparent !important;
    color: #475569 !important;
  }
  .react-calendar abbr {
    text-decoration: none;
  }
`}</style>

                                    <Calendar
                                        onChange={(date) => setSelectedDate(date as Date)}
                                        value={selectedDate}
                                        minDate={new Date()}
                                        prevLabel={<ChevronLeft className="w-3 h-3" />}
                                        nextLabel={<ChevronRight className="w-3 h-3" />}
                                        formatShortWeekday={(locale, date) =>
                                            ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'][date.getDay()]
                                        }
                                    />
                                </div>
                            </div>

                            {/* Time Selection */}
                            <div className="flex flex-col gap-2 pb-6">
                                <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                    Time
                                </label>
                                <div className="flex flex-wrap gap-3">
                                    {timeSlots.map((time, index) => (
                                        <button
                                            key={`${time}-${index}`}
                                            onClick={() => setSelectedTime(time)}
                                            className={`px-3 py-1 rounded-full text-sm font-normal leading-5 tracking-[-0.1px] transition-all ${selectedTime === time
                                                ? "bg-[#008CFF] border border-[#008CFF] text-white font-medium"
                                                : "bg-white dark:bg-slate-800 border border-[#D1D5DB] dark:border-slate-600 text-[#737373] dark:text-slate-400"
                                                }`}
                                        >
                                            {time}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}

                    {/* Sub-step 3b: Payment Method - Only show if "Yes" was selected */}
                    {shouldShowPaymentMethod && (
                        <div className={`flex flex-col gap-2 ${subStep === '3b' ? 'pb-6' : ''}`}>
                            <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                Do you plan to cash/check or Finance
                            </label>
                            <div className="flex items-center gap-6">
                                <label className="flex items-center gap-3 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="payment"
                                        checked={paymentMethod === 'cash'}
                                        onChange={() => setPaymentMethod('cash')}
                                        className="sr-only"
                                    />
                                    <span
                                        className={`w-6 h-6 rounded-full flex items-center justify-center transition-all shrink-0 ${paymentMethod === 'cash'
                                            ? "bg-[#008CFF]"
                                            : "border border-[#D1D5DB] bg-[#F7F7F7] dark:bg-slate-800 dark:border-slate-600"
                                            }`}
                                    >
                                        {paymentMethod === 'cash' && (
                                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                                <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        )}
                                    </span>
                                    <span className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                        Cash/Check
                                    </span>
                                </label>

                                <label className="flex items-center gap-3 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="payment"
                                        checked={paymentMethod === 'finance'}
                                        onChange={() => setPaymentMethod('finance')}
                                        className="sr-only"
                                    />
                                    <span
                                        className={`w-6 h-6 rounded-full flex items-center justify-center transition-all shrink-0 ${paymentMethod === 'finance'
                                            ? "bg-[#008CFF]"
                                            : "border border-[#D1D5DB] bg-[#F7F7F7] dark:bg-slate-800 dark:border-slate-600"
                                            }`}
                                    >
                                        {paymentMethod === 'finance' && (
                                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                                <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        )}
                                    </span>
                                    <span className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                        Finance
                                    </span>
                                </label>
                            </div>
                        </div>
                    )}

                    {/* Sub-step 3c: Preapproved Check - Only show if "Yes" and "Cash/Check" were selected */}
                    {shouldShowPreapprovedCheck && (
                        <div className="flex flex-col gap-2 pb-6">
                            <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                Do you have a preapproved check
                            </label>
                            <div className="flex items-center gap-6">
                                <label className="flex items-center gap-3 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="preapproved"
                                        checked={hasPreapprovedCheck === 'yes'}
                                        onChange={() => setHasPreapprovedCheck('yes')}
                                        className="sr-only"
                                    />
                                    <span
                                        className={`w-6 h-6 rounded-full flex items-center justify-center transition-all shrink-0 ${hasPreapprovedCheck === 'yes'
                                            ? "bg-[#008CFF]"
                                            : "border border-[#D1D5DB] bg-[#F7F7F7] dark:bg-slate-800 dark:border-slate-600"
                                            }`}
                                    >
                                        {hasPreapprovedCheck === 'yes' && (
                                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                                <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        )}
                                    </span>
                                    <span className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                        Yes
                                    </span>
                                </label>

                                <label className="flex items-center gap-3 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="preapproved"
                                        checked={hasPreapprovedCheck === 'no'}
                                        onChange={() => setHasPreapprovedCheck('no')}
                                        className="sr-only"
                                    />
                                    <span
                                        className={`w-6 h-6 rounded-full flex items-center justify-center transition-all shrink-0 ${hasPreapprovedCheck === 'no'
                                            ? "bg-[#008CFF]"
                                            : "border border-[#D1D5DB] bg-[#F7F7F7] dark:bg-slate-800 dark:border-slate-600"
                                            }`}
                                    >
                                        {hasPreapprovedCheck === 'no' && (
                                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                                <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        )}
                                    </span>
                                    <span className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                        No
                                    </span>
                                </label>
                            </div>
                        </div>
                    )}
                </div>


                {/* Footer Buttons (wrap on mobile) */}
                <div className="px-4 sm:px-8 pb-8 flex flex-col sm:flex-row gap-3 sm:gap-6">
                    <Button
                        onClick={handleNext}
                        type="button"
                        disabled={!isFormValid()}
                        className="w-full sm:flex-1 h-12 order-1 sm:order-none bg-[#008CFF] hover:bg-[#0077DD] text-white rounded-[30px] text-base font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Next
                    </Button>

                    <Button
                        onClick={handleBack}
                        type="button"
                        variant="outline"
                        className="w-full sm:flex-1 h-12 order-2 sm:order-none bg-white dark:bg-slate-800 border border-[#008CFF] dark:border-blue-500 text-[#008CFF] dark:text-blue-400 rounded-[30px] text-base font-medium hover:bg-[#008CFF]/5 dark:hover:bg-blue-500/10"
                    >
                        Back
                    </Button>
                </div>

            </DialogContent>
        </Dialog>
    );
}
