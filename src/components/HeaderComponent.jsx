import Eitri from "eitri-bifrost";
import ArrowLeft from "../assets/icons/arrow-left.svg";
import { View, Text, Image, Button } from "eitri-luminus";
import "../assets/styles/fonts";
import "../assets/styles/global.css";

export default function HeaderComponent(props) {
  const onBackClick = () => {
    Eitri.navigation.back();
  };

  return (
    <View className="flex flex-row items-center px-6 pt-12 pb-4 gap-4">
        {!props.hideBack && (
            <Button className="btn btn-ghost btn-circle" onClick={props.handleBack ? props.handleBack : onBackClick}>
                <Image src={ArrowLeft} width={18} height={18} />
            </Button>
        )}
        <Text render="h2" className="font-headline text-2xl font-bold text-primary">
            {props.title || "FinTree"}
        </Text>
    </View>
  );
}
