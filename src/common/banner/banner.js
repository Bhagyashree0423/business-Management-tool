import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { ErrorIcon, WarningIcon, InfoIcon, SuccessIcon } from "./icons";

const Banner = ({ type, message }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (message) {
      setIsVisible(true);
    }
  }, [message]);

  if (!isVisible || !message) return null;

  const types = {
    error: { icon: <ErrorIcon />, className: "alert alert-danger" },
    warning: { icon: <WarningIcon />, className: "alert alert-warning text-truncate" },
    info: { icon: <InfoIcon />, className: "alert alert-info" },
    success: { icon: <SuccessIcon />, className: "alert alert-success" },
  };

  const banner = types[type];

  return (
    <div className="banner-popup fixed-top d-flex justify-content-end p-3">
      <div className={`${banner.className} d-flex align-items-center p-3 shadow fade-in`}>
        {banner.icon}
        <span className="mx-2 flex-grow-1">{message}</span>
      </div>
    </div>
  );
};

Banner.propTypes = {
  type: PropTypes.oneOf(["error", "warning", "info", "success"]).isRequired,
  message: PropTypes.string,
};

Banner.defaultProps = {
  message: "",
};

export default Banner;
