import { Button } from "../../../../components";

const PaymentMethod = () => {
  return (
    <div style={{ display: "block", margin: "auto", padding: "30px 10%" }}>
      <div style={{ textAlign: "center" }}>
        <h1 style={{ fontSize: "35px" }}>Choose Payment Methods</h1>
        <h4 style={{ fontSize: "16px" }}>
          Securely add your preferred payment method to complete the setup.
        </h4>
      </div>
      <br />
      <br />
      <Button primary onClick={() => {}} style={{ width: "100%" }}>
        Pay Now
      </Button>
      <br />
      <br />
      <p style={{ textAlign: "center" }}>
        Already have an account? <a>Sign In</a>
      </p>
    </div>
  );
};

export default PaymentMethod;
