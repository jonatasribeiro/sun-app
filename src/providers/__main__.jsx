import { createContext } from "react";
import AuthProvider from "./Auth";
import "@/assets/styles/fonts";
import "@/assets/styles/global.css";

const MainContext = createContext({});

export default function MainProvider({ children }) {
    return (
        <MainContext.Provider value={{}}>
            <AuthProvider>{children}</AuthProvider>
        </MainContext.Provider>
    );
}
