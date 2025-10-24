import React, { Component } from "react";
import PropTypes from "prop-types";

class TextField extends Component {
    static propTypes = {
        inputType: PropTypes.string,
        id: PropTypes.string,
        className: PropTypes.string,
        placeholder: PropTypes.string,
        value: PropTypes.string,
        onChange: PropTypes.func,
    };

    static defaultProps = {
        inputType: "text",
        id: "",
        className: "form-control",
        placeholder: "",
        value: undefined, // Allows both controlled and uncontrolled usage
        onChange: () => {}, // Default no-op function
    };

    constructor(props) {
        super(props);
        // Local state to manage input value for uncontrolled usage
        this.state = {
            internalValue: props.value || "", // Use props.value if available
        };
    }

    handleChange = (event) => {
        const { value } = event.target;
        const { onChange } = this.props;

        // Update internal state if not controlled
        if (this.props.value === undefined) {
            this.setState({ internalValue: value });
        }

        // Call the external onChange handler
        onChange(event);
    };

    render() {
        const { inputType, id, className, placeholder, value } = this.props;
        const { internalValue } = this.state;

        return (
            <input
                type={inputType}
                id={id}
                className={className}
                placeholder={placeholder}
                value={value !== undefined ? value : internalValue} // Controlled or uncontrolled
                onChange={this.handleChange}
            />
        );
    }
}

export default TextField;