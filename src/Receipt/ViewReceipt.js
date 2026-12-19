import React from 'react';
import axios from 'axios';
import { Button } from 'react-bootstrap';
import { BootstrapTable, TableHeaderColumn } from 'react-bootstrap-table';
import PrintReceiptModal from './PrintReceiptModal.js';
import 'react-bootstrap-table/dist/react-bootstrap-table.min.css';

class ViewReceipt extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            showPrint: false,
            selectedReceipt: null
        };
        this.options = {
            sortIndicator: true,
            noDataText: '暫無收據資料',
            defaultSortName: 'date',
            defaultSortOrder: 'desc'
        };
    }

    priceFormatter = (cell) => {
        if (cell === null || cell === undefined) return '';
        return cell.toLocaleString();
    }

    handleDeleteRow = (row) => {
        if (!window.confirm(`確定要刪除這筆收據嗎？\n日期：${row.date}\n信徒姓名：${row.believerName}\n項目 / 種類：${row.category}\n金額：${row.total} 元`)) {
            return;
        }
        const self = this;
        axios.delete(`http://localhost:8080/temple/receipt/${row.id}`)
            .then(function () {
                if (self.props.getAllReceipt) {
                    self.props.getAllReceipt();
                }
            })
            .catch(function (error) {
                console.log(error);
                alert('刪除收據失敗！');
            });
    }

    actionFormatter = (cell, row) => {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '6px' }}>
                <Button
                    bsSize="xs"
                    bsStyle="info"
                    style={{ padding: '2px 8px', fontSize: '12px' }}
                    onClick={() => this.setState({ showPrint: true, selectedReceipt: row })}
                >
                    <span role="img" aria-label="print">🖨️</span> 列印
                </Button>
                <Button
                    bsSize="xs"
                    bsStyle="danger"
                    style={{ padding: '2px 8px', fontSize: '12px' }}
                    onClick={() => this.handleDeleteRow(row)}
                >
                    刪除
                </Button>
            </div>
        );
    }

    render() {
        return (
            <div>
                <BootstrapTable
                    data={this.props.receiptData}
                    options={this.options}
                    bordered={true}
                    pagination={true}
                    striped
                    hover
                    condensed
                >
                    <TableHeaderColumn dataField="id" isKey hidden>Id</TableHeaderColumn>

                    <TableHeaderColumn
                        dataField="date"
                        width="15%"
                        dataSort={true}
                        columnTitle
                        filter={{ type: 'TextFilter' }}
                    >
                        日期
                    </TableHeaderColumn>

                    <TableHeaderColumn
                        dataField="believerName"
                        width="19%"
                        dataSort={false}
                        columnTitle
                        filter={{ type: 'TextFilter' }}
                    >
                        信徒姓名
                    </TableHeaderColumn>

                    <TableHeaderColumn
                        dataField="category"
                        width="18%"
                        dataSort={false}
                        columnTitle
                        filter={{ type: 'TextFilter' }}
                    >
                        項目 / 種類
                    </TableHeaderColumn>

                    <TableHeaderColumn
                        dataField="total"
                        width="16%"
                        dataSort={true}
                        dataFormat={this.priceFormatter}
                        columnTitle
                    >
                        金額
                    </TableHeaderColumn>

                    <TableHeaderColumn
                        dataField="handler"
                        width="17%"
                        dataSort={false}
                        columnTitle
                        filter={{ type: 'TextFilter' }}
                    >
                        經手人
                    </TableHeaderColumn>

                    <TableHeaderColumn
                        dataField="action"
                        width="15%"
                        dataFormat={this.actionFormatter}
                        dataAlign="center"
                    >
                        操作
                    </TableHeaderColumn>
                </BootstrapTable>

                <PrintReceiptModal
                    show={this.state.showPrint}
                    onHide={() => this.setState({ showPrint: false })}
                    receipt={this.state.selectedReceipt}
                />
            </div>
        );
    }
}

export default ViewReceipt;
