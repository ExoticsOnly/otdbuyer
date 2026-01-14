// app/contact-us/page.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function ContactUsPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    interest: "",
    budget: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");

  const interestOptions = [
    "Buying a Car",
    "Selling a Car",
    "Trade-in Inquiry",
    "Financing Options",
    "General Inquiry",
    "Partnership Opportunities",
  ];

  const budgetOptions = [
    "Under $20,000",
    "$20,000 - $35,000",
    "$35,000 - $50,000",
    "$50,000 - $75,000",
    "Above $75,000",
  ];

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Add your API endpoint here
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setSubmitStatus("success");
        setFormData({
          name: "",
          email: "",
          interest: "",
          budget: "",
          message: "",
        });
      } else {
        setSubmitStatus("error");
      }
    } catch (error) {
      console.error("Form submission error:", error);
      setSubmitStatus("error");
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setSubmitStatus("idle"), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-background">
    
      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
        {/* Heading */}
        <div className="mb-12 sm:mb-16">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#111827] dark:text-white mb-2">
            Love to hear from you,
          </h1>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#111827] dark:text-white flex items-center gap-3">
            Get in touch{" "}
            <span className="inline-block animate-wave" role="img" aria-label="waving hand">
              👋
            </span>
          </h2>
        </div>

        {/* Contact Form */}
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Name and Email Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Name Field */}
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-[#111827] dark:text-white mb-2"
              >
                Your name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Edward Snowden"
                required
                className="w-full px-4 py-3 bg-white dark:bg-[#282828] border border-[#E5E7EB] dark:border-[#3F3F3F] rounded-xl text-[#111827] dark:text-white placeholder:text-[#9CA3AF] dark:placeholder:text-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#008CFF] focus:border-transparent transition-all"
              />
            </div>

            {/* Email Field */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-[#111827] dark:text-white mb-2"
              >
                Your email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="itsnexample@gmail.com"
                required
                className="w-full px-4 py-3 bg-white dark:bg-[#282828] border border-[#E5E7EB] dark:border-[#3F3F3F] rounded-xl text-[#111827] dark:text-white placeholder:text-[#9CA3AF] dark:placeholder:text-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#008CFF] focus:border-transparent transition-all"
              />
            </div>
          </div>

          {/* Interest and Budget Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Interest Field */}
            <div>
              <label
                htmlFor="interest"
                className="block text-sm font-medium text-[#111827] dark:text-white mb-2"
              >
                What you are interested
              </label>
              <select
                id="interest"
                name="interest"
                value={formData.interest}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-white dark:bg-[#282828] border border-[#E5E7EB] dark:border-[#3F3F3F] rounded-xl text-[#111827] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#008CFF] focus:border-transparent transition-all appearance-none cursor-pointer"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%236B7280' d='M6 9L1 4h10z'/%3E%3C/svg%3E")`,
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 1rem center",
                }}
              >
                <option value="">Select your interest</option>
                {interestOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            {/* Budget Field */}
            {/* <div>
              <label
                htmlFor="budget"
                className="block text-sm font-medium text-[#111827] dark:text-white mb-2"
              >
                Your Budget
              </label>
              <select
                id="budget"
                name="budget"
                value={formData.budget}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-white dark:bg-[#282828] border border-[#E5E7EB] dark:border-[#3F3F3F] rounded-xl text-[#111827] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#008CFF] focus:border-transparent transition-all appearance-none cursor-pointer"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%236B7280' d='M6 9L1 4h10z'/%3E%3C/svg%3E")`,
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 1rem center",
                }}
              >
                <option value="">Select your budget</option>
                {budgetOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div> */}
          </div>

          {/* Message Field */}
          <div>
            <label
              htmlFor="message"
              className="block text-sm font-medium text-[#111827] dark:text-white mb-2"
            >
              Message
            </label>
            <textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              placeholder="Let tell us know your project about"
              rows={6}
              required
              className="w-full px-4 py-3 bg-white dark:bg-[#282828] border border-[#E5E7EB] dark:border-[#3F3F3F] rounded-xl text-[#111827] dark:text-white placeholder:text-[#9CA3AF] dark:placeholder:text-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#008CFF] focus:border-transparent transition-all resize-none"
            />
          </div>

          {/* Submit Button */}
          <div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#111827] dark:bg-white text-white dark:text-[#111827] font-semibold rounded-xl hover:bg-[#1F2937] dark:hover:bg-[#F3F4F6] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
            >
              {isSubmitting ? "Sending..." : "Send"}
              <ArrowUpRight className="w-5 h-5" />
            </button>

            {/* Success/Error Messages */}
            {submitStatus === "success" && (
              <p className="mt-4 text-sm text-green-600 dark:text-green-400">
                ✓ Message sent successfully! We'll get back to you soon.
              </p>
            )}
            {submitStatus === "error" && (
              <p className="mt-4 text-sm text-red-600 dark:text-red-400">
                ✗ Something went wrong. Please try again.
              </p>
            )}
          </div>
        </form>
      </main>

      <style jsx>{`
        @keyframes wave {
          0% {
            transform: rotate(0deg);
          }
          10% {
            transform: rotate(14deg);
          }
          20% {
            transform: rotate(-8deg);
          }
          30% {
            transform: rotate(14deg);
          }
          40% {
            transform: rotate(-4deg);
          }
          50% {
            transform: rotate(10deg);
          }
          60% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(0deg);
          }
        }

        .animate-wave {
          animation: wave 2s ease-in-out infinite;
          transform-origin: 70% 70%;
          display: inline-block;
        }
      `}</style>
    </div>
  );
}
