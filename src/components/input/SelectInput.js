import React, { Component } from "react";

class SelectInput extends Component {
  constructor(props) {
    super(props);
  }

  render() {
    return (
      <select
        className={this.props.className}
        id={this.props.id}
        name={this.props.name}
        value={this.props.value}
        onChange={this.props.onChange}
      >
        {this.props.placeholder && (
          <option value="" disabled>
            {this.props.placeholder}
          </option>
        )}
        {this.props.selectData.map((data, index) => (
          <option value={data.id} key={index}>
            {data.name}
          </option>
        ))}
      </select>
    );
  }
}

SelectInput.defaultProps = {
  selectData: [],
  placeholder: "Choose...", // Default placeholder text
};

export default SelectInput;