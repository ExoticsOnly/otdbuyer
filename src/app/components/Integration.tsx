import { Image } from "semantic-ui-react";

import { Button, Column, Row, Segment } from ".";
// import FacebookLogo from "/assets/signup/facebook.png";
// import SMSLogo from "../assets/signup/sms.png";
// import WhatsAppLogo from "../assets/signup/whatsapp.png";
// import { postFacebookIntegration } from "./actions";

interface IIntegration {
  idx: number;
  logo: string;
  name: string;
  onClick: () => void;
  subtitle: string;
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
    onClick: handleFacebookLogin(),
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

const Integration = ({ idx, logo, name, onClick, subtitle, ...props }: IIntegration) => {
  return (
    <Segment key={idx} onClick={() => {}} style={{ width: "100%" }} {...props}>
      <Column style={{ justifyContent: "flex-start", textAlign: "left" }}>
        <Row style={{ alignItems: "center" }}>
          <Image src={logo} style={{ width: "42px" }} />
          <Button
            disabled={name !== "Facebook + Messenger"}
            onClick={() => onClick()}
          >
            Connect
          </Button>
        </Row>
        <br />
        <Column style={{ alignItems: "baseline" }}>
          <h2>{name}</h2>
          <p>{subtitle}</p>
        </Column>
      </Column>
    </Segment>
  );
};

export { Integration, socialIntegrations };
