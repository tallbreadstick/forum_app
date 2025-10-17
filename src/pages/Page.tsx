import type { PropsWithChildren } from "react";
import { useState, useEffect } from "react";
import { Box, CssBaseline, Container } from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import Navbar from "./Navbar";
import Footer from "./Footer";

const theme = createTheme({
    palette: {
        mode: "dark",
        primary: {
            main: "#90caf9",
        },
        background: {
            default: "#0f1720",
            paper: "#0b1220",
        },
    },
});

export type User = {
    name: string;
    uid: string;
};

export default function Page({ title, children }: PropsWithChildren<{ title: string }>) {
    const [user, setUser] = useState<User | null>(null);

    // Load user from localStorage
    useEffect(() => {
        document.title = title;
        const savedUser = localStorage.getItem("forumUser");
        if (savedUser) setUser(JSON.parse(savedUser));
    }, []);

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <Box display="flex" flexDirection="column" minHeight="100vh">
                <Navbar user={user} setUser={setUser} />
                <Container component="main" sx={{ flexGrow: 1, py: 4 }}>
                    {children || <Box sx={{ minHeight: "50vh" }} />} {/* spacer if no children */}
                </Container>
                <Footer />
            </Box>
        </ThemeProvider>
    );
}
