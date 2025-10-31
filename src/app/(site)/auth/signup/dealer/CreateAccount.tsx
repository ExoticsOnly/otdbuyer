"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { postSignUp, postSignUpCreateUser } from "./actions";
import { dispatchNotification } from "../../../api";
import { ICode } from "./types";
import { cn } from "@/lib/utils";

const codeInitialState = {
  "0": "",
  "1": "",
  "2": "",
  "3": "",
  "4": "",
  "5": "",
};

const CreateAccount = ({ setStep }: { setStep: (value: number) => void }) => {
  const [code, setCode] = useState<ICode>(codeInitialState);
  const [codeSent, setCodeSent] = useState(false);
  const [serverCode, setServerCode] = useState();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");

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
      <div className="max-w-xl mx-auto py-12 px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-3">Confirm Your Email</h1>
          <p className="text-gray-600">
            We need to verify that this email address is actually yours. Enter
            the 6-digit confirmation code sent to your email address.
          </p>
        </div>

        <div className="flex justify-center gap-2 mb-8">
          {[0, 1, 2, 3, 4, 5].map((idx) => (
            <Input
              key={idx}
              className="w-14 h-16 text-center text-xl font-bold"
              maxLength={1}
              value={code[`${idx}` as keyof ICode]}
              onChange={(e) => {
                if (e.target.value.length > 1) {
                  return formatAndSetCode({
                    idx,
                    val: String(e.target.value).split("")[0],
                  });
                }
                formatAndSetCode({ idx, val: e.target.value });
              }}
              onPaste={(e) => {
                if (idx === 0) {
                  const codePaste: ICode = { ...codeInitialState };
                  String(e.clipboardData.getData("Text"))
                    .split("")
                    .forEach((n: string, i: number) => {
                      codePaste[`${i}` as keyof ICode] = n;
                    });
                  setCode(codePaste);
                }
              }}
            />
          ))}
        </div>

        <Button onClick={confirmEmail} className="w-full" size="lg">
          Submit
        </Button>

        <p className="text-center text-sm text-gray-600 mt-6">
          Didn't receive code?{" "}
          <a href="#" className="text-blue-600 hover:underline">
            Resend Code
          </a>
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
    <div className="max-w-xl mx-auto py-12 px-4">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-3">Sign Up</h1>
        <p className="text-gray-600">
          Please enter your email address and password to Signup
        </p>
      </div>

      <form className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="Enter Your Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="passwordConfirmation">Password Confirmation</Label>
          <Input
            id="passwordConfirmation"
            type="password"
            placeholder="Re-Enter Password"
            value={passwordConfirmation}
            onChange={(e) => setPasswordConfirmation(e.target.value)}
          />
        </div>

        <Button
          type="button"
          disabled={
            !email ||
            !password ||
            !passwordConfirmation ||
            password !== passwordConfirmation
          }
          onClick={submitForm}
          className="w-full"
          size="lg"
        >
          Sign Up
        </Button>

        <p className="text-center text-sm text-gray-600">
          Already have an account?{" "}
          <a href="/login" className="text-blue-600 hover:underline">
            Sign In
          </a>
        </p>
      </form>
    </div>
  );
};

export default CreateAccount;
