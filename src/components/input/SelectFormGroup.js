import React, { Component } from "react";
import SelectInput from "./SelectInput";

class SelectFormGroup extends Component {
  constructor(props) {
    super(props);
  }

  renderLabel() {
    if (!this.props.label) {
      return "";
    } else {
      return (
        <label className={this.props.labelClassName}>
          {this.props.label}
        </label>
      );
    }
  }

  render() {
    return (
      <div className="form-group">
        {this.renderLabel()}
        <SelectInput
          className={this.props.selectClassName}
          selectData={this.props.selectData}
          value={this.props.value}
          onChange={this.props.onChange}
          name={this.props.name}
          placeholder={this.props.placeholder}
        />
      </div>
    );
  }
}

export default SelectFormGroup;
