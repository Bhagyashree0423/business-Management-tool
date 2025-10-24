import React, {Component} from "react";
import { Link } from "react-router-dom";
import NavLiTag from "../navigation/NavListTag";
import "../../style/admin.css";
import image from "./image.png"; // Adjust the path as necessary


class HeaderNavBar extends Component{

    render(){
            return (
                <nav className="navbar navbar-expand-lg">
                     <Link className="navbar-brand logo-container" to="/" >
                <img src={image} alt="" className="header-logo"/>
          
        </Link>
                    <div className="collapse navbar-collapse" id="navbarSupportedContent">
                        <ul className="navbar-nav ml-auto">
                            
                            <NavLiTag link="/login" className="nav-link" itemValue="Logout"></NavLiTag>
                        </ul>
                    </div>
                </nav>
            )
        
    }
}


export default HeaderNavBar;