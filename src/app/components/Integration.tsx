import { Image } from "semantic-ui-react";
import { Button, Column, Row, Segment } from ".";

interface IIntegration {
  idx: number;
  logo: string;
  name: string;
  onClick: () => void;
  subtitle: string;
  isConnected?: boolean;
  isLoading?: boolean;
}

const handleFacebookLogin = () => {
  // FB.login(
  //   (response) => {
  //     if (response.authResponse) {
  //       console.log("Logged in successfully:", response);
  //       // User access token
  //       const userAccessToken = response.authResponse.accessToken;
  //       // Send the token to your backend
  //       postFacebookIntegration({ userAccessToken });
  //     } else {
  //       console.error("Facebook login failed.");
  //     }
  //   },
  //   { scope: "pages_manage_metadata,pages_messaging" } // Request these permissions
  // );
};

const socialIntegrations = [
  {
    logo: "/assets/signup/sms.png",
    name: "Text Messaging",
    onClick: () => {},
    subtitle: "Enable text messaging by verifying your phone number.",
  },
  {
    logo: "/assets/signup/facebook.png",
    name: "Facebook + Messenger",
    onClick: () => {},
    subtitle:
      "Link your Facebook Business Page to enable Messenger communication.",
  },
  {
    logo: "/assets/signup/whatsapp.png",
    name: "Whatsapp",
    onClick: () => {},
    subtitle: "Integrate WhatsApp Business for seamless messaging.",
  },
];

const Integration = ({ 
  idx, 
  logo, 
  name, 
  onClick, 
  subtitle, 
  isConnected = false,
  isLoading = false,
  ...props 
}: IIntegration) => {
  return (
    <Segment key={idx} onClick={() => {}} style={{ width: "100%" }} {...props}>
      <Column style={{ justifyContent: "flex-start", textAlign: "left" }}>
        <Row style={{ alignItems: "center", justifyContent: "space-between" }}>
          <Row style={{ alignItems: "center", gap: "12px" }}>
            <Image src={logo} style={{ width: "42px" }} />
            <Column style={{ alignItems: "baseline", gap: "4px" }}>
              <h2 style={{ margin: 0 }}>{name}</h2>
              <p style={{ margin: 0, fontSize: "14px", color: "#666" }}>{subtitle}</p>
            </Column>
          </Row>

          <button
            onClick={(e: any) => {
              e.stopPropagation();
              onClick();
            }}
            disabled={isLoading || isConnected}
            style={{
              backgroundColor: isConnected ? "#10b981" : "#008CFF",
              color: "white",
              padding: "8px 16px",
              borderRadius: "6px",
              border: "none",
              cursor: isLoading || isConnected ? "not-allowed" : "pointer",
              opacity: isLoading || isConnected ? 0.7 : 1,
              fontWeight: 500,
            }}
          >
            {isLoading ? "Connecting..." : isConnected ? "✓ Connected" : "Connect"}
          </button>
        </Row>
      </Column>
    </Segment>
  );
};

export { Integration, socialIntegrations };
