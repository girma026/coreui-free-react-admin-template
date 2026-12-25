import React, { useState, useEffect } from "react";
import {
    CCard,
    CCardBody,
    CCardHeader,
    CCol,
    CRow,
    CTable,
    CTableBody,
    CTableDataCell,
    CTableHead,
    CTableHeaderCell,
    CTableRow,
    CButton,
    CBadge,
    CSpinner,
    COffcanvas,
    COffcanvasHeader,
    COffcanvasTitle,
    COffcanvasBody,
    CForm,
    CFormInput,
    CFormLabel,
    CInputGroup,
    CInputGroupText,
    CFormSelect,
    CPagination,
    CPaginationItem,
    CTooltip,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import {
    cilPencil,
    cilTrash,
    cilPlus,
    cilDevices,
    cilSave,
    cilSearch,
    cilX,
    cilQrCode,
    cilPrint,
} from "@coreui/icons";
import dmngService from "../../services/dmngService";
import permissionService from "../../services/permissionService";
import userService from "../../services/userService";
import { BASE_URL } from "../../api/axios";
import "../shared/ManagementPages.css";

const DMNGManagement = () => {
    // --- List & UI States ---
    const [dmngs, setDmngs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchText, setSearchText] = useState("");

    // --- Pagination States ---
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalItems, setTotalItems] = useState(0);

    // --- Sorting States ---
    const [sortField, setSortField] = useState("DMNGId");
    const [sortOrder, setSortOrder] = useState("desc");

    // --- Form & Drawer States ---
    const [visible, setVisible] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [editId, setEditId] = useState(null);
    const [formData, setFormData] = useState({
        SerialNumber: "",
        QrCodeUrl: "",
    });

    // --- QR Code & Success Flow States ---
    const [generatedQrCodeUrl, setGeneratedQrCodeUrl] = useState("");
    const [showQrCodeView, setShowQrCodeView] = useState(false);
    const [statusMessage, setStatusMessage] = useState("");
    const [isError, setIsError] = useState(false);

    // --- Permission State ---
    const [permissions, setPermissions] = useState({
        can_create: false,
        can_view: true,
        can_edit: false,
        can_delete: false,
    });
    const NAV_MENU_ID = 3; // DMNGs

    // Fetch permissions once
    useEffect(() => {
        fetchPermissions();
    }, []);

    // Debounced fetch effect
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchDMNGs();
        }, 500);

        return () => clearTimeout(timer);
    }, [searchText, sortField, sortOrder, currentPage, pageSize]);

    // Handle search/sort/pageSize changes to reset page to 1
    useEffect(() => {
        setCurrentPage(1);
    }, [searchText, sortField, sortOrder, pageSize]);

    const fetchPermissions = async () => {
        try {
            const currentUser = userService.getCurrentUser();
            if (currentUser && currentUser.id) {
                const userPerms = await permissionService.getPermissionsByUserId(currentUser.id);
                const modulePerm = userPerms.find((p) => p.nav_menuId === NAV_MENU_ID);

                if (modulePerm) {
                    setPermissions({
                        can_create: modulePerm.can_create,
                        can_view: modulePerm.can_view,
                        can_edit: modulePerm.can_edit,
                        can_delete: modulePerm.can_delete,
                    });
                }
            }
        } catch (error) {
            console.error("Error fetching permissions:", error);
        }
    };

    const fetchDMNGs = async () => {
        try {
            setLoading(true);
            const response = await dmngService.getAllDMNGs();
            let data = response.data.dmngs || response.data || [];

            // Client-side filtering
            if (searchText) {
                data = data.filter((dmng) => {
                    const search = searchText.toLowerCase();
                    return (dmng.SerialNumber || "").toLowerCase().includes(search);
                });
            }

            // Client-side sorting
            data.sort((a, b) => {
                const aVal = a[sortField] || "";
                const bVal = b[sortField] || "";

                if (sortOrder === "asc") {
                    return aVal > bVal ? 1 : -1;
                } else {
                    return aVal < bVal ? 1 : -1;
                }
            });

            // Set total items for pagination
            setTotalItems(data.length);

            // Client-side pagination
            const startIndex = (currentPage - 1) * pageSize;
            const paginatedData = data.slice(startIndex, startIndex + pageSize);

            setDmngs(paginatedData);
        } catch (error) {
            console.error("Error fetching DMNGs:", error);
            setDmngs([]);
            setTotalItems(0);
        } finally {
            setLoading(false);
        }
    };

    const handleSort = (field) => {
        if (sortField === field) {
            setSortOrder(sortOrder === "asc" ? "desc" : "asc");
        } else {
            setSortField(field);
            setSortOrder("asc");
        }
    };

    // --- Action Handlers ---

    const handleAddClick = () => {
        setEditId(null);
        setFormData({
            SerialNumber: "",
            QrCodeUrl: "",
        });
        setGeneratedQrCodeUrl("");
        setShowQrCodeView(false);
        setStatusMessage("");
        setIsError(false);
        setVisible(true);
    };

    const handleEditClick = (dmng) => {
        setEditId(dmng.DMNGId || dmng.id);
        setFormData({
            SerialNumber: dmng.SerialNumber || "",
            QrCodeUrl: dmng.QrCodeUrl || "",
        });
        setShowQrCodeView(false);
        setStatusMessage("");
        setIsError(false);
        setVisible(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("ይህንን DMNG ለመሰረዝ እርግጠኛ ነዎት?")) {
            try {
                await dmngService.deleteDMNG(id);
                fetchDMNGs();
            } catch (error) {
                console.error("Error deleting DMNG:", error);
            }
        }
    };

    const handlePrintQR = (dmng = null) => {
        const qrUrl = dmng
            ? `${BASE_URL}/uploads/DMNG/${dmng.SerialNumber}.png`
            : generatedQrCodeUrl;

        if (!qrUrl) return;

        const printWindow = window.open("", "_blank");
        if (printWindow) {
            printWindow.document.write(`
        <html>
          <head> 
            <style>
              @page { size: auto; margin: 0mm; }
              body { margin: 0; padding: 10px; display: flex; flex-direction: column; align-items: center; justify-content: center; font-family: Arial, sans-serif; }
              img { max-width: 100%; height: auto; display: block; }
            </style>
          </head>
          <body>
            <img src="${qrUrl}" onload="window.print(); window.close();" onerror="window.close();" />
          </body>
        </html>
      `);
            printWindow.document.close();
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setStatusMessage("");
        setIsError(false);

        try {
            if (editId) {
                await dmngService.updateDMNG(editId, formData);
                setStatusMessage("የDMNG መረጃ በተሳካ ሁኔታ ተሻሽሏል።");
                setTimeout(() => {
                    setVisible(false);
                    fetchDMNGs();
                }, 1500);
            } else {
                const response = await dmngService.createDMNG(formData);
                setGeneratedQrCodeUrl(response.data.dmng.QrCodeUrl);
                setStatusMessage("DMNG በተሳካ ሁኔታ ተመዝግቧል።");
                setShowQrCodeView(true);
            }
        } catch (error) {
            setIsError(true);
            const errorMsg = error.response?.data?.message || "";
            if (errorMsg.includes("SerialNumber") || error.response?.status === 409) {
                setStatusMessage("ይህ ሴሪያል ቁጥር ቀደም ብሎ ተመዝግቧል።");
            } else {
                setStatusMessage("DMNG በመመዝገብ ላይ ስህተት ተፈጥሯል።");
            }
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <CSpinner color="primary" />;

    if (!permissions.can_view) {
        return (
            <div className="premium-container p-4">
                <CCard className="premium-card border-0">
                    <CCardBody className="p-5 text-center">
                        <h3 className="text-danger">መግባት አይፈቀድም</h3>
                        <p className="text-muted">ይህንን ሞጁል ለማየት የሚያስችል ፈቃድ የሉዎትም።</p>
                    </CCardBody>
                </CCard>
            </div>
        );
    }

    return (
        <div className="premium-container management-modern p-4">
            <CRow>
                <CCol xs={12}>
                    <div className="management-summary">
                        <div className="management-summary-card primary">
                            <span className="summary-icon"><CIcon icon={cilDevices} /></span>
                            <span><strong>{totalItems}</strong><small>ጠቅላላ DMNG</small></span>
                        </div>
                        <div className="management-summary-card success">
                            <span className="summary-icon"><CIcon icon={cilQrCode} /></span>
                            <span><strong>{dmngs.filter((dmng) => dmng.QrCodeUrl).length}</strong><small>የQR ኮድ ያላቸው</small></span>
                        </div>
                        <div className="management-summary-card warning">
                            <span className="summary-icon"><CIcon icon={cilDevices} /></span>
                            <span><strong>{dmngs.length}</strong><small>በአሁኑ ገጽ ያሉ</small></span>
                        </div>
                    </div>
                    <CCard className="premium-card border-0">
                        <CCardHeader className="premium-header-refined px-4 py-3 border-0 bg-white">
                            <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-4">
                                <div className="d-flex align-items-center gap-3">
                                    <div className="refined-icon-box shadow-sm">
                                        <CIcon icon={cilDevices} size="lg" />
                                    </div>
                                    <h3 className="mb-0 fw-bold header-title">የDMNG ዝርዝር</h3>
                                </div>

                                <div className="d-flex align-items-center flex-grow-1 mx-md-4 w-100" style={{ maxWidth: '500px' }}>
                                    <div className="refined-search-container w-100">
                                        <CIcon icon={cilSearch} className="refined-search-icon" />
                                        <input
                                            type="text"
                                            className="refined-search-input"
                                            placeholder="በሴሪያል ቁጥር ይፈልጉ..."
                                            value={searchText}
                                            onChange={(e) => setSearchText(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="d-flex align-items-center gap-2">
                                    <button className="refined-add-btn shadow-sm" onClick={handleAddClick}>
                                        <CIcon icon={cilPlus} />
                                        <span>DMNG ጨምር</span>
                                    </button>
                                </div>
                            </div>
                        </CCardHeader>

                        <CCardBody className="p-0">
                            {loading ? (
                                <div className="text-center p-5">
                                    <CSpinner color="primary" variant="grow" />
                                    <p className="mt-3 text-muted fw-bold">መረጃዎችን በማመሳሰል ላይ...</p>
                                </div>
                            ) : (
                                <>
                                    <CTable align="middle" className="premium-table" hover responsive>
                                        <thead>
                                            <tr>
                                                <th className="">ተ.ቁ</th>
                                                <th className="sortable" onClick={() => handleSort('SerialNumber')}>
                                                    ሴሪያል ቁጥር
                                                    <div className="sort-indicator">
                                                        <div className={`sort-arrow up ${sortField === 'SerialNumber' && sortOrder === 'asc' ? 'active' : ''}`}></div>
                                                        <div className={`sort-arrow down ${sortField === 'SerialNumber' && sortOrder === 'desc' ? 'active' : ''}`}></div>
                                                    </div>
                                                </th>
                                                <th>QR ኮድ</th>
                                                <th className="text-center">ተግባራት</th>
                                            </tr>
                                        </thead>
                                        <CTableBody>
                                            {dmngs.length > 0 ? (
                                                dmngs.map((dmng, index) => {
                                                    const actualIndex = (currentPage - 1) * pageSize + index;
                                                    return (
                                                        <tr key={dmng.DMNGId}>
                                                            <td>
                                                                <span className="text-muted fw-bold">
                                                                    {(actualIndex + 1).toString().padStart(2, '0')}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                <span className="serial-tag">{dmng.SerialNumber}</span>
                                                            </td>
                                                            <td>
                                                                {dmng.QrCodeUrl ? (
                                                                    <div>
                                                                        <img
                                                                            src={`${BASE_URL}/uploads/DMNG/${dmng.SerialNumber}.png`}
                                                                            alt="QR"
                                                                            className="img-fluid rounded-3"
                                                                            style={{ width: '50px' }}
                                                                        />
                                                                    </div>
                                                                ) : (
                                                                    <span className="text-muted">QR የለም</span>
                                                                )}
                                                            </td>
                                                            <td className="text-center">
                                                                <div className="action-button-group" style={{ justifyContent: 'center' }}>

                                                                    {permissions.can_edit && (
                                                                        <CTooltip content="መረጃ አሻሽል">
                                                                            <button className="btn-action edit" onClick={() => handleEditClick(dmng)}>
                                                                                <CIcon icon={cilPencil} />
                                                                            </button>
                                                                        </CTooltip>
                                                                    )}
                                                                    {permissions.can_delete && (
                                                                        <CTooltip content="ሰርዝ">
                                                                            <button className="btn-action delete" onClick={() => handleDelete(dmng.DMNGId || dmng.id)}>
                                                                                <CIcon icon={cilTrash} />
                                                                            </button>
                                                                        </CTooltip>
                                                                    )}

                                                                    <CTooltip content="QR አትም">
                                                                        <button className="btn-action print" onClick={() => handlePrintQR(dmng)}>
                                                                            <CIcon icon={cilPrint} />
                                                                        </button>
                                                                    </CTooltip>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    );
                                                })
                                            ) : (
                                                <tr>
                                                    <td colSpan="4" className="text-center py-5">
                                                        <CIcon icon={cilDevices} size="3xl" className="mb-3 text-muted opacity-20" />
                                                        <h5 className="fw-bold text-dark">ምንም DMNG አልተገኘም</h5>
                                                    </td>
                                                </tr>
                                            )}
                                        </CTableBody>
                                    </CTable>

                                    <div className="pagination-container d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
                                        <div className="text-muted small fw-bold">
                                            ከ <span className="text-dark">{totalItems}</span> መሣሪያዎች ውስጥ <span className="text-dark">{((currentPage - 1) * pageSize) + 1}</span> -{" "}
                                            <span className="text-dark">{Math.min(currentPage * pageSize, totalItems)}</span> በማሳየት ላይ
                                        </div>
                                        <CPagination className="custom-pagination mb-0">
                                            <CPaginationItem
                                                disabled={currentPage === 1}
                                                onClick={() => setCurrentPage(currentPage - 1)}
                                            >
                                                ቀዳሚ
                                            </CPaginationItem>
                                            <CPaginationItem active>{currentPage}</CPaginationItem>
                                            <CPaginationItem
                                                disabled={currentPage * pageSize >= totalItems}
                                                onClick={() => setCurrentPage(currentPage + 1)}
                                            >
                                                ቀጣይ
                                            </CPaginationItem>
                                        </CPagination>
                                    </div>
                                </>
                            )}
                        </CCardBody>
                    </CCard>
                </CCol>

                <COffcanvas
                    placement="end"
                    visible={visible}
                    onHide={() => setVisible(false)}
                    className="border-0 shadow-lg"
                    style={{ width: '450px', borderRadius: '32px 0 0 32px' }}
                >
                    <COffcanvasHeader className="pt-5 px-5 pb-0">
                        <COffcanvasTitle className="fw-bold fs-2 text-dark">
                            {showQrCodeView ? "የDMNG QR ኮድ" : editId ? "DMNG አሻሽል" : "DMNG መዝግብ"}
                        </COffcanvasTitle>
                    </COffcanvasHeader>
                    <COffcanvasBody className="p-5">
                        {showQrCodeView ? (
                            <div className="text-center">
                                <div className="alert alert-success border-0 shadow-sm fw-bold mb-5 py-3 rounded-4">
                                    {statusMessage}
                                </div>
                                <div className="bg-light p-5 rounded-5 mb-5 shadow-inner border">
                                    <h3 className="fw-bold mb-5 text-dark">{formData.SerialNumber}</h3>
                                    <div className="bg-white p-4 d-inline-block rounded-4 shadow-sm border">
                                        <img src={generatedQrCodeUrl} alt="QR Code" className="img-fluid" style={{ maxWidth: "220px" }} />
                                    </div>
                                </div>
                                <div className="d-grid gap-3">
                                    <button className="add-camera-btn py-3 justify-content-center" onClick={() => handlePrintQR()}>
                                        <CIcon icon={cilPrint} />
                                        <span>QR ኮዱን አትም</span>
                                    </button>
                                    <button className="btn btn-link text-muted fw-bold text-decoration-none" onClick={() => { setVisible(false); fetchDMNGs(); }}>
                                        ወደ ዝርዝሩ ተመለስ
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <CForm onSubmit={handleSubmit}>
                                {statusMessage && (
                                    <div className={`alert ${isError ? "alert-danger" : "alert-success"} border-0 shadow-sm mb-5 py-3 rounded-4`}>
                                        {statusMessage}
                                    </div>
                                )}
                                <div className="mb-5">
                                    <label className="fw-bold text-dark small text-uppercase mb-2 d-block">ሴሪያል ቁጥር</label>
                                    <input
                                        className="form-control py-3 border-0 bg-light rounded-4"
                                        placeholder="የDMNG ሴሪያል ቁጥር ያስገቡ"
                                        value={formData.SerialNumber}
                                        onChange={(e) => setFormData({ ...formData, SerialNumber: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="d-grid gap-3 pt-4">
                                    <button type="submit" className="add-camera-btn py-3 justify-content-center" disabled={submitting}>
                                        {submitting ? <CSpinner size="sm" /> : (
                                            <>
                                                <CIcon icon={cilSave} />
                                                <span>{editId ? "መረጃ አሻሽል" : "መዝግብ እና QR አውጣ"}</span>
                                            </>
                                        )}
                                    </button>
                                    <button type="button" className="btn btn-link text-muted fw-bold text-decoration-none" onClick={() => setVisible(false)}>
                                        ሰርዝ
                                    </button>
                                </div>
                            </CForm>
                        )}
                    </COffcanvasBody>
                </COffcanvas>
            </CRow>
        </div>
    );
};

export default DMNGManagement;