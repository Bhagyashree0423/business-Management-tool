import React, { Component } from "react";

class InputPassword extends Component {
  render() {
    return (
      <input
        type="password"
        className={this.props.className}
        placeholder={this.props.placeholder}
        name={this.props.name} 
        value={this.props.value} 
        onChange={this.props.onChange} 
      />
    );
  }
}

InputPassword.defaultProps = {
  className: "form-control",
  placeholder: "",
  name: "",
  value: "",
  onChange: () => {},
};

export default InputPassword;
