'use client'

import { useRouter, usePathname } from "next/navigation";
import { Icon, Image, Segment as SemanticSegment } from "semantic-ui-react";
import styled from "styled-components";

import { Row } from ".";
import { useAppSelector } from "../redux/hooks";

const Segment = styled(SemanticSegment)`
  align-items: center;
  border-radius: 0px !important;
  background-color: ${(p: { theme: any }) => p.theme.layout} !important;
  display: flex;
  height: 96px;
  justify-content: space-between;
  left: 264px;
  margin: 0px !important;
  padding: 24px 32px !important;
  position: absolute;
  top: 0px;
  width: calc(100% - 264px);

  h1 {
    width: 100%;
  }

  #mode-selector {
    background-color: ${(p: { theme: any }) => p.theme.layoutSecondary} !important;
    border-radius: 50%;
    cursor: pointer;
    height: 48px;
    width: 48px;

    img {
      position: relative;
      left: 50%;
      transform: translate(-50%, -50%);
      top: 50%;
    }
  }

  #user {
    align-items: center;
    border: 1px solid black;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    padding: 5px;
    height: 48px;
    justify-content: center;
    width: 48px;

    .user {
      margin: -6px 0px 0px 0px;
    }
  }

  h1 {
    color: ${(p: { theme: any }) => p.theme.text} !important;
  }
`;

const Header = ({
  lightMode,
  setLightMode,
}: {
  lightMode: boolean;
  setLightMode: () => void;
}) => {
  const { currentUser } = useAppSelector((state: any) => state.users);
  const router = useRouter();
  const pathname = usePathname();

  return (
    <Segment>
      <h1>
        {pathname.substring(1, 2).toUpperCase() + pathname.substring(2)}
      </h1>
      <Row style={{ alignItems: "end", justifyContent: "flex-end" }}>
        <div id="mode-selector" onClick={() => setLightMode()}>
          {lightMode ? <Image src="/assets/header/sun.svg" /> : <Image src="/assets/header/moon.svg" />}
        </div>
        &nbsp; &nbsp; &nbsp;
        <div id="user">
          {currentUser?.thumbnail ? (
            <Image src={currentUser?.thumbnail} />
          ) : (
            <Icon name="user" onClick={() => router.push("/account-settings")} />
          )}
        </div>
      </Row>
    </Segment>
  );
};

export { Header };
