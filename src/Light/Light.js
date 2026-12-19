import React from 'react';
import axios from 'axios';
import { Button, Modal, Form, FormControl, FormGroup, Col, ControlLabel } from 'react-bootstrap';
import LightDetail from './LightDetail.js';

class Light extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            lightList: [],
            showAddYear: false,
            newYear: '',
            showDeleteYear: false,
            deleteLightOid: '',
            confirmDeleteYearInput: '',
            selectedLight: null
        };
    }

    componentDidMount() {
        this.getAllLight();
    }

    getAllLight = () => {
        const self = this;
        axios.get('http://localhost:8080/temple/light')
            .then(function (response) {
                self.setState({ lightList: response.data || [] });
            })
            .catch(function (error) {
                console.log(error);
            });
    };

    handleShowAddYear = () => {
        this.setState({
            showAddYear: true,
            newYear: ''
        });
    };

    handleCloseAddYear = () => {
        this.setState({
            showAddYear: false,
            newYear: ''
        });
    };

    handleYearChange = (e) => {
        this.setState({ newYear: e.target.value });
    };

    submitAddYear = () => {
        const yearStr = this.state.newYear.trim();
        if (!yearStr) {
            alert('年份為必填欄位！');
            return;
        }

        if (!/^\d{4}$/.test(yearStr)) {
            alert('請輸入合法的 4 位數西元年份 (例如 2026)！');
            return;
        }

        const self = this;
        axios.post('http://localhost:8080/temple/light', { year: yearStr })
            .then(function () {
                self.handleCloseAddYear();
                self.getAllLight();
            })
            .catch(function (error) {
                console.log(error);
                alert('新增年份失敗，請檢查後端服務！');
            });
    };

    handleShowDeleteYear = () => {
        if (this.state.lightList.length === 0) {
            alert('目前尚無任何年份資料可刪除！');
            return;
        }
        this.setState({
            showDeleteYear: true,
            deleteLightOid: String(this.state.lightList[0].id),
            confirmDeleteYearInput: ''
        });
    };

    handleCloseDeleteYear = () => {
        this.setState({
            showDeleteYear: false,
            deleteLightOid: '',
            confirmDeleteYearInput: ''
        });
    };

    submitDeleteYear = () => {
        const target = this.state.lightList.find(l => String(l.id) === String(this.state.deleteLightOid));
        if (!target) return;
        if (this.state.confirmDeleteYearInput.trim() !== String(target.year)) {
            alert(`請輸入正確的年份「${target.year}」以確認刪除！`);
            return;
        }

        const self = this;
        axios.delete(`http://localhost:8080/temple/light/${target.id}`)
            .then(function () {
                self.handleCloseDeleteYear();
                self.getAllLight();
            })
            .catch(function (error) {
                console.log(error);
                alert('刪除年份失敗，請檢查後端服務！');
            });
    };

    handleSelectYearBox = (light) => {
        this.setState({ selectedLight: light });
    };

    handleBackToList = () => {
        this.setState({ selectedLight: null });
    };

    render() {
        if (this.state.selectedLight) {
            return (
                <LightDetail
                    lightOid={this.state.selectedLight.id}
                    year={this.state.selectedLight.year}
                    lightList={this.state.lightList}
                    onBack={this.handleBackToList}
                />
            );
        }

        const selectedDeleteTarget = this.state.lightList.find(l => String(l.id) === String(this.state.deleteLightOid));
        const isDeleteConfirmed = selectedDeleteTarget && this.state.confirmDeleteYearInput.trim() === String(selectedDeleteTarget.year);

        return (
            <div>
                {/* 頂部功能按鈕 */}
                <div style={{ display: 'flex', alignItems: 'center', marginTop: '10px', marginBottom: '20px', gap: '10px' }}>
                    <Button
                        className="Function_Button"
                        bsStyle="link"
                        bsSize="small"
                        onClick={this.handleShowAddYear}
                    >
                        <img src="../add.png" alt="add_year" />新增年份
                    </Button>
                    <Button
                        className="Function_Button"
                        bsStyle="link"
                        bsSize="small"
                        onClick={this.handleShowDeleteYear}
                    >
                        <img src="../delete.png" alt="delete_year" />刪除年份
                    </Button>
                </div>

                {/* 年份方框卡片列表 (依年份最新排前面) */}
                <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '20px',
                    padding: '10px 0'
                }}>
                    {this.state.lightList.length === 0 ? (
                        <div style={{ color: '#888', padding: '20px', fontSize: '16px' }}>
                            尚無任何年份資料，請點擊上方「新增年份」建立！
                        </div>
                    ) : (
                        this.state.lightList.map((light) => (
                            <div
                                key={light.id}
                                onClick={() => this.handleSelectYearBox(light)}
                                style={{
                                    width: '160px',
                                    height: '110px',
                                    backgroundColor: '#ffffff',
                                    border: '2px solid #007bff',
                                    borderRadius: '10px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    boxShadow: '0 4px 8px rgba(0, 123, 255, 0.15)',
                                    transition: 'all 0.2s ease-in-out',
                                    userSelect: 'none'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'translateY(-4px)';
                                    e.currentTarget.style.boxShadow = '0 8px 16px rgba(0, 123, 255, 0.3)';
                                    e.currentTarget.style.backgroundColor = '#f0f7ff';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 123, 255, 0.15)';
                                    e.currentTarget.style.backgroundColor = '#ffffff';
                                }}
                            >
                                <span style={{ fontSize: '28px', fontWeight: 'bold', color: '#007bff' }}>
                                    {light.year}
                                </span>
                                <span style={{ fontSize: '14px', color: '#666', marginTop: '6px' }}>
                                    點燈管理 →
                                </span>
                            </div>
                        ))
                    )}
                </div>

                {/* 新增年份 Dialog */}
                <Modal show={this.state.showAddYear} onHide={this.handleCloseAddYear}>
                    <Modal.Header closeButton>
                        <Modal.Title>新增點燈年份</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <Form horizontal>
                            <FormGroup>
                                <Col componentClass={ControlLabel} sm={3}>
                                    *西元年份:
                                </Col>
                                <Col sm={8}>
                                    <FormControl
                                        type="text"
                                        placeholder="請輸入西元年 (例: 2026)..."
                                        value={this.state.newYear}
                                        onChange={this.handleYearChange}
                                        maxLength={4}
                                    />
                                </Col>
                            </FormGroup>
                        </Form>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button bsStyle="primary" onClick={this.submitAddYear}>確認</Button>
                        <Button onClick={this.handleCloseAddYear}>取消</Button>
                    </Modal.Footer>
                </Modal>

                {/* 刪除年份 Dialog（雙重防誤觸確認） */}
                <Modal show={this.state.showDeleteYear} onHide={this.handleCloseDeleteYear}>
                    <Modal.Header closeButton>
                        <Modal.Title>刪除點燈年份</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <div style={{
                            backgroundColor: '#fff3cd',
                            border: '1px solid #ffeeba',
                            color: '#856404',
                            padding: '10px 12px',
                            borderRadius: '4px',
                            marginBottom: '15px',
                            fontSize: '13px'
                        }}>
                            ⚠️ 注意：刪除年份將會連同該年度底下的<strong>所有點燈收據與名冊資料</strong>一併永久刪除，且無法復原！
                        </div>
                        <Form horizontal>
                            <FormGroup>
                                <Col componentClass={ControlLabel} sm={4}>
                                    *選擇年份:
                                </Col>
                                <Col sm={7}>
                                    <FormControl
                                        componentClass="select"
                                        value={this.state.deleteLightOid}
                                        onChange={(e) => this.setState({
                                            deleteLightOid: e.target.value,
                                            confirmDeleteYearInput: ''
                                        })}
                                    >
                                        {this.state.lightList.map((l) => (
                                            <option key={l.id} value={l.id}>{l.year} 年度</option>
                                        ))}
                                    </FormControl>
                                </Col>
                            </FormGroup>
                            <FormGroup>
                                <Col componentClass={ControlLabel} sm={4}>
                                    *輸入年份確認:
                                </Col>
                                <Col sm={7}>
                                    <FormControl
                                        type="text"
                                        maxLength={4}
                                        placeholder={selectedDeleteTarget ? `請輸入 ${selectedDeleteTarget.year} 確認刪除...` : ''}
                                        value={this.state.confirmDeleteYearInput}
                                        onChange={(e) => this.setState({ confirmDeleteYearInput: e.target.value })}
                                    />
                                </Col>
                            </FormGroup>
                        </Form>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button
                            bsStyle="danger"
                            disabled={!isDeleteConfirmed}
                            onClick={this.submitDeleteYear}
                        >
                            確認永久刪除
                        </Button>
                        <Button onClick={this.handleCloseDeleteYear}>取消</Button>
                    </Modal.Footer>
                </Modal>
            </div>
        );
    }
}

export default Light;
