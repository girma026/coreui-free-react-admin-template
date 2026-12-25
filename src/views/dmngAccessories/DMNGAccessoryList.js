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
    CSpinner,
    COffcanvas,
    COffcanvasHeader,
    COffcanvasTitle,
    COffcanvasBody,
    CForm,
    CFormSelect,
    CPagination,
    CPaginationItem,
    CTooltip,
    CBadge,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import {
    cilPencil,
    cilTrash,
    cilPlus,
    cilDevices,
    cilSave,
    cilSearch,
} from "@coreui/icons";
import dmngAccessoryService from "../../services/dmngAccessoryService";
import dmngService from "../../services/dmngService";
import permissionService from "../../services/permissionService";
import userService from "../../services/userService";
import "../shared/ManagementPages.css";

const DMNGAccessoryManagement = () => {
    // --- List & UI States ---
    const [accessories, setAccessories] = useState([]);
    const [dmngs, setDmngs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchText, setSearchText] = useState("");

    // --- Pagination States ---
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalItems, setTotalItems] = useState(0);

    // --- Sorting States ---
    const [sortField, setSortField] = useState("AccessoryId");
    const [sortOrder, setSortOrder] = useState("desc");

    // --- Form & Drawer States ---
    const [visible, setVisible] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [editId, setEditId] = useState(null);
    const [formData, setFormData] = useState({
        Name: "",
        Description: "",
        DMNGId: "",
    });

    const [statusMessage, setStatusMessage] = useState("");
    const [isError, setIsError] = useState(false);

    // --- Permission State ---
    const [permissions, setPermissions] = useState({
        can_create: false,
        can_view: true,
        can_edit: false,
        can_delete: false,
    });
    const NAV_MENU_ID = 6; // DMNG Accessories

    // Fetch permissions once
    useEffect(() => {
        fetchPermissions();
    }, []);

    // Debounced fetch effect
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchAccessories();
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

    useEffect(() => {
        fetchDMNGs();
    }, []);

    const fetchAccessories = async () => {
        try {
            setLoading(true);
            const response = await dmngAccessoryService.getAllAccessories();
            let data = response.data || response || [];

            if (searchText) {
                data = data.filter((acc) => {
                    const search = searchText.toLowerCase();
                    return (
                        (acc.Name || "").toLowerCase().includes(search) ||
                        (acc.Description || "").toLowerCase().includes(search)
                    );
                });
            }

            data.sort((a, b) => {
                const aVal = a[sortField] || "";
                const bVal = b[sortField] || "";
                if (sortOrder === "asc") return aVal > bVal ? 1 : -1;
                return aVal < bVal ? 1 : -1;
            });

            setTotalItems(data.length);
            const startIndex = (currentPage - 1) * pageSize;
            setAccessories(data.slice(startIndex, startIndex + pageSize));
        } catch (error) {
            console.error("Error fetching accessories:", error);
            setAccessories([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchDMNGs = async () => {
        try {
            const response = await dmngService.getAllDMNGs();
            setDmngs(response.data.dmngs || response.data || []);
        } catch (error) {
            console.error("Error fetching DMNGs:", error);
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

    const handleAddClick = () => {
        setEditId(null);
        setFormData({ Name: "", Description: "", DMNGId: "" });
        setStatusMessage("");
        setIsError(false);
        setVisible(true);
    };

    const handleEditClick = (acc) => {
        setEditId(acc.AccessoryId);
        setFormData({
            Name: acc.Name || "",
            Description: acc.Description || "",
            DMNGId: acc.DMNGId || "",
        });
        setStatusMessage("");
        setIsError(false);
        setVisible(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("ይህንን ተጨማሪ ዕቃ ለመሰረዝ እርግጠኛ ነዎት?")) {
            try {
                await dmngAccessoryService.deleteAccessory(id);
                fetchAccessories();
            } catch (error) {
                console.error("Error deleting accessory:", error);
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setStatusMessage("");
        setIsError(false);

        try {
            if (editId) {
                await dmngAccessoryService.updateAccessory(editId, formData);
                setStatusMessage("ተጨማሪ ዕቃው በተሳካ ሁኔታ ተሻሽሏል።");
            } else {
                await dmngAccessoryService.createAccessory(formData);
                setStatusMessage("ተጨማሪ ዕቃው በተሳካ ሁኔታ ተመዝግቧል።");
            }
            setTimeout(() => {
                setVisible(false);
                fetchAccessories();
            }, 1500);
        } catch (error) {
            setIsError(true);
            setStatusMessage("መረጃውን በሚቆጥብበት ጊዜ ስህተት ተፈጥሯል።");
        } finally {
            setSubmitting(false);
        }
    };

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
                            <span><strong>{totalItems}</strong><small>ጠቅላላ ተጨማሪ ዕቃዎች</small></span>
                        </div>
                        <div className="management-summary-card success">
                            <span className="summary-icon"><CIcon icon={cilDevices} /></span>
                            <span><strong>{accessories.filter((acc) => acc.DMNGId).length}</strong><small>በአሁኑ ገጽ የተመደቡ</small></span>
                        </div>
                        <div className="management-summary-card warning">
                            <span className="summary-icon"><CIcon icon={cilDevices} /></span>
                            <span><strong>{dmngs.length}</strong><small>ዝግጁ DMNGዎች</small></span>
                        </div>
                    </div>
                    <CCard className="premium-card border-0">
                        <CCardHeader className="premium-header-refined px-4 py-3 border-0 bg-white">
                            <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-4">
                                <div className="d-flex align-items-center gap-3">
                                    <div className="refined-icon-box shadow-sm">
                                        <CIcon icon={cilDevices} size="lg" />
                                    </div>
                                    <h3 className="mb-0 fw-bold header-title">የDMNG ተጨማሪ ዕቃዎች</h3>
                                </div>

                                <div className="d-flex align-items-center flex-grow-1 mx-md-4 w-100" style={{ maxWidth: '500px' }}>
                                    <div className="refined-search-container w-100">
                                        <CIcon icon={cilSearch} className="refined-search-icon" />
                                        <input
                                            type="text"
                                            className="refined-search-input"
                                            placeholder="ተጨማሪ ዕቃዎችን ይፈልጉ..."
                                            value={searchText}
                                            onChange={(e) => setSearchText(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="d-flex align-items-center gap-2">
                                    <button className="refined-add-btn shadow-sm" onClick={handleAddClick}>
                                        <CIcon icon={cilPlus} />
                                        <span>ተጨማሪ ዕቃ ጨምር</span>
                                    </button>
                                </div>
                            </div>
                        </CCardHeader>

                        <CCardBody className="p-0">
                            {loading ? (
                                <div className="text-center p-5">
                                    <CSpinner color="primary" variant="grow" />
                                    <p className="mt-3 text-muted fw-bold">ተጨማሪ ዕቃዎችን በመጫን ላይ...</p>
                                </div>
                            ) : (
                                <>
                                    <CTable align="middle" className="premium-table" hover responsive>
                                        <thead>
                                            <tr>
                                                <th>ተ.ቁ</th>
                                                <th className="sortable" onClick={() => handleSort('Name')}>
                                                    ስም
                                                    <div className="sort-indicator">
                                                        <div className={`sort-arrow up ${sortField === 'Name' && sortOrder === 'asc' ? 'active' : ''}`}></div>
                                                        <div className={`sort-arrow down ${sortField === 'Name' && sortOrder === 'desc' ? 'active' : ''}`}></div>
                                                    </div>
                                                </th>
                                                <th>የተመደበለት DMNG</th>
                                                <th className="text-center">ተግባራት</th>
                                            </tr>
                                        </thead>
                                        <CTableBody>
                                            {accessories.length > 0 ? (
                                                accessories.map((acc, index) => {
                                                    const actualIndex = (currentPage - 1) * pageSize + index;
                                                    return (
                                                        <tr key={acc.AccessoryId}>
                                                            <td>
                                                                <span className="text-muted fw-bold">
                                                                    {(actualIndex + 1).toString().padStart(2, '0')}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                <span className="fw-bold text-dark">{acc.Name}</span>
                                                            </td>

                                                            <td>
                                                                {acc.DMNGId ? (
                                                                    <CBadge color="info" className="p-2">
                                                                        <CIcon icon={cilDevices} className="me-1" />
                                                                        {acc.DMNGSerialNumber}
                                                                    </CBadge>
                                                                ) : (
                                                                    <span className="text-muted italic small">ያልተመደበ</span>
                                                                )}
                                                            </td>
                                                            <td className="text-center">
                                                                <div className="action-button-group" style={{ justifyContent: 'center' }}>
                                                                    {permissions.can_edit && (
                                                                        <CTooltip content="አሻሽል">
                                                                            <button className="btn-action edit" onClick={() => handleEditClick(acc)}>
                                                                                <CIcon icon={cilPencil} />
                                                                            </button>
                                                                        </CTooltip>
                                                                    )}
                                                                    {permissions.can_delete && (
                                                                        <CTooltip content="ሰርዝ">
                                                                            <button className="btn-action delete" onClick={() => handleDelete(acc.AccessoryId)}>
                                                                                <CIcon icon={cilTrash} />
                                                                            </button>
                                                                        </CTooltip>
                                                                    )}
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    );
                                                })
                                            ) : (
                                                <tr>
                                                    <td colSpan="5" className="text-center py-5">
                                                        <CIcon icon={cilDevices} size="3xl" className="mb-3 text-muted opacity-20" />
                                                        <h5 className="fw-bold text-dark">ምንም ተጨማሪ ዕቃ አልተገኘም</h5>
                                                    </td>
                                                </tr>
                                            )}
                                        </CTableBody>
                                    </CTable>

                                    <div className="pagination-container d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
                                        <div className="text-muted small fw-bold">
                                            ከ <span className="text-dark">{totalItems}</span> ዕቃዎች ውስጥ <span className="text-dark">{((currentPage - 1) * pageSize) + 1}</span> -{" "}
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
                            {editId ? "ተጨማሪ ዕቃ አሻሽል" : "ተጨማሪ ዕቃ ጨምር"}
                        </COffcanvasTitle>
                    </COffcanvasHeader>
                    <COffcanvasBody className="p-5">
                        <CForm onSubmit={handleSubmit}>
                            {statusMessage && (
                                <div className={`alert ${isError ? "alert-danger" : "alert-success"} border-0 shadow-sm mb-5 py-3 rounded-4`}>
                                    {statusMessage}
                                </div>
                            )}
                            <div className="mb-4">
                                <label className="fw-bold text-dark small text-uppercase mb-2 d-block">ስም</label>
                                <input
                                    className="form-control py-3 border-0 bg-light rounded-4"
                                    placeholder="የተጨማሪ ዕቃውን ስም ያስገቡ"
                                    value={formData.Name}
                                    onChange={(e) => setFormData({ ...formData, Name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="mb-4">
                                <label className="fw-bold text-dark small text-uppercase mb-2 d-block">ለDMNG ይመድቡ</label>
                                <CFormSelect
                                    className="py-3 border-0 bg-light rounded-4"
                                    value={formData.DMNGId}
                                    onChange={(e) => setFormData({ ...formData, DMNGId: e.target.value })}
                                >
                                    <option value="">DMNG ይምረጡ (አማራጭ)</option>
                                    {dmngs.map((dmng) => (
                                        <option key={dmng.DMNGId} value={dmng.DMNGId}>
                                            {dmng.SerialNumber}
                                        </option>
                                    ))}
                                </CFormSelect>
                            </div>

                            <div className="d-grid gap-3 pt-4">
                                <button type="submit" className="add-camera-btn py-3 justify-content-center" disabled={submitting}>
                                    {submitting ? <CSpinner size="sm" /> : (
                                        <>
                                            <CIcon icon={cilSave} />
                                            <span>{editId ? "መረጃውን አሻሽል" : "ተጨማሪ ዕቃ ጨምር"}</span>
                                        </>
                                    )}
                                </button>
                                <button type="button" className="btn btn-link text-muted fw-bold text-decoration-none" onClick={() => setVisible(false)}>
                                    ሰርዝ
                                </button>
                            </div>
                        </CForm>
                    </COffcanvasBody>
                </COffcanvas>
            </CRow>
        </div>
    );
};

export default DMNGAccessoryManagement;