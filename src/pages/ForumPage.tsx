import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
    Box,
    Button,
    Card,
    CardHeader,
    CardContent,
    Typography,
    Avatar,
    CardActions,
    CircularProgress,
    Stack,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
} from "@mui/material";
import { forumGetPosts, createPost, deletePost, type Post } from "../utils/ForumPosts";
import Page, { type User } from "./Page";
import dayjs from "dayjs";

export default function ForumPage() {
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<User | null>(null);
    const [newPostOpen, setNewPostOpen] = useState(false);
    const [posting, setPosting] = useState(false);
    const navigate = useNavigate();
    const postInputRef = useRef<HTMLTextAreaElement | null>(null);

    // Load user from localStorage
    useEffect(() => {
        const savedUser = localStorage.getItem("forumUser");
        if (savedUser) setUser(JSON.parse(savedUser));
    }, []);

    // Load posts
    useEffect(() => {
        (async () => {
            const data = await forumGetPosts();
            if (data) {
                const sorted = data.sort(
                    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
                );
                setPosts(sorted);
            }
            setLoading(false);
        })();
    }, []);

    const getInitials = (name: string) => {
        const parts = name.trim().split(" ");
        return parts.map((p) => p[0].toUpperCase()).join("");
    };

    const handleViewPost = (id: string) => navigate(`/post/${id}`);

    const handleAddPost = async () => {
        const postText = postInputRef.current?.value.trim();
        if (!postText || !user) return;

        setPosting(true);
        const success = await createPost(user.uid, postText);

        if (success) {
            const newPost: Post = {
                id: Date.now().toString(),
                user: user.name,
                post: postText,
                uid: user.uid,
                date: new Date(),
                reply: [],
            };
            setPosts([newPost, ...posts]);
            if (postInputRef.current) postInputRef.current.value = "";
            setNewPostOpen(false);
        } else {
            alert("Failed to create post. Please try again.");
        }

        setPosting(false);
    };

    const handleDeletePost = async (postId: string) => {
        if (!window.confirm("Are you sure you want to delete this post?")) return;
        const success = await deletePost(postId);
        if (success) setPosts(posts.filter((p) => p.id !== postId));
        else alert("Failed to delete post.");
    };

    return (
        <Page title="CCS Forum">
            {user && (
                <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
                    <Button variant="contained" color="primary" onClick={() => setNewPostOpen(true)}>
                        New Post
                    </Button>
                </Box>
            )}

            {loading ? (
                <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
                    <CircularProgress />
                </Box>
            ) : (
                <Stack spacing={2}>
                    {posts.length > 0 ? (
                        posts.map((post) => (
                            <Card key={post.id} sx={{ bgcolor: "background.paper", width: "100%" }}>
                                <CardHeader
                                    avatar={<Avatar sx={{ bgcolor: "#1976d2" }}>{getInitials(post.user || "Anonymous")}</Avatar>}
                                    title={<Typography variant="subtitle1">{post.user || "Anonymous"}</Typography>}
                                    subheader={dayjs(post.date).format("MMM D, YYYY h:mm A")}
                                />
                                <CardContent>
                                    <Typography variant="body1" gutterBottom noWrap>
                                        {post.post}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {post.reply ? `${post.reply.length} repl${post.reply.length === 1 ? "y" : "ies"}` : "0 replies"}
                                    </Typography>
                                </CardContent>
                                <CardActions>
                                    <Button size="small" variant="outlined" color="primary" onClick={() => handleViewPost(post.id)}>
                                        View Post
                                    </Button>
                                    {user?.uid === post.uid && (
                                        <Button size="small" variant="outlined" color="error" onClick={() => handleDeletePost(post.id)}>
                                            Delete
                                        </Button>
                                    )}
                                </CardActions>
                            </Card>
                        ))
                    ) : (
                        <Box sx={{ width: "100%", textAlign: "center", py: 5 }}>
                            <Typography variant="body1" color="text.secondary">
                                No posts yet.
                            </Typography>
                        </Box>
                    )}
                </Stack>
            )}

            {/* New Post Dialog */}
            <Dialog open={newPostOpen} onClose={() => setNewPostOpen(false)}>
                <DialogTitle>New Post</DialogTitle>
                <DialogContent>
                    <TextField
                        fullWidth
                        multiline
                        minRows={3}
                        placeholder="Write your post..."
                        inputRef={postInputRef}
                        disabled={posting}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setNewPostOpen(false)} disabled={posting}>
                        Cancel
                    </Button>
                    <Button variant="contained" onClick={handleAddPost} disabled={posting}>
                        {posting ? "Posting..." : "Post"}
                    </Button>
                </DialogActions>
            </Dialog>
        </Page>
    );
}
