import { Routes, Route } from "react-router-dom";
import Layout from "@/layout/MainLayout";
// 画面ルーティング定義：管理者専用ページも追加
import Home from "@/pages/main/Home";
import About from "@/pages/main/About";
import Contact from "@/pages/main/Contact";
// 認証関連
import SignIn from "@/pages/auth/Sign-in";
import SignUp from "@/pages/auth/Sign-up";
import PasswordResetRequest from "@/pages/auth/PasswordResetRequest";
import PasswordResetConfirm from "@/pages/auth/PasswordResetConfirm";
import SignUpRe from "@/pages/auth/Sign-up-re";
import UserProfilePage from "@/pages/user/UserProfilePage";

// 管理者用
import AdminLogin from "@/pages/admin/AdminLogin";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminRoute from "./AdminRoutes";

// イベント作成 / 詳細
import EventCreatorRoute from "./EventCreatorRoutes";
import RequireEventEditRole from "./RequireEventEditRole";
import EventCreatePage from "@/pages/event/EventCreatePage";
import EventEditPage from "@/pages/event/EventEditPage";
import EventDetailPage from "@/pages/event/EventDetailPage";
import EventListPage from "@/pages/event/EventListPage";
import EventMapPage from "@/pages/event/EventMapPage";
// ブックマーク
import BookmarkPage from "@/pages/event/BookmarkPage";

// HTTP ステータスページ
import NotFoundPage from "@/pages/status/NotFoundPage";

function MainRoutes() {
    return (
        <Routes>
            <Route element={<Layout />}>
                {/* パブリック */}
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/map" element={<EventMapPage />} />

                {/* プロフィール */}
                <Route path="/users/:id" element={<UserProfilePage />} />

                {/* 認証 */}
                <Route path="/login" element={<SignIn />} />
                <Route path="/signup" element={<SignUp />} />
                <Route path="/password-reset" element={<PasswordResetRequest />} />
                <Route path="/reset-password" element={<PasswordResetConfirm />} />
                <Route path="/signup-re" element={<SignUpRe />} />

                {/* 管理者専用：ログインページとダッシュボード */}
                <Route path="/admin-login" element={<AdminLogin />} />
                <Route element={<AdminRoute />}>
                    <Route path="/admin" element={<AdminDashboard />} />
                </Route>

                {/* イベント */}
                <Route path="/events" element={<EventListPage />} />
                <Route element={<EventCreatorRoute />}>
                    <Route path="/events/new" element={<EventCreatePage />} />
                </Route>

                {/* ブックマーク */}
                <Route path="/bookmarks" element={<BookmarkPage />} />

                {/* ここがポイント：edit は専用ガードで「/events/:id に戻す（C）」 */}
                <Route element={<RequireEventEditRole />}>
                    <Route path="/events/:id/edit" element={<EventEditPage />} />
                </Route>

                <Route path="/events/:id" element={<EventDetailPage />} />

                {/* その他は 404 */}
                <Route path="*" element={<NotFoundPage />} />
            </Route>
        </Routes>
    );
}

export default MainRoutes;