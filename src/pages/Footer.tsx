import { Box, Container, Typography, Link, Stack } from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";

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

export default function Footer() {
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <Box component="footer" sx={{ bgcolor: "background.paper", py: 3, mt: "auto" }}>
                <Container maxWidth="lg" sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, justifyContent: "space-between", alignItems: "center", gap: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                        © Cebu Institute of Technology
                    </Typography>

                    <Stack direction="row" spacing={3}>
                        <Link href="#" underline="hover" color="inherit">
                            About
                        </Link>
                        <Link href="#" underline="hover" color="inherit">
                            Contact
                        </Link>
                        <Link href="#" underline="hover" color="inherit">
                            Privacy Policy
                        </Link>
                    </Stack>
                </Container>
            </Box>
        </ThemeProvider>
    );
}
