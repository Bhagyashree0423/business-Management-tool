import React from "react";
import PropTypes from "prop-types";

// Error Icon
export const ErrorIcon = () => {
    return <i className="bi bi-x-circle text-danger fs-4"></i>; // Red error icon
};

// Warning Icon
export const WarningIcon = ({ display = 'block', size = "fs-4" }) => {
    return <i className={`bi bi-exclamation-triangle text-warning ${size}`} style={{ display: display }}></i>;
};

// Info Icon
export const InfoIcon = ({ color = "black" }) => {
    return <i className="bi bi-info-circle fs-4" style={{ color: color }}></i>; // Blue info icon
};

// Success Icon
export const SuccessIcon = () => {
    return <i className="bi bi-check-circle text-success fs-4"></i>; // Green success icon
};

// Exit Icon (Cross)
export const ExitIcon = ({ color = "black", size = "fs-5" }) => {
    return <i className={`bi bi-x ${size}`} style={{ color: color }}></i>;
};

// PropTypes for ExitIcon
ExitIcon.propTypes = {
    color: PropTypes.string,
    size: PropTypes.string,
};

export default ErrorIcon;
