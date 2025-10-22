import { useState } from "react";
import { FormField } from "semantic-ui-react";
import styled from "styled-components";

import { Button, Form, Input, Row } from "../../../../components";
import { postSignUp, postSignUpCreateUser } from "./actions";
import { dispatchNotification } from "../../../api";
import { ICode } from "./types";

const InputRow = styled(Row)`
  justify-content: center;

  input {
    font-weight: bold;
    text-align: center !important;
  }

  .input {
    border: 1px solid ${(p) => p.theme.text};
    border-radius: 0px;
    height: 74px;
    width: 87px;
  }
`;

const codeInitialState = {
  "0": "",
  "1": "",
  "2": "",
  "3": "",
  "4": "",
  "5": "",
};

const CreateAccount = ({ setStep }: { setStep: (value: number) => void }) => {
  // code verification
  const [code, setCode] = useState<ICode>(codeInitialState);
  const [codeSent, setCodeSent] = useState(false);
  const [serverCode, setServerCode] = useState();
  // code issuance
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState();

  const confirmEmail = async () => {
    if (code && Object.values(code).join("") === String(serverCode)) {
      const created = await postSignUpCreateUser({ email, password });

      created && setStep(2);
    } else {
      dispatchNotification({ message: "Code did not match", type: "ERROR" });
    }
  };

  const formatAndSetCode = ({ idx, val }: { idx: number; val: string }) => {
    const codeCopy: ICode = { ...code };
    codeCopy[`${idx}` as keyof ICode] = val;
    setCode(codeCopy);
  };

  if (codeSent) {
    return (
      <div style={{ padding: "10%" }}>
        <div style={{ textAlign: "center" }}>
          <h1 style={{ fontSize: "35px" }}>Confirm Your Email</h1>
          <h4 style={{ fontSize: "16px" }}>
            We need to verify that this email address is actually yours. Enter
            the 6-digits confirmation code sent to your email address.
          </h4>
        </div>
        <br />
        <br />
        <br />
        <InputRow>
          <Input
            onChange={(e) => {
              if (e.target.value.length > 1) {
                return formatAndSetCode({
                  idx: 0,
                  val: String(e.target.value).split("")[0],
                });
              }

              formatAndSetCode({ idx: 0, val: e.target.value });
            }}
            onPaste={(e) => {
              const codePaste: ICode = { ...codeInitialState };
              String(e.clipboardData.getData("Text"))
                .split("")
                .forEach((n: string, idx: number) => {
                  codePaste[`${idx}` as keyof ICode] = n;
                });
              setCode(codePaste);
            }}
            value={code["0"]}
          />
          <Input
            onChange={(e) => {
              formatAndSetCode({ idx: 1, val: e.target.value });
            }}
            value={code["1"]}
          />
          <Input
            onChange={(e) => {
              formatAndSetCode({ idx: 2, val: e.target.value });
            }}
            value={code["2"]}
          />
          <Input
            onChange={(e) => {
              formatAndSetCode({ idx: 3, val: e.target.value });
            }}
            value={code["3"]}
          />
          <Input
            onChange={(e) => {
              formatAndSetCode({ idx: 4, val: e.target.value });
            }}
            value={code["4"]}
          />
          <Input
            onChange={(e) => {
              formatAndSetCode({ idx: 5, val: e.target.value });
            }}
            value={code["5"]}
          />
        </InputRow>
        <br />
        <br />
        <Button
          primary
          onClick={() => {
            confirmEmail();
          }}
          style={{ width: "100%" }}
        >
          Submit
        </Button>
        <br />
        <br />
        <p style={{ textAlign: "center" }}>
          Didn't recieve code? <a href="">Resend Code</a>
        </p>
      </div>
    );
  }

  const submitForm = async () => {
    const data = await postSignUp({ email, password });

    if (data.code) {
      setServerCode(data.code);
      setCodeSent(true);
      dispatchNotification({ message: "Email sent", type: "SUCCESS" });
    } else {
      dispatchNotification({ message: "Code Missing", type: "ERROR" });
    }
  };

  return (
    <div style={{ display: "block", margin: "auto", padding: "10%" }}>
      <div style={{ textAlign: "center" }}>
        <h1 style={{ fontSize: "35px" }}>Sign Up</h1>
        <h4 style={{ fontSize: "16px" }}>
          Please enter your email address and password to Signup
        </h4>
      </div>
      <br />
      <br />
      <br />
      <Form>
        <Row>
          <FormField style={{ width: "100%" }}>
            <label>Email</label>
            <Input
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter Your Email"
              search={false}
              value={email}
            />
          </FormField>
        </Row>
        <br />
        <Row>
          <FormField style={{ width: "100%" }}>
            <label>Password</label>
            <Input
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter Password"
              search={false}
              type="password"
              value={password}
            />
          </FormField>
        </Row>
        <br />
        <Row>
          <FormField style={{ width: "100%" }}>
            <label>Password Confirmation</label>
            <Input
              onChange={(e) => setPasswordConfirmation(e.target.value)}
              placeholder="Re-Enter Password"
              search={false}
              type="password"
              value={passwordConfirmation}
            />
          </FormField>
        </Row>
        <br />
        <Button
          disabled={
            !email ||
            !password ||
            !passwordConfirmation ||
            password !== passwordConfirmation
          }
          primary
          onClick={() => {
            submitForm();
          }}
          style={{ width: "100%" }}
        >
          Sign Up
        </Button>
        <br />
        <br />
        <p style={{ textAlign: "center" }}>
          Already have an account? <a href="/login">Sign In</a>
        </p>
      </Form>
    </div>
  );
};

export default CreateAccount;
