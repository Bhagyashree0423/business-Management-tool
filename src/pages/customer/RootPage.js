import React from "react";  
import { Route, Switch, useRouteMatch } from "react-router-dom";  
import "../../style/admin.css";  
import HeaderNavBar from "../../components/navigation/HeaderNavbar";  
import AnchorTag from "../../components/Anchortag";  
import DashboardPage from "../../pages/customer/Dashboard";  
import CustomerShopPage from "../customer/shop/CustomerShopePage";  
import ProfileBasePage from "../customer/profile/ProfileBasePage"; 

const CustomerRootPage = () => {  
  const { path } = useRouteMatch(); // Use the hook to get the current path  

  return (  
    <div>  
      <HeaderNavBar />  
      <div className="admin-page mx-auto mt-5">  
        <div className="container-fluid">  
          <div className="row">  
            <div className="col-2">  
              <div className="list-group side-navigation">  
                <AnchorTag iconClass={"bi bi-house"} link={`${path}/dashboard`} className="list-group-item list-group-item-action" itemValue="Dashboard" />  
                <AnchorTag iconClass={"bi bi-shop"} link={`${path}/shop/view`} className="list-group-item list-group-item-action" itemValue="Shop" />  
                <AnchorTag iconClass={"bi bi-people"}link={`${path}/shop/employee/list`} className="list-group-item list-group-item-action" itemValue="Employee" />  
                <AnchorTag iconClass={"bi bi-cart3"}link={`${path}/shop/product-category/list`} className="list-group-item list-group-item-action" itemValue="Product Category" />  
                <AnchorTag iconClass={"bi bi-box"}link={`${path}/shop/product/list`} className="list-group-item list-group-item-action" itemValue="Product" />  
                <AnchorTag iconClass={"bi bi-tags"}link={`${path}/shop/product/sales`} className="list-group-item list-group-item-action" itemValue="Sell Products" />  
                <AnchorTag iconClass={"bi bi-receipt"}link={`${path}/shop/invoice/list`} className="list-group-item list-group-item-action" itemValue="Invoice" />  
                <AnchorTag iconClass={"bi bi-person"}link={`${path}/profile/me`} className="list-group-item list-group-item-action" itemValue="Profile" />  
                <AnchorTag iconClass={"bi bi-person-lock"}link={`${path}/profile/password-reset`} className="list-group-item list-group-item-action" itemValue="Password Reset" />  
              </div>  
            </div>  
            <div className="col-10">  
              <Switch>  
                <Route path={`${path}/dashboard`} component={DashboardPage} />
                <Route path={`${path}/shop`} component={CustomerShopPage} />  
                <Route path={`${path}/profile`} component={ProfileBasePage} />  
              </Switch>  
            </div>  
          </div>  
        </div>  
      </div>  
    </div>  
  );  
};  

export default CustomerRootPage;