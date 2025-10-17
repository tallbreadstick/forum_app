import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import {
    Box,
    Button,
    Card,
    CardHeader,
    CardContent,
    Typography,
    Avatar,
    Stack,
    CircularProgress,
    TextField,
} from "@mui/material";
import { forumGetPosts, replyPost, deleteReply, type Post, type Reply, deletePost } from "../utils/ForumPosts";
import Page, { type User } from "./Page";
import dayjs from "dayjs";

export default function PostPage() {
    const { id } = useParams<{ id: string }>();
    const [post, setPost] = useState<Post | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [user, setUser] = useState<User | null>(null);

    const replyInputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

    // Load user from localStorage
    useEffect(() => {
        const savedUser = localStorage.getItem("forumUser");
        if (savedUser) setUser(JSON.parse(savedUser));
    }, []);

    // Load post
    useEffect(() => {
        (async () => {
            const posts = await forumGetPosts();
            const found = posts.find((p) => p.id === id) || null;
            setPost(found);
            setLoading(false);
        })();
    }, [id]);

    const getInitials = (name: string) => {
        const parts = name.trim().split(" ");
        return parts.map((p) => p[0].toUpperCase()).join("");
    };

    const submitReply = async () => {
        if (!post || !user) return;
        const replyText = replyInputRef.current?.value.trim();
        if (!replyText) return;

        setSubmitting(true);
        try {
            const success = await replyPost(user.uid, post.id, replyText);
            if (success) {
                const newReply: Reply = {
                    id: Date.now().toString(),
                    reply: replyText,
                    date: new Date(),
                    uid: user.uid,
                    user: user.name,
                };
                setPost({ ...post, reply: [...(post.reply || []), newReply] });
                if (replyInputRef.current) replyInputRef.current.value = "";
            } else alert("Failed to submit reply.");
        } catch (e) {
            console.error(e);
            alert("Something went wrong.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteReply = async (replyId: string) => {
        if (!window.confirm("Delete this reply?")) return;
        const success = await deleteReply(replyId);
        if (success && post) setPost({ ...post, reply: (post.reply || []).filter(r => r.id !== replyId) });
        else alert("Failed to delete reply.");
    };

    if (loading)
        return (
            <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
                <CircularProgress />
            </Box>
        );

    if (!post)
        return (
            <Box sx={{ width: "100%", textAlign: "center", py: 5 }}>
                <Typography variant="body1" color="text.secondary">
                    Post not found.
                </Typography>
            </Box>
        );

    return (
        <Page title={post.user || "Post"}>
            <Stack spacing={3}>
                {/* Post Card */}
                <Card sx={{ bgcolor: "background.paper" }}>
                    <CardHeader
                        avatar={<Avatar sx={{ bgcolor: "#1976d2" }}>{getInitials(post.user || "Anonymous")}</Avatar>}
                        title={<Typography variant="subtitle1">{post.user || "Anonymous"}</Typography>}
                        subheader={dayjs(post.date).format("MMM D, YYYY h:mm A")}
                        action={user?.uid === post.uid && (
                            <Button color="error" size="small" onClick={async () => {
                                if (!window.confirm("Delete this post?")) return;
                                const success = await deletePost(post.id);
                                if (success) setPost(null);
                                else alert("Failed to delete post.");
                            }}>
                                Delete
                            </Button>
                        )}
                    />
                    <CardContent>
                        <Typography variant="body1">{post.post}</Typography>
                    </CardContent>
                </Card>

                {/* Replies */}
                <Stack spacing={2} sx={{ pl: 4 }}>
                    {(post.reply || []).map((r) => (
                        <Card key={r.id} sx={{ bgcolor: "background.paper" }}>
                            <CardHeader
                                avatar={<Avatar sx={{ bgcolor: "#1976d2" }}>{getInitials(r.user || "Anonymous")}</Avatar>}
                                title={<Typography variant="subtitle2">{r.user || "Anonymous"}</Typography>}
                                subheader={dayjs(r.date).format("MMM D, YYYY h:mm A")}
                                action={user?.uid === r.uid && (
                                    <Button color="error" size="small" onClick={() => handleDeleteReply(r.id)}>
                                        Delete
                                    </Button>
                                )}
                            />
                            <CardContent>
                                <Typography variant="body2">{r.reply}</Typography>
                            </CardContent>
                        </Card>
                    ))}
                </Stack>

                {/* Reply Input */}
                {user ? (
                    <Box>
                        <TextField
                            fullWidth
                            multiline
                            rows={3}
                            variant="outlined"
                            placeholder="Write a reply..."
                            inputRef={replyInputRef} // uncontrolled input
                            disabled={submitting}
                        />
                        <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1 }}>
                            <Button
                                variant="contained"
                                color="primary"
                                onClick={submitReply}
                                disabled={submitting}
                            >
                                {submitting ? "Submitting..." : "Reply"}
                            </Button>
                        </Box>
                    </Box>
                ) : (
                    <Typography color="text.secondary" sx={{ textAlign: "center", mt: 2 }}>
                        Login to reply to this post.
                    </Typography>
                )}
            </Stack>
        </Page>
    );
}
