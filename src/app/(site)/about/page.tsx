const About = () => {
  return (
    <div>
      <section
        className="items-center flex justify-between p-40"
        style={{ backgroundColor: "#E9E9E9" }}
      >
        <div className="flex flex-col">
          <div>
            <h1 className="text-5xl">Get the Out The Door price</h1>
            <br />
            <p className="text-2xl">
              See all costs upfront before you buy no rusprises, no hidden fees.
              <br />
              Purchase with confidence and total peace of mind.
            </p>
          </div>
          <br />
          <br />
          <div className="flex">
            <button className="primary">Try Our AI Bot</button>
            <button>See Every Cost Upfront</button>
          </div>
        </div>

        <div className="flex flex-col max-h-screen">
          <img src="/images/about/about-1.png" style={{ height: "630px" }} />
        </div>
      </section>

      <section className="p-40">
        <div className="flex items-center">
          <div className="flex flex-col items-end max-h-screen mr-20 w-full">
            <img
              src="/images/about/about-2.png"
              style={{ float: "right", height: "400px", width: "520px" }}
            />
          </div>

          <div className="flex flex-col items-start">
            <button className="primary">-- FEATURES</button>
            <br />
            <br />
            <h1 className="text-5xl">
              Drive Smarter with Transparent Pricing and Real-Time Market
              Insights
            </h1>
            <br />
            <p className="text-2xl">
              OutTheDoor empowers you with upfront pricing, data-driven
              analytics, and AI-powered recommendations to make car buying
              clear, easy, and worry-free.
            </p>
          </div>
        </div>
      </section>

      <section
        className="items-center flex justify-between p-80 text-white"
        style={{ backgroundColor: "#008CFF", height: "690px" }}
      >
        <div className="flex flex-col">
          <div>
            <button className="primary">-- CHAT BOT</button>
            <br />
            <br />
            <h1 className="text-5xl text-white">Personal AI Car Expert</h1>
            <br />
            <p className="text-2xl">
              Our AI chatbot is like having a car experint in your pocket. Ask
              questions, get tailored car recommendations, and find the perfect
              vehicle for your needs.
            </p>
          </div>
        </div>

        <div className="flex flex-col h-screen">
          <img
            src="/images/about/about-3.png"
            style={{ height: "700px", marginTop: "70px", width: "1000px" }}
          />
        </div>
      </section>

      <section className="p-40">
        <div className="flex items-center">
          <div className="flex flex-col items-end max-h-screen mr-20 w-full">
            <img
              src="/images/about/about-4.png"
              style={{ float: "right", height: "397px", width: "637px" }}
            />
          </div>

          <div className="flex flex-col items-start">
            <button className="primary">-- CALCULATE</button>
            <br />
            <br />
            <h1 className="text-5xl">OTD Price Calculator</h1>
            <br />
            <p className="text-2xl">
              Get the real out-the-door price upfront. Our calculator includes
              all taxes and fees so there are no surprises. Just clear pricing
              from start to finish.
            </p>
          </div>
        </div>
      </section>

      <section
        className="items-center flex justify-between p-80"
        style={{ backgroundColor: "#F7F7F7", height: "690px" }}
      >
        <div className="flex flex-col w-full">
          <div>
            <button className="primary">-- Fast Pass</button>
            <br />
            <br />
            <h1 className="text-5xl">
              A Faster, Simpler Way to Get Out the Door
            </h1>
            <br />
            <p className="text-2xl">
              At OutTheDoor, we believe in making car buying as smooth as
              possible. With our transparent OutTheDoor pricing, you already
              know the real cost no hidden fees, no surprises. That's why we
              created Fast pass to save you time and skip the headaches. With
              Fast Pass, you can:
            </p>
            <ul>
              <li>
                Save time on paperwork by securely pre-filling your information
                ahead of time.
              </li>
              <li>
                Skip the sales pitch and avoid unnecessary back-and-forth.
              </li>
              <li>
                Enjoy a streamlined experience when you arrive, so you can focus
                on what matters.
              </li>
            </ul>
            <p>
              And there's no obligation to buy. Whether you're just exploring
              your options or ready to make a deciscion, Fast Pass is designed
              to save you time and effort. Plus, your information is always
              secure, giving you peace of mind throughout the process.
            </p>
            <p>
              Get the car-buying experience you deserve--simple, transparent,
              and stress-free.
            </p>
            <br />
            <button className="primary">Request a Demo</button>
          </div>
        </div>

        <div className="flex flex-col h-screen w-full">
          <img
            src="/images/about/about-5.png"
            style={{ height: "802px", marginTop: "70px", width: "617px" }}
          />
        </div>
      </section>
    </div>
  );
};

export default About;
