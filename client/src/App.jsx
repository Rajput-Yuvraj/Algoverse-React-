import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/layout/app-shell";
import { HomePage } from "./pages/home-page";
import { AuthPage } from "./pages/auth-page";
import { SortPage } from "./pages/sort-page";
import { BinarySearchPage } from "./pages/binary-search-page";
import { LinearSearchPage } from "./pages/linear-search-page";
import { SlidingWindowPage } from "./pages/sliding-window-page";
import { StackQueuePage } from "./pages/stack-queue-page";

function RequireAuth({ children }) {
  if (!localStorage.getItem("token")) {
    return <Navigate to="/signin" replace />;
  }
  return children;
}

function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/signin" element={<AuthPage key="signin" mode="signin" />} />
        <Route path="/signup" element={<AuthPage key="signup" mode="signup" />} />
        <Route
          path="/algorithms/bubble-sort"
          element={
            <RequireAuth>
              <SortPage kind="bubble" />
            </RequireAuth>
          }
        />
        <Route
          path="/algorithms/selection-sort"
          element={
            <RequireAuth>
              <SortPage kind="selection" />
            </RequireAuth>
          }
        />
        <Route
          path="/algorithms/merge-sort"
          element={
            <RequireAuth>
              <SortPage kind="merge" />
            </RequireAuth>
          }
        />
        <Route
          path="/algorithms/quick-sort"
          element={
            <RequireAuth>
              <SortPage kind="quick" />
            </RequireAuth>
          }
        />
        <Route
          path="/algorithms/binary-search"
          element={
            <RequireAuth>
              <BinarySearchPage />
            </RequireAuth>
          }
        />
        <Route
          path="/algorithms/linear-search"
          element={
            <RequireAuth>
              <LinearSearchPage />
            </RequireAuth>
          }
        />
        <Route
          path="/algorithms/insertion-sort"
          element={
            <RequireAuth>
              <SortPage kind="insertion" />
            </RequireAuth>
          }
        />
        <Route
          path="/algorithms/sliding-window"
          element={
            <RequireAuth>
              <SlidingWindowPage />
            </RequireAuth>
          }
        />
        <Route
          path="/data-structures/stack"
          element={
            <RequireAuth>
              <StackQueuePage mode="stack" />
            </RequireAuth>
          }
        />
        <Route
          path="/data-structures/queue"
          element={
            <RequireAuth>
              <StackQueuePage mode="queue" />
            </RequireAuth>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}

export default App;
