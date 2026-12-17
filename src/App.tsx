import React, { lazy, Suspense, useEffect } from "react";
import { Navigate, Outlet, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { Flex, Spinner } from "@chakra-ui/react";
import { useDispatch } from "react-redux";
import "@fontsource/raleway";
import Layout from "./layouts/Layout";
import { SET_AUTH_ERROR, SET_LOGIN } from "./store/slice/auth";
import { getProfile } from "./libs/api/call/profile";
import Component_ErrorBoundary from "./components/Component_ErrorBoundary";

const Home = lazy(() => import("@/pages/Page_Home"));
const Search = lazy(() => import("./pages/Page_Search"));
const ForgotPassword = lazy(() => import("./pages/Page_ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/Page_ResetPassword"));
const Page_Register = lazy(() => import("./pages/Page_Register"));
const Page_ThreadDetail = lazy(() => import("./pages/Page_ThreadDetail"));
const Page_Follow = lazy(() => import("./pages/Page_Follow"));
const Page_ProfileDetail = lazy(() => import("./pages/Page_ProfileDetail"));
const Page_MyProfile = lazy(() => import("./pages/Page_MyProfile"));
const Page_Notifications = lazy(() => import("./pages/Page_Notifications"));
const Page_Bookmarks = lazy(() => import("./pages/Page_Bookmarks"));
const Page_Hashtag = lazy(() => import("./pages/Page_Hashtag"));
const Page_Messages = lazy(() => import("./pages/Page_Messages"));
const Page_ThreadImageDetail = lazy(() => import("./pages/Page_ThreadImageDetail"));
const Page_Login = lazy(() => import("./pages/Page_Login"));
const Page_ImageDetail = lazy(() => import("./pages/Page_ImageDetail"));
const Page_Settings = lazy(() => import("@/pages/Page_Settings"));
const Page_Admin = lazy(() => import("@/pages/Page_Admin"));
const Page_VerifyEmail = lazy(() => import("@/pages/Page_VerifyEmail"));
const Page_Appeal = lazy(() => import("@/pages/Page_Appeal"));

const IsLogin = () => {
  if (!localStorage.token) {
    return <Navigate to={"/login"} />;
  } else {
    return <Outlet />;
  }
};

const IsNotLogin = () => {
  if (localStorage.token) {
    return <Navigate to={"/"} />;
  } else {
    return <Outlet />;
  }
};

const PageLoader = () => (
  <Flex minHeight="100vh" justifyContent="center" alignItems="center">
    <Spinner color="#04a51e" size="lg" />
  </Flex>
);

const App: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const checkToken = React.useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      const response = await getProfile();
      dispatch(SET_LOGIN({ user: response.data.data, token }));
    } catch (error) {
      dispatch(SET_AUTH_ERROR());
      navigate("/login");
    }
  }, [dispatch, navigate]);

  useEffect(() => {
    checkToken();
  }, [checkToken]);
  return (
    <Component_ErrorBoundary resetKey={location.pathname}>
      <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/verify-email" element={<Page_VerifyEmail />} />
        <Route path="/appeal" element={<Page_Appeal />} />
        <Route path="/" element={<IsLogin />}>
          <Route path="/" element={<Layout isFull={true} />}>
            <Route index element={<Home />} />
            <Route path="detail/:threadId" element={<Page_ThreadDetail />} />
            <Route path="profile/:userId" element={<Page_ProfileDetail />} />
            <Route path="search" element={<Search />} />
            <Route path="follow" element={<Page_Follow />} />
            <Route path="notifications" element={<Page_Notifications />} />
            <Route path="bookmarks" element={<Page_Bookmarks />} />
            <Route path="hashtag/:tag" element={<Page_Hashtag />} />
            <Route path="settings" element={<Page_Settings />} />
            <Route path="admin" element={<Page_Admin />} />
            <Route path="messages" element={<Page_Messages />} />
            <Route path="messages/:userId" element={<Page_Messages />} />
          </Route>
          <Route path="/" element={<Layout isFull={false} />}>
            <Route path="my-profile" element={<Page_MyProfile />} />
          </Route>
          <Route path="image/:threadId" element={<Page_ThreadImageDetail />} />
          <Route path="detail/image/:threadId" element={<Page_ImageDetail />} />
        </Route>
        <Route path="/" element={<IsNotLogin />}>
          <Route path="login" element={<Page_Login />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password" element={<ResetPassword />} />
          <Route path="register" element={<Page_Register />} />
        </Route>
      </Routes>
      </Suspense>
    </Component_ErrorBoundary>
  );
};

export default App;
