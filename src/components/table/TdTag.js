import React, { Component } from "react";
import AnchorTag from "../Anchortag";
import PropTypes from "prop-types";

class TdTag extends Component {
  render() {
    const { isLinked, value, linkPrefix, isView, isDelete, handleDelete } = this.props;

    if (!isLinked) {
      return <td scope="col">{value}</td>;
    } else {
      return (
        <td scope="col">
          {isView && value && (
            <AnchorTag
              link={`${linkPrefix}/edit/${value}`} // Ensure correct URL construction
              className="btn btn-sm btn-primary mx-2"
              iconClass={"bi bi-pencil-square"}
              itemValue={"Edit"}
            >
            </AnchorTag>
          )}
          {isDelete && value && (
            <button
              className="btn btn-sm btn-danger"
              onClick={() => handleDelete(value)} // Delete using pid
            >
              <i className="bi bi-trash"> </i>
              Delete
            </button>
          )}
        </td>
      );
    }
  }
}

TdTag.propTypes = {
  value: PropTypes.string.isRequired, // PID must be a string
  linkPrefix: PropTypes.string.isRequired,
  isLinked: PropTypes.oneOfType([PropTypes.string, PropTypes.bool]),
  isView: PropTypes.bool,
  isDelete: PropTypes.bool,
  handleDelete: PropTypes.func, // Function for deletion
};

TdTag.defaultProps = {
  isView: true,
  isDelete: true,
  handleDelete: () => {},
};

export default TdTag;
