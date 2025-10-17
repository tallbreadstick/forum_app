import axios from "axios";
import type { User } from "../pages/Page";

export interface Post {
    date: Date;
    id: string;
    post: string;
    reply?: Reply[];
    uid: string;
    user: string;
}

export interface Reply {
    date: Date;
    id: string;
    reply: string;
    uid: string;
    user: string;
}

// -------------------- GET POSTS --------------------
export async function forumGetPosts(): Promise<Post[]> {
    try {
        const response = await axios.get("http://hyeumine.com/forumGetPosts.php");
        return response.data as Post[];
    } catch (e) {
        console.error(e);
        return [];
    }
}

// -------------------- CREATE USER --------------------
export async function createUser(username: string, password: string): Promise<User | null> {
    try {
        const params = new URLSearchParams();
        params.append("username", username);
        params.append("password", password);

        const response = await axios.post("http://hyeumine.com/forumCreateUser.php", params, {
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
        });

        if (response.data.success && response.data.user) {
            return {
                uid: response.data.user.id,
                name: response.data.user.username,
            };
        }
        return null;
    } catch (e) {
        console.error("Failed to create user:", e);
        return null;
    }
}

// -------------------- LOGIN USER --------------------
export async function loginUser(username: string, password: string): Promise<User | null> {
    try {
        const params = new URLSearchParams();
        params.append("username", username);
        params.append("password", password);

        const response = await axios.post("http://hyeumine.com/forumLogin.php", params, {
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
        });

        if (response.data.success && response.data.user) {
            return {
                uid: response.data.user.id,
                name: response.data.user.username,
            };
        }
        return null;
    } catch (e) {
        console.error("Failed to login user:", e);
        return null;
    }
}

// -------------------- CREATE POST --------------------
export async function createPost(userId: string | number, post: string): Promise<boolean> {
    try {
        const params = new URLSearchParams();
        params.append("id", userId.toString());
        params.append("post", post);

        const response = await axios.post("http://hyeumine.com/forumNewPost.php", params, {
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
        });

        return response.data.success === true;
    } catch (e) {
        console.error(e);
        return false;
    }
}

// -------------------- DELETE POST --------------------
export async function deletePost(postId: string | number): Promise<boolean> {
    try {
        const response = await axios.get("http://hyeumine.com/forumDeletePost.php", {
            params: { id: postId },
        });
        return response.data.success === true;
    } catch (e) {
        console.error(e);
        return false;
    }
}

// -------------------- REPLY TO POST --------------------
export async function replyPost(userId: string | number, postId: string | number, reply: string): Promise<boolean> {
    try {
        const params = new URLSearchParams();
        params.append("user_id", userId.toString());
        params.append("post_id", postId.toString());
        params.append("reply", reply);

        const response = await axios.post("http://hyeumine.com/forumReplyPost.php", params, {
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
        });

        return response.data.success === true;
    } catch (e) {
        console.error(e);
        return false;
    }
}

// -------------------- DELETE REPLY --------------------
export async function deleteReply(replyId: string | number): Promise<boolean> {
    try {
        const response = await axios.get("http://hyeumine.com/forumDeleteReply.php", {
            params: { id: replyId },
        });
        return response.data.success === true;
    } catch (e) {
        console.error(e);
        return false;
    }
}
