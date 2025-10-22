import { useEffect, useState } from "react";

import { Button, Column, Integration } from "../../../../components";
import { socialIntegrations } from "../../../../components/Integration";

const Integrations = () => {
  const [formData, setFormData] = useState({ socialIntegrations: [] });

  useEffect(() => {
    // window.fbAsyncInit = function () {
    //   FB.init({
    //     // appId: process.env.FACEBOOK_APP_ID, // Replace with your Facebook App ID
    //     cookie: true, // Enable cookies
    //     xfbml: true, // Parse social plugins on this page
    //     version: "v22.0", // Use the latest Graph API version
    //   });
    // };
  }, []);

  return (
    <div style={{ display: "block", margin: "auto", padding: "30px 10%" }}>
      <div style={{ textAlign: "center" }}>
        <h1 style={{ fontSize: "35px" }}>Set Up Integrations</h1>
        <h4 style={{ fontSize: "16px" }}>
          Integrate text messaging, Facebook Messenger, and WhatsApp to
          streamline communication,
        </h4>
      </div>
      <br />
      <Column>
        {socialIntegrations.map(({ logo, name, onClick, subtitle }, idx) => (
          <Integration
            {...{ logo, name, subtitle, idx }}
            onClick={() => {
              if (typeof onClick === "function") {
                onClick();
              }
            }}
          />
        ))}
      </Column>
      <br />
      <Button primary onClick={() => {}} style={{ width: "100%" }}>
        Next
      </Button>
      <br />
      <br />
      <p style={{ textAlign: "center" }}>
        Already have an account? <a>Sign In</a>
      </p>
    </div>
  );
};

export default Integrations;
