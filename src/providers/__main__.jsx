import { createContext } from "react";
import AuthProvider from "./Auth";

const MainContext = createContext({});

export default function MainProvider({ children }) {
    return (
        <MainContext.Provider value={{}}>
            <AuthProvider>{children}</AuthProvider>
        </MainContext.Provider>
    );
}
