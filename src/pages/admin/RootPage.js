import React from "react";  
import { Route, Switch } from "react-router-dom";  
import "../../style/admin.css";  
import HeaderNavBar from "../../components/navigation/HeaderNavbar";  
import AnchorTag from "../../components/Anchortag";  
import AdminSettingsPage from "../../pages/admin/settings/SettingsPage";  
import AdminShopPage from "../../pages/admin/shop/AdminShopPage";  
import ProfilePage from "../../components/admin/ProfilePage";  
import RoleProtectedPage from "../../components/RoleProtectedPage";  
import { useAuth } from "../../hooks/useAuth";  

const AdminRootPage = ({ match }) => {  
    const { userRole } = useAuth(); // Get user role using the hook  

    return (  
        <div>  
            <HeaderNavBar />  
            <div className="admin-page mx-auto mt-5">  
                <div className="container-fluid">  
                    <div className="row">  
                        <div className="col-2">  
                            <div className="list-group side-navigation">  
                                <AnchorTag link={`${match.path}/dashboard`} liClassName="" className="list-group-item list-group-item-action" itemValue="Dashboard" />  
                                <AnchorTag iconClass={"bi bi-shop"} link={`${match.path}/shop/shop-list`} liClassName="" className="list-group-item list-group-item-action" itemValue="Shop" />  
                                <AnchorTag link={`${match.path}/settings/role-list`} liClassName="" className="list-group-item list-group-item-action" itemValue="Role" />  
                                <AnchorTag link={`${match.path}/settings/user-list`} className="list-group-item list-group-item-action" itemValue="System User" />  
                                <AnchorTag link={`${match.path}/profile`} className="list-group-item list-group-item-action" itemValue="Profile" />  
                                <AnchorTag link={`${match.path}/settings/password-reset`} className="list-group-item list-group-item-action" itemValue="Password Reset" />  
                            </div>  
                        </div>  
                        <div className="col-10">  
                            <RoleProtectedPage userRole={userRole}>  
                                <Switch>  
                                    <Route path={`${match.path}/shop`} component={AdminShopPage} />  
                                    <Route path={`${match.path}/settings`} component={AdminSettingsPage} />  
                                    <Route path={`${match.path}/profile`} component={ProfilePage} />  
                                </Switch>  
                            </RoleProtectedPage>  
                        </div>  
                    </div>  
                </div>  
            </div>  
        </div>  
    );  
};  

export default AdminRootPage;