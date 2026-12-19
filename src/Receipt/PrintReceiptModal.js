import React from 'react';
import { Modal, Button } from 'react-bootstrap';
import { convertToChineseCurrency, formatRocDate } from './receiptUtils.js';
import './PrintReceiptModal.css';

class PrintReceiptModal extends React.Component {

    handlePrint = () => {
        const printableArea = document.getElementById('receipt-printable-area');
        if (!printableArea) return;

        // 建立或取得隱藏的列印專用 iframe，避免 Bootstrap Modal 的 overflow 與 fixed 樣式干擾列印引擎
        let printIframe = document.getElementById('receipt-print-iframe');
        if (!printIframe) {
            printIframe = document.createElement('iframe');
            printIframe.id = 'receipt-print-iframe';
            printIframe.style.position = 'fixed';
            printIframe.style.right = '0';
            printIframe.style.bottom = '0';
            printIframe.style.width = '0';
            printIframe.style.height = '0';
            printIframe.style.border = 'none';
            document.body.appendChild(printIframe);
        }

        const iframeDoc = printIframe.contentWindow.document;
        iframeDoc.open();
        iframeDoc.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>感謝狀列印</title><style>
@page {
    size: 9.5in 5.5in;
    margin: 0;
}
* {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
}
html, body {
    margin: 0 !important;
    padding: 0 !important;
    width: 9.5in !important;
    height: 5.5in !important;
    overflow: hidden !important;
    background: #ffffff;
    font-family: "DFKai-SB", "BiauKai", "標楷體", "Kaiti TC", serif;
}
.receipt-certificate-container {
    width: 178mm;
    height: 132mm;
    position: relative;
    margin: 0 0 0 14.5mm;
    padding: 0;
    overflow: hidden;
    background-color: #ffffff;
    page-break-inside: avoid;
    break-inside: avoid;
    page-break-after: avoid;
    break-after: avoid;
}
.receipt-vcol {
    writing-mode: vertical-rl;
    text-orientation: upright;
    position: absolute;
    box-sizing: border-box;
    color: #111111;
    line-height: 1;
}
</style></head><body>${printableArea.outerHTML}</body></html>`);
        iframeDoc.close();

        // 等候 iframe DOM 與樣式就緒後呼叫列印
        setTimeout(() => {
            printIframe.contentWindow.focus();
            printIframe.contentWindow.print();
        }, 250);
    }

    render() {
        const { show, onHide, receipt } = this.props;
        if (!receipt) return null;

        const chineseAmount = convertToChineseCurrency(receipt.total);
        const roc = formatRocDate(receipt.date);
        const nameLen = (receipt.believerName || '').length;

        return (
            <Modal show={show} onHide={onHide} bsSize="large" dialogClassName="receipt-modal-dialog">
                <Modal.Header closeButton className="no-print">
                    <Modal.Title>感謝狀列印預覽 (中一刀 9.5" × 5.5")</Modal.Title>
                </Modal.Header>
                <Modal.Body style={{ overflow: 'auto', background: '#e9ecef', padding: '25px', textAlign: 'center' }}>
                    <div id="receipt-printable-area" className="receipt-certificate-container">
                        {/* 樣式 A：純粹雙線框（1px 細線，上 5mm、下 5mm、左 6mm、右 4mm） */}
                        <div style={{
                            position: 'absolute',
                            top: '5mm',
                            bottom: '5mm',
                            left: '6mm',
                            right: '4mm',
                            border: '1px solid #111',
                            boxSizing: 'border-box',
                            pointerEvents: 'none'
                        }} />

                        {/* 內層框線 (1px 細線，距外框 2.5mm) */}
                        <div style={{
                            position: 'absolute',
                            top: '7.5mm',
                            bottom: '7.5mm',
                            left: '8.5mm',
                            right: '6.5mm',
                            border: '1px solid #111',
                            boxSizing: 'border-box',
                            pointerEvents: 'none'
                        }} />

                        {/* 第一欄：感謝狀 (右側垂直置中，大字粗體，字距 20px) */}
                        <div className="receipt-vcol" style={{
                            right: '11mm',
                            top: '26mm',
                            fontSize: '42px',
                            fontWeight: 'bold',
                            letterSpacing: '20px'
                        }}>
                            感謝狀
                        </div>

                        {/* 第二欄：茲由 姓名 善信大德，(最多支援7個字元不跑版) */}
                        <div className="receipt-vcol" style={{
                            right: '29mm',
                            top: '11mm',
                            fontSize: '24px',
                            letterSpacing: nameLen >= 6 ? '1px' : '2.5px'
                        }}>
                            茲由　<span style={{ fontSize: nameLen >= 7 ? '24px' : '26px' }}>{receipt.believerName}</span>　善信大德，
                        </div>

                        {/* 第三欄：虔誠樂捐本宮香油錢 */}
                        <div className="receipt-vcol" style={{
                            right: '45mm',
                            top: '11mm',
                            fontSize: '24px',
                            letterSpacing: '4px'
                        }}>
                            虔誠樂捐本宮香油錢
                        </div>

                        {/* 第四欄：新台幣 金額大寫 */}
                        <div className="receipt-vcol" style={{
                            right: '61mm',
                            top: '11mm',
                            fontSize: '24px',
                            letterSpacing: chineseAmount.length >= 8 ? '1px' : '3px'
                        }}>
                            新台幣　<span style={{ fontSize: '25px' }}>{chineseAmount}</span>。
                        </div>

                        {/* 第五欄：特具此狀感謝 */}
                        <div className="receipt-vcol" style={{
                            right: '77mm',
                            top: '11mm',
                            fontSize: '24px',
                            letterSpacing: '5px'
                        }}>
                            特具此狀感謝
                        </div>

                        {/* 第六欄：此　狀 (位於中上方，粗體) */}
                        <div className="receipt-vcol" style={{
                            right: '96mm',
                            top: '20mm',
                            fontSize: '30px',
                            fontWeight: 'bold',
                            letterSpacing: '16px'
                        }}>
                            此　狀
                        </div>

                        {/* 第七欄：新竹市朝山靈德宮管理委員會 (位於此狀左下方，非粗體) */}
                        <div className="receipt-vcol" style={{
                            right: '113mm',
                            top: '32mm',
                            fontSize: '19px',
                            letterSpacing: '2px'
                        }}>
                            新竹市朝山靈德宮管理委員會
                        </div>

                        {/* 第八欄：經手人 (位於左下角，非粗體) */}
                        <div className="receipt-vcol" style={{
                            right: '129mm',
                            bottom: '14mm',
                            fontSize: '17px',
                            letterSpacing: '1px'
                        }}>
                            經手人：<span>{receipt.handler}</span>
                        </div>

                        {/* 第九欄：中華民國 年 月 日 (最左側欄，單行直排不折行，非粗體) */}
                        <div className="receipt-vcol" style={{
                            left: '14mm',
                            top: '12mm',
                            fontSize: '17px',
                            letterSpacing: '2px',
                            whiteSpace: 'nowrap'
                        }}>
                            中華民國　{roc.yearChinese}　年　{roc.monthChinese}　月　{roc.dayChinese}　日
                        </div>
                    </div>
                </Modal.Body>
                <Modal.Footer className="no-print">
                    <Button bsStyle="primary" onClick={this.handlePrint}>
                        <span role="img" aria-label="print">🖨️</span> 列印感謝狀
                    </Button>
                    <Button onClick={onHide}>關閉</Button>
                </Modal.Footer>
            </Modal>
        );
    }
}

export default PrintReceiptModal;
