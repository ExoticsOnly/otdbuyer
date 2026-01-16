import Link from "next/link";

const About = () => {

  const handleTryAIBot = () => {
    // reroute to /chat page
    window.location.href = '/chat';
  }

  return (
    <div className="bg-white dark:bg-[#282828] overflow-x-hidden">
      {/* Section 1 */}
      <section className="bg-[#E9E9E9] dark:bg-background px-4 py-12 sm:px-8 sm:py-16 lg:px-40 lg:py-28">
        <div className="max-w-7xl mx-auto flex flex-col-reverse lg:flex-row items-center justify-between gap-10 lg:gap-16">
          <div className="w-full lg:w-1/2 flex flex-col items-center lg:items-start text-center lg:text-left">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl text-[#070708] dark:text-[#FFFFFF]">
              Get the OutTheDoor price
            </h1>

            <div className="h-4 sm:h-6" />

            <p className="text-lg sm:text-xl lg:text-2xl text-[#424242] dark:text-[#D1D1D1]">
              See all costs upfront before you buy no rusprises, no hidden fees.
              <br className="hidden sm:block" />
              Purchase with confidence and total peace of mind.
            </p>

            <div className="h-6 sm:h-10" />

            <div className="w-full flex flex-col sm:flex-row gap-3 sm:gap-4 sm:justify-center lg:justify-start">
              {/* <button className="primary w-full sm:w-auto"> */}
              <Link
                href="/chat"
                className="primary inline-flex items-center justify-center
             px-6 py-3 rounded-3xl 
             w-full sm:w-auto text-center"
              >
                Try Our AI Bot
              </Link>

              {/* </button> */}
              <button className="w-full sm:w-auto text-[#070708] dark:text-[#FFFFFF]">
                See Every Cost Upfront
              </button>
            </div>
          </div>

          <div className="w-full lg:w-1/2 flex justify-center">
            <img
              src="/images/about/about-1.png"
              alt="About section 1"
              className="w-full max-w-[520px] sm:max-w-[600px] lg:max-w-none h-auto object-contain"
            />
          </div>
        </div>
      </section>

      {/* Section 2 */}
      <section className="bg-white dark:bg-[#282828] px-4 py-12 sm:px-8 sm:py-16 lg:px-40 lg:py-28">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          <div className="w-full lg:w-1/2 flex justify-center lg:justify-end">
            <img
              src="/images/about/about-2.png"
              alt="About section 2"
              className="w-full max-w-[520px] sm:max-w-[600px] h-auto object-contain"
            />
          </div>

          <div className="w-full lg:w-1/2 flex flex-col items-center lg:items-start text-center lg:text-left">
            <button className="primary">-- FEATURES</button>

            <div className="h-6" />

            <h1 className="text-3xl sm:text-4xl lg:text-5xl text-[#070708] dark:text-[#FFFFFF]">
              Drive Smarter with Transparent Pricing and Real-Time Market Insights
            </h1>

            <div className="h-4 sm:h-6" />

            <p className="text-lg sm:text-xl lg:text-2xl text-[#424242] dark:text-[#D1D1D1]">
              OutTheDoor empowers you with upfront pricing, data-driven analytics, and AI-powered
              recommendations to make car buying clear, easy, and worry-free.
            </p>
          </div>
        </div>
      </section>

      {/* Section 3 */}
      <section className="bg-[#008CFF] text-white px-4 py-12 sm:px-8 sm:py-16 lg:px-40 lg:py-24">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-16">
          <div className="w-full lg:w-1/2 flex flex-col items-center lg:items-start text-center lg:text-left">
            <button className="primary">-- CHAT BOT</button>

            <div className="h-6" />

            <h1 className="text-3xl sm:text-4xl lg:text-5xl text-white">
              Personal AI Car Expert
            </h1>

            <div className="h-4 sm:h-6" />

            <p className="text-lg sm:text-xl lg:text-2xl text-white">
              Our AI chatbot is like having a car experint in your pocket. Ask questions, get tailored
              car recommendations, and find the perfect vehicle for your needs.
            </p>
          </div>

          <div className="w-full lg:w-1/2 flex justify-center">
            <img
              src="/images/about/about-3.png"
              alt="About section 3"
              className="w-full max-w-[720px] h-auto object-contain"
            />
          </div>
        </div>
      </section>

      {/* Section 4 */}
      <section className="bg-white dark:bg-[#282828] px-4 py-12 sm:px-8 sm:py-16 lg:px-40 lg:py-28">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          <div className="w-full lg:w-1/2 flex justify-center lg:justify-end">
            <img
              src="/images/about/about-4.png"
              alt="About section 4"
              className="w-full max-w-[640px] h-auto object-contain"
            />
          </div>

          <div className="w-full lg:w-1/2 flex flex-col items-center lg:items-start text-center lg:text-left">
            <button className="primary">-- CALCULATE</button>

            <div className="h-6" />

            <h1 className="text-3xl sm:text-4xl lg:text-5xl text-[#070708] dark:text-[#FFFFFF]">
              OTD Price Calculator
            </h1>

            <div className="h-4 sm:h-6" />

            <p className="text-lg sm:text-xl lg:text-2xl text-[#424242] dark:text-[#D1D1D1]">
              Get the real out-the-door price upfront. Our calculator includes all taxes and fees so
              there are no surprises. Just clear pricing from start to finish.
            </p>
          </div>
        </div>
      </section>

      {/* Section 5 */}
      <section className="bg-[#F7F7F7] dark:bg-background px-4 py-12 sm:px-8 sm:py-16 lg:px-40 lg:py-24">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-start justify-between gap-10 lg:gap-16">
          <div className="w-full lg:w-1/2 flex flex-col items-center lg:items-start text-center lg:text-left">
            <button className="primary">-- Fast Pass</button>

            <div className="h-6" />

            <h1 className="text-3xl sm:text-4xl lg:text-5xl text-[#070708] dark:text-[#FFFFFF]">
              A Faster, Simpler Way to Get OutTheDoor
            </h1>

            <div className="h-4 sm:h-6" />

            <p className="text-lg sm:text-xl lg:text-2xl text-[#424242] dark:text-[#D1D1D1]">
              At OutTheDoor, we believe in making car buying as smooth as possible. With our
              transparent OutTheDoor pricing, you already know the real cost no hidden fees, no
              surprises. That&apos;s why we created Fast pass to save you time and skip the headaches.
              With Fast Pass, you can:
            </p>

            <ul className="mt-4 list-disc pl-5 space-y-2 text-left text-[#424242] dark:text-[#D1D1D1]">
              <li>Save time on paperwork by securely pre-filling your information ahead of time.</li>
              <li>Skip the sales pitch and avoid unnecessary back-and-forth.</li>
              <li>Enjoy a streamlined experience when you arrive, so you can focus on what matters.</li>
            </ul>

            <p className="mt-4 text-[#424242] dark:text-[#D1D1D1] text-left lg:text-left">
              And there&apos;s no obligation to buy. Whether you&apos;re just exploring your options or ready
              to make a deciscion, Fast Pass is designed to save you time and effort. Plus, your
              information is always secure, giving you peace of mind throughout the process.
            </p>

            <p className="mt-4 text-[#424242] dark:text-[#D1D1D1] text-left lg:text-left">
              Get the car-buying experience you deserve--simple, transparent, and stress-free.
            </p>

            <div className="h-6" />

            {/* Replace the existing button */}
            <Link
              href="/demo"
              className="primary inline-flex items-center justify-center px-6 py-3 rounded-3xl w-full sm:w-auto text-center"
            >
              Request a Demo
            </Link>

          </div>

          <div className="w-full lg:w-1/2 flex justify-center lg:justify-end">
            <img
              src="/images/about/about-5.png"
              alt="About section 5"
              className="w-full max-w-[520px] sm:max-w-[600px] lg:max-w-[617px] h-auto object-contain"
            />
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
