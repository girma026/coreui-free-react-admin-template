import React, { useState, useEffect, useRef } from "react";
import {
    CCard,
    CCardBody,
    CCardHeader,
    CCol,
    CRow,
    CTable,
    CTableBody,
    CTableHead,
    CTableHeaderCell,
    CTableRow,
    CButton,
    CBadge,
    CSpinner,
    CAvatar,
    CFormInput,
    CFormLabel,
    CPagination,
    CPaginationItem,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import {
    cilPrint,
    cilCloudDownload,
    cilArrowLeft,
    cilUser,
    cilCamera,
    cilPhone,
    cilSearch,
} from "@coreui/icons";
import { useNavigate } from "react-router-dom";
import cameramanService from "../../services/cameramanService";
import { message } from "antd";
import { BASE_URL } from "../../api/axios";
import html2pdf from "html2pdf.js";
import "../shared/ManagementPages.css";

// Helper to fix potential local URLs stored in DB
const getImageUrl = (imagePath) => {
    if (!imagePath) return "";
    if (imagePath.startsWith("http")) {
        const url = new URL(imagePath);
        return `${BASE_URL}${url.pathname}`;
    }
    return `${BASE_URL}${imagePath}`;
};

const CameramanReport = () => {
    const [data, setData] = useState([]);
    const [allData, setAllData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchText, setSearchText] = useState("");
    const [stats, setStats] = useState({
        total: 0,
        withCamera: 0,
        withoutCamera: 0,
    });

    // --- Pagination States ---
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(15);

    const navigate = useNavigate();
    const reportRef = useRef();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const response = await cameramanService.getAllCameramen();
            const items = response.data.cameramen || response.data || [];
            setAllData(items);
            setData(items);
            calculateStats(items);
        } catch (error) {
            console.error("Error fetching report data:", error);
            message.error("መረጃውን ማግኘት አልተቻለም");
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = (items) => {
        const total = items.length;
        const withCamera = items.filter(cm => cm.CameraId).length;
        const withoutCamera = total - withCamera;

        setStats({
            total,
            withCamera,
            withoutCamera,
        });
    };

    useEffect(() => {
        const filtered = allData.filter((cm) => {
            const search = searchText.toLowerCase();
            return (
                (cm.FullName || "").toLowerCase().includes(search) ||
                (cm.ContactNumber || "").toLowerCase().includes(search) ||
                (cm.CameraBrand || "").toLowerCase().includes(search) ||
                (cm.CameraSerialNumber || "").toLowerCase().includes(search)
            );
        });
        setData(filtered);
        calculateStats(filtered);
        setCurrentPage(1); // Reset to first page on search
    }, [searchText, allData]);

    const paginatedData = data.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    const handlePrint = () => {
        window.print();
    };

    const handleGeneratePDF = async () => {
        const element = reportRef.current;

        // Store current pagination state
        const originalPage = currentPage;
        const originalPageSize = pageSize;

        // Temporarily set to show all data
        setPageSize(data.length);
        setCurrentPage(1);

        // Wait for React to render all data
        await new Promise(resolve => setTimeout(resolve, 600));

        // Hide pagination controls after data is rendered - use multiple methods
        const paginationElements = element.querySelectorAll('.no-print');
        paginationElements.forEach(el => {
            el.style.display = 'none';
            el.style.visibility = 'hidden';
            el.style.opacity = '0';
            el.style.height = '0';
            el.style.overflow = 'hidden';
        });

        // Wait for DOM to update after hiding elements
        await new Promise(resolve => setTimeout(resolve, 200));

        const opt = {
            margin: [10, 10, 10, 10],
            filename: `cameraman_report_${new Date().toISOString().split('T')[0]}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: {
                scale: 2,
                useCORS: true,
                letterRendering: true,
                logging: false,
                onclone: (clonedDoc) => {
                    // Extra safety: hide no-print elements in cloned document
                    const clonedNoPrint = clonedDoc.querySelectorAll('.no-print');
                    clonedNoPrint.forEach(el => {
                        el.style.display = 'none';
                        el.remove();
                    });
                }
            },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
            pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
        };

        try {
            await html2pdf().set(opt).from(element).save();
            message.success("PDF ፋይል በተሳካ ሁኔታ ወርዷል");
        } catch (error) {
            console.error("PDF generation error:", error);
            message.error("PDF ማውረድ አልተሳካም");
        } finally {
            // Restore original pagination state
            setPageSize(originalPageSize);
            setCurrentPage(originalPage);

            // Restore pagination controls visibility
            paginationElements.forEach(el => {
                el.style.display = '';
                el.style.visibility = '';
                el.style.opacity = '';
                el.style.height = '';
                el.style.overflow = '';
            });
        }
    };

    const handleExportCSV = () => {
        const headers = ["ሙሉ ስም", "ስልክ ቁጥር", "የተመደበ ካሜራ", "ሴሪያል ቁጥር"];
        const rows = data.map(item => [
            item.FullName || "-",
            item.ContactNumber || "-",
            item.CameraBrand || "አልተመደበም",
            item.CameraSerialNumber || "-"
        ]);

        let csvContent = "data:text/csv;charset=utf-8,\uFEFF"
            + headers.join(",") + "\n"
            + rows.map(e => e.join(",")).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `cameraman_report_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        message.success("CSV ፋይል በተሳካ ሁኔታ ወርዷል");
    };

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ height: '80vh' }}>
                <CSpinner color="primary" variant="grow" />
                <span className="ms-3 fw-bold">ሪፖርቱ እየተዘጋጀ ነው...</span>
            </div>
        );
    }

    return (
        <div className="premium-container management-modern p-4">
            {/* Action Bar - Hidden during print */}
            <div className="report-action-bar d-flex justify-content-between align-items-center mb-4 p-3 no-print">
                <CButton
                    color="light"
                    className="shadow-sm d-flex align-items-center gap-2"
                    onClick={() => navigate(-1)}
                >
                    <CIcon icon={cilArrowLeft} />
                    <span>ተመለስ</span>
                </CButton>

                <div className="d-flex align-items-center gap-3 bg-light p-2 px-3 rounded-4 border shadow-sm flex-grow-1 mx-4" style={{ maxWidth: '400px' }}>
                    <CIcon icon={cilSearch} className="text-muted" />
                    <CFormInput
                        type="text"
                        placeholder="በስም ወይም በስልክ ፈልግ..."
                        variant="borderless"
                        className="bg-transparent border-0 shadow-none p-0"
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                    />
                </div>

                <div className="d-flex gap-2">
                
                    <CButton
                        color="success"
                        className="shadow-sm d-flex align-items-center gap-2"
                        onClick={handleGeneratePDF}
                    >
                        <CIcon icon={cilCloudDownload} />
                        <span>PDF አውርድ</span>
                    </CButton>
                    <CButton
                        color="primary"
                        className="shadow-sm d-flex align-items-center gap-2"
                        onClick={handlePrint}
                    >
                        <CIcon icon={cilPrint} />
                        <span>አትም (Print)</span>
                    </CButton>
                </div>
            </div>

            <div className="management-summary report-summary no-print">
                <div className="management-summary-card primary">
                    <span className="summary-icon"><CIcon icon={cilUser} /></span>
                    <span><strong>{stats.total}</strong><small>ጠቅላላ ባለሙያዎች</small></span>
                </div>
                <div className="management-summary-card success">
                    <span className="summary-icon"><CIcon icon={cilCamera} /></span>
                    <span><strong>{stats.withCamera}</strong><small>ካሜራ የተመደበላቸው</small></span>
                </div>
                <div className="management-summary-card warning">
                    <span className="summary-icon"><CIcon icon={cilPhone} /></span>
                    <span><strong>{stats.withoutCamera}</strong><small>ካሜራ ያልተመደበላቸው</small></span>
                </div>
            </div>

            {/* Printable Report Content */}
            <div className="printable-report bg-white p-5 rounded-4 shadow-sm" ref={reportRef}>
                {/* Report Header */}
                <div className="text-center mb-5">
                    <div className="d-flex justify-content-center align-items-center gap-3 mb-3">
                        <div className="refined-icon-box bg-primary text-white p-3 rounded-circle shadow">
                            <CIcon icon={cilUser} size="xl" />
                        </div>
                        <h1 className="fw-bold mb-0">የካሜራ ባለሙያዎች ሙሉ ሪፖርት</h1>
                    </div>
                    <p className="text-muted">የወጣበት ቀን፡ {new Date().toLocaleDateString('et-ET')} {new Date().toLocaleTimeString()}</p>
                    <hr className="my-4 opacity-10" />
                </div>

                {/* Report Table */}
                <div className="table-responsive">
                    <CTable align="middle" className="report-table" bordered>
                        <CTableHead className="bg-light">
                            <CTableRow>
                                <CTableHeaderCell className="py-3">ተ.ቁ</CTableHeaderCell>
                                <CTableHeaderCell className="py-3">ሙሉ ስም</CTableHeaderCell>
                                <CTableHeaderCell className="py-3">ስልክ ቁጥር</CTableHeaderCell>
                                <CTableHeaderCell className="py-3">የተመደበ ካሜራ</CTableHeaderCell>
                                <CTableHeaderCell className="py-3">ሴሪያል ቁጥር</CTableHeaderCell>
                            </CTableRow>
                        </CTableHead>
                        <CTableBody>
                            {paginatedData.length > 0 ? (
                                paginatedData.map((item, index) => (
                                    <CTableRow key={item.CameramanId}>
                                        <td className="fw-bold text-muted">{(currentPage - 1) * pageSize + index + 1}</td>
                                        <td><span className="fw-bold">{item.FullName}</span></td>
                                        <td>
                                            <div className="d-flex align-items-center gap-2">
                                                <CIcon icon={cilPhone} size="sm" className="text-muted" />
                                                <span>{item.ContactNumber || "-"}</span>
                                            </div>
                                        </td>
                                        <td>
                                            {item.CameraBrand ? (
                                                <span className="text-primary fw-medium">{item.CameraBrand}</span>
                                            ) : (
                                                <span className="text-muted small italic">አልተመደበም</span>
                                            )}
                                        </td>
                                        <td>{item.CameraSerialNumber || "-"}</td>
                                    </CTableRow>
                                ))
                            ) : (
                                <CTableRow>
                                    <td colSpan="5" className="text-center py-4">ምንም መረጃ የለም</td>
                                </CTableRow>
                            )}
                        </CTableBody>
                    </CTable>
                </div>

                {/* Pagination Controls - Hidden during print */}
                <div className="d-flex justify-content-between align-items-center mt-4 no-print">
                    <div className="text-muted small fw-bold">
                        ከ <span className="text-dark">{data.length}</span> ባለሙያዎች ውስጥ <span className="text-dark">{((currentPage - 1) * pageSize) + 1}</span> -{" "}
                        <span className="text-dark">{Math.min(currentPage * pageSize, data.length)}</span> በማሳየት ላይ
                    </div>
                    <CPagination className="mb-0">
                        <CPaginationItem
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage(currentPage - 1)}
                            style={{ cursor: 'pointer' }}
                        >
                            ቀዳሚ
                        </CPaginationItem>
                        {[...Array(Math.ceil(data.length / pageSize))].map((_, i) => (
                            <CPaginationItem
                                key={i + 1}
                                active={currentPage === i + 1}
                                onClick={() => setCurrentPage(i + 1)}
                                style={{ cursor: 'pointer' }}
                            >
                                {i + 1}
                            </CPaginationItem>
                        ))}
                        <CPaginationItem
                            disabled={currentPage * pageSize >= data.length}
                            onClick={() => setCurrentPage(currentPage + 1)}
                            style={{ cursor: 'pointer' }}
                        >
                            ቀጣይ
                        </CPaginationItem>
                    </CPagination>
                </div>

                {/* Report Footer - Signature Section */}
                <div className="mt-5 pt-5 d-flex justify-content-between border-top">
                    <div>
                        <p className="mb-1 small text-muted text-uppercase fw-bold">ሪፖርት ያቀረበው</p>
                        <div className="mt-4" style={{ width: '200px', borderBottom: '1px solid #000' }}></div>
                        <p className="mt-2 fw-bold">ፊርማ</p>
                    </div>
                    <div className="text-end">
                        <p className="mb-1 small text-muted text-uppercase fw-bold">ያረጋገጠው</p>
                        <div className="mt-4 ms-auto" style={{ width: '200px', borderBottom: '1px solid #000' }}></div>
                        <p className="mt-2 fw-bold">ፊርማ</p>
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                @media print {
                    .no-print, .sidebar, .header, .footer {
                        display: none !important;
                    }
                    body {
                        background-color: white !important;
                        margin: 0;
                        padding: 0;
                    }
                    .premium-container {
                        padding: 0 !important;
                        margin: 0 !important;
                    }
                    .printable-report {
                        box-shadow: none !important;
                        padding: 0 !important;
                        border: none !important;
                    }
                    .report-table thead th {
                        background-color: #f8f9fa !important;
                        -webkit-print-color-adjust: exact;
                    }
                }
                .report-table th {
                    font-size: 0.85rem;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }
                .report-table td {
                    font-size: 0.9rem;
                    padding: 0.75rem !important;
                }
            ` }} />
        </div>
    );
};

export default CameramanReport;
