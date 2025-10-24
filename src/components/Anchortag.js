import React from "react";
import { useHistory } from "react-router-dom";
import PropTypes from "prop-types";

const AnchorTag = ({ className, link, itemValue, iconClass }) => {
  const history = useHistory();

  console.log("📌 Received link in AnchorTag:", link);

  const handleClick = (e) => {
    e.preventDefault();

    if (!link || link.includes("undefined")) {
      console.warn("🚨 Invalid navigation link:", link);
      return;
    }

    console.log("🛠️ Navigating to:", link);
    history.push(link);
  };

  return (
    <button className={className} onClick={handleClick}>
      {iconClass && <i className={`bi ${iconClass} me-2`}></i>}
      {itemValue}
    </button>
  );
};

AnchorTag.propTypes = {
  className: PropTypes.string,
  link: PropTypes.string.isRequired,
  itemValue: PropTypes.node.isRequired,
  iconClass: PropTypes.string,
};

export default AnchorTag;
