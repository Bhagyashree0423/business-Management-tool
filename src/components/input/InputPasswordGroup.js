import React, { Component } from "react";
import InputPassword from "./InputPassword";

class InputPasswordGroup extends Component {
  render() {
    return (
      <div className="form-group">
        <label className={this.props.labelClassName}>{this.props.label}</label>
        <InputPassword
          className={this.props.inputClassName}
          placeholder={this.props.placeholder}
          name={this.props.name} 
          value={this.props.value} 
          onChange={this.props.onChange} 
        />
      </div>
    );
  }
}

InputPasswordGroup.defaultProps = {
  inputClassName: "form-control",
  placeholder: "",
  label: "",
  name: "",
  value: "",
  onChange: () => {},
};

export default InputPasswordGroup;
