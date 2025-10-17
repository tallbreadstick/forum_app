import { useState, type Dispatch, type SetStateAction } from "react";
import {
    AppBar,
    Toolbar,
    Typography,
    Button,
    IconButton,
    Avatar,
    Menu,
    MenuItem,
    Box,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
} from "@mui/material";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import type { User } from "./Page";
import { createUser, loginUser } from "../utils/ForumPosts";

type NavbarProps = {
    user: User | null;
    setUser: Dispatch<SetStateAction<User | null>>;
};

export default function Navbar({ user, setUser }: NavbarProps) {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const menuOpen = Boolean(anchorEl);

    const [authOpen, setAuthOpen] = useState(false);
    const [authMode, setAuthMode] = useState<"login" | "register">("login");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleMenuOpen = (e: React.MouseEvent<HTMLElement>) => setAnchorEl(e.currentTarget);
    const handleMenuClose = () => setAnchorEl(null);

    const handleLogout = () => {
        localStorage.removeItem("forumUser");
        setUser(null);
        handleMenuClose();
    };

    const getInitials = (name: string) => {
        const parts = name.trim().split(" ");
        return parts.map((p) => p[0].toUpperCase()).join("");
    };

    const openAuthDialog = (mode: "login" | "register") => {
        setAuthMode(mode);
        setAuthOpen(true);
    };

    const handleAuthSubmit = async () => {
        if (!username.trim() || !password.trim()) return;

        setLoading(true);
        try {
            let result: User | null = null;

            if (authMode === "login") {
                result = await loginUser(username.trim(), password.trim());
            } else {
                result = await createUser(username.trim(), password.trim());
            }

            if (!result || !result.uid) {
                alert(`${authMode === "login" ? "Login" : "Register"} failed.`);
                return;
            }

            localStorage.setItem("forumUser", JSON.stringify(result));
            setUser(result);
            setAuthOpen(false);
            setUsername("");
            setPassword("");
        } catch (e) {
            console.error(e);
            alert("Something went wrong. Try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <AppBar position="static" color="primary">
                <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
                    <Typography variant="h6">CCS Forum</Typography>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        {!user ? (
                            <>
                                <Button color="inherit" onClick={() => openAuthDialog("login")}>
                                    Login
                                </Button>
                                <Button color="inherit" variant="outlined" onClick={() => openAuthDialog("register")}>
                                    Register
                                </Button>
                            </>
                        ) : (
                            <>
                                <IconButton color="inherit" onClick={handleMenuOpen} size="small">
                                    <Avatar sx={{ bgcolor: "#1976d2", width: 32, height: 32 }}>
                                        {getInitials(user.name)}
                                    </Avatar>
                                    <ArrowDropDownIcon />
                                </IconButton>
                                <Menu
                                    anchorEl={anchorEl}
                                    open={menuOpen}
                                    onClose={handleMenuClose}
                                    transformOrigin={{ horizontal: "right", vertical: "top" }}
                                    anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
                                >
                                    <MenuItem onClick={handleLogout}>Logout</MenuItem>
                                </Menu>
                            </>
                        )}
                    </Box>
                </Toolbar>
            </AppBar>

            {/* Login/Register Dialog */}
            <Dialog open={authOpen} onClose={() => setAuthOpen(false)}>
                <DialogTitle>{authMode === "login" ? "Login" : "Register"}</DialogTitle>
                <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
                    <TextField
                        label="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        disabled={loading}
                    />
                    <TextField
                        label="Password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={loading}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setAuthOpen(false)} disabled={loading}>Cancel</Button>
                    <Button variant="contained" onClick={handleAuthSubmit} disabled={loading}>
                        {loading ? "Please wait..." : authMode === "login" ? "Login" : "Register"}
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
}
