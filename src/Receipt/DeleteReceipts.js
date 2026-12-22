import React from 'react';
import axios from 'axios';
import { Button, Modal, Form, FormGroup, Col, ControlLabel } from 'react-bootstrap';
import DatePicker from 'react-datepicker';
import moment from 'moment';
import 'react-datepicker/dist/react-datepicker.css';

class DeleteReceipts extends React.Component {
    constructor(props) {
        super(props);

        this.state = {
            show: false,
            startDate: '',
            endDate: ''
        };
    }

    handleShow = () => {
        this.setState({
            show: true
        });
    }

    handleClose = () => {
        this.setState({
            show: false,
            startDate: '',
            endDate: ''
        });
    }

    startDateOnChange = startDate => this.setState({ startDate });
    endDateOnChange = endDate => this.setState({ endDate });

    submitDelete = () => {
        if (this.state.startDate === '') {
            alert('開始時間為必填欄位!');
            return;
        }

        if (this.state.endDate === '') {
            alert('結束時間為必填欄位!');
            return;
        }

        let self = this;
        let startDate = moment(this.state.startDate).format('YYYY/MM/DD');
        let endDate = moment(this.state.endDate).format('YYYY/MM/DD');

        if (moment(startDate, 'YYYY/MM/DD', true).isValid() === false) {
            alert('開始日期格式不正確');
            return;
        }
        if (moment(endDate, 'YYYY/MM/DD', true).isValid() === false) {
            alert('結束日期格式不正確');
            return;
        }

        if (!window.confirm(`確定要刪除 ${startDate} 至 ${endDate} 之間的所有收據嗎？`)) {
            return;
        }

        axios.delete('http://localhost:8080/temple/receipt/deleteByDate', {
            data: { startDate: startDate, endDate: endDate }
        }).then(function (response) {
            let numOfRemoveItem = response.data.numOfRemoveItem;
            alert('總共刪除: ' + numOfRemoveItem + ' 筆資料');
            self.handleClose();
            self.props.getAllReceipt();
        }).catch(function (error) {
            console.log(error);
            alert('刪除區間收據失敗!');
        });
    }

    render() {
        return (
            <div style={{ marginBottom: '10px' }}>
                <Button className="Function_Button" bsStyle="link" bsSize="small" onClick={this.handleShow}>
                    <img src="../delete.png" alt="delete_receipt" />區間刪除收據
                </Button>

                <Modal show={this.state.show} onHide={this.handleClose}>
                    <Modal.Header closeButton>
                        <Modal.Title>刪除收據</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <Form horizontal>
                            <FormGroup>
                                <Col sm={12}>
                                    <ControlLabel>選擇要刪除收據的起迄時間</ControlLabel>
                                </Col>
                            </FormGroup>
                            <FormGroup>
                                <Col componentClass={ControlLabel} sm={3}>
                                    *開始時間:
                                </Col>
                                <Col sm={9}>
                                    <DatePicker
                                        className="form-control"
                                        selected={this.state.startDate}
                                        dateFormat="yyyy/MM/dd"
                                        onChange={this.startDateOnChange}
                                        todayButton={"Today"}
                                        showYearDropdown
                                        scrollableYearDropdown
                                        yearDropdownItemNumber={10}
                                    />
                                </Col>
                            </FormGroup>

                            <FormGroup>
                                <Col componentClass={ControlLabel} sm={3}>
                                    *結束時間:
                                </Col>
                                <Col sm={9}>
                                    <DatePicker
                                        className="form-control"
                                        selected={this.state.endDate}
                                        dateFormat="yyyy/MM/dd"
                                        onChange={this.endDateOnChange}
                                        minDate={this.state.startDate}
                                        todayButton={"Today"}
                                        showYearDropdown
                                        scrollableYearDropdown
                                        yearDropdownItemNumber={10}
                                    />
                                </Col>
                            </FormGroup>
                            <FormGroup>
                                <Col sm={12}>
                                    <ControlLabel>(備註: * 為必填欄位)</ControlLabel>
                                </Col>
                            </FormGroup>
                        </Form>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button bsStyle="danger" onClick={this.submitDelete}>確認刪除</Button>
                        <Button onClick={this.handleClose}>取消</Button>
                    </Modal.Footer>
                </Modal>
            </div>
        );
    }
}

export default DeleteReceipts;
