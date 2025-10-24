import React, {Component} from "react";


class PrimaryAlert extends Component{
    render(){
        return (
            <div className={this.props.className} role="alert">{this.props.alertMessage}</div>
        ) 
    }
}

export default PrimaryAlert;