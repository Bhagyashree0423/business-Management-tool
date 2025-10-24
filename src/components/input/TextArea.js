import React, {Component} from "react";


class TextArea extends Component{
    render(){
        return <textarea className="form-control" rows={this.props.rows} cols={this.props.cols}></textarea>
    }
}

TextArea.defaultProps = {
    rows: 3,
    cols: 10
}

export default TextArea;