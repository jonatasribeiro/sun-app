import Eitri from "eitri-bifrost";
import ArrowLeft from "../assets/icons/arrow-left.svg";
import TabBarComponent from "./TabBarComponent";
import HeaderComponent from "./HeaderComponent";
import { View, Text, Image, Button } from "eitri-luminus";

export default function DefaultWrapperForDev(props) {
  const onBackClick = () => {
    Eitri.navigation.back();
  };

  return (
      <Page className="w-screen h-screen bg-[#f8faf7]" style={{ display: "flex", flexDirection: "column" }}>
          {!props.hideHeader && <HeaderComponent title={props.title} hideBack={props.hideBack} handleBack={props.handleBack} />}
          {props.children}
          <TabBarComponent />
      </Page>
  );
}
