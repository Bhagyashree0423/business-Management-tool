import React, { Component } from "react";
import TableHead from "./TableHead";
import TdTag from "./TdTag";

class Table extends Component {
  renderAction(data) {
    const { renderActionLink, linkPrefix, isView, isDelete, handleDelete } = this.props;

    if (this.props.allowAction && renderActionLink) {
      return (
        <TdTag
          value={renderActionLink(data)} // Ensure pid is correctly passed
          linkPrefix={linkPrefix}
          isLinked={true}
          isView={isView}
          isDelete={isDelete}
          handleDelete={handleDelete}
        />
      );
    }
  }

  render() {
    const { tableData, columnList, className, emptyMessage } = this.props;

    return (
      <table className={className}>
        <TableHead columnList={columnList} />
        <tbody>
          {tableData.length > 0 ? (
            tableData.map((data, index) => (
              <tr key={index}>
                {Object.entries(data)
                  .filter(([key]) => key !== "pid" && key !== "eid" && key !== "cid")
                  .map(([key, value], idx) => (
                    <TdTag key={idx} value={value} isLinked={false} />
                  ))}
                {this.renderAction(data)} 
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columnList.length}>{emptyMessage || "No data available"}</td>
            </tr>
          )}
        </tbody>
      </table>
    );
  }
}

Table.defaultProps = {
  allowAction: true,
  columnList: [],
  emptyMessage: "No data available",
  linkPrefix: "",
  renderActionLink: (data) => data.pid, // Ensure pid is returned for navigation
  isView: true,
  isDelete: true,
};

export default Table;
