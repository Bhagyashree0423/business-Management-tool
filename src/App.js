import React from "react";
import { BrowserRouter as Router, Route, Switch, Redirect } from "react-router-dom";
import NotFoundPage from "./pages/NotFoundPage";
import AuthPage from "./pages/AuthPage";
import RootPage from "./pages/admin/RootPage";
import CustomerRootPage from "./pages/customer/RootPage";
import RoleProtectedPage from "./components/RoleProtectedPage";
import "bootstrap/dist/css/bootstrap.min.css";

function App() {
  // Get user data from local storage
  const userData = JSON.parse(localStorage.getItem("user"));
  const userRole = userData ? userData.role : null;
  const loading = false;
  const error = null;

  return (
    <div className="App">
      <Router>
        <Switch>

          {/* ✅ Always go to login first */}
          <Route exact path="/">
            <Redirect to="/login" />
          </Route>

          {/* ✅ Login/Register/Password Reset stay public */}
          <Route exact path="/login" component={AuthPage} />
          <Route exact path="/registration" component={AuthPage} />
          <Route exact path="/password-reset" component={AuthPage} />

          {/* ✅ Customer App (Protected) */}
          <Route path="/app">
            <RoleProtectedPage userRole={userRole} loading={loading} error={error}>
              <CustomerRootPage />
            </RoleProtectedPage>
          </Route>

          {/* ✅ Admin App (Protected & Requires Admin) */}
          <Route path="/admin">
            <RoleProtectedPage userRole={"admin"} loading={loading} error={error}>
              <RootPage />
            </RoleProtectedPage>
          </Route>

          {/* ✅ Catch-all route */}
          <Route component={NotFoundPage} />

        </Switch>
      </Router>
    </div>
  );
}

export default App;
