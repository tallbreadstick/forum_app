import { BrowserRouter, Route, Routes } from 'react-router-dom';
import ForumPage from './pages/ForumPage';
import PostPage from './pages/PostPage';

export default function App() {

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<ForumPage />} />
                <Route path="/post/:id" element={<PostPage />} />
            </Routes>
        </BrowserRouter>
    );
}
