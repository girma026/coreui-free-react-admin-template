import React, { useState, useEffect, useRef } from "react";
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
    CFormSelect,
    CPagination,
    CPaginationItem,
    CTooltip,
    CAvatar,
    CModal,
    CModalHeader,
    CModalTitle,
    CModalBody,
    CModalFooter,
} from "@coreui/react";
import { Select } from "antd";
import CIcon from "@coreui/icons-react";
import {
    cilPencil,
    cilTrash,
    cilPlus,
    cilUser,
    cilSave,
    cilSearch,
    cilCamera,
    cilPhone,
    cilCloudUpload,
    cilX,
    cilInfo,
} from "@coreui/icons";
import cameramanService from "../../services/cameramanService";
import cameraService from "../../services/cameraService";
import permissionService from "../../services/permissionService";
import userService from "../../services/userService";
import { BASE_URL } from "../../api/axios";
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

const CameramanManagement = () => {
    // --- List & UI States ---
    const [cameramen, setCameramen] = useState([]);
    const [cameras, setCameras] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchText, setSearchText] = useState("");

    // --- Pagination States ---
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalItems, setTotalItems] = useState(0);

    // --- Sorting States ---
    const [sortField, setSortField] = useState("CameramanId");
    const [sortOrder, setSortOrder] = useState("desc");

    // --- Form & Drawer States ---
    const [visible, setVisible] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [editId, setEditId] = useState(null);
    const [formData, setFormData] = useState({
        FullName: "",
        ContactNumber: "",
        CameraId: "",
    });

    // --- Image Upload States ---
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const fileInputRef = useRef(null);

    const [statusMessage, setStatusMessage] = useState("");
    const [isError, setIsError] = useState(false);

    // --- Details Modal State ---
    const [detailsVisible, setDetailsVisible] = useState(false);
    const [selectedCameraman, setSelectedCameraman] = useState(null);

    // --- Permission State ---
    const [permissions, setPermissions] = useState({
        can_create: false,
        can_view: true,
        can_edit: false,
        can_delete: false,
    });
    const NAV_MENU_ID = 4; // Cameramen

    // Fetch permissions once
    useEffect(() => {
        fetchPermissions();
    }, []);

    // Debounced fetch effect
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchCameramen();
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
        fetchCameras();
    }, []);

    const fetchCameramen = async () => {
        try {
            setLoading(true);
            const response = await cameramanService.getAllCameramen();
            let data = response.data.cameramen || response.data || [];

            if (searchText) {
                const search = searchText.trim().toLowerCase();
                const phoneSearch = search.replace(/\D/g, "");
                data = data.filter((cm) => {
                    const phoneNumber = String(cm.ContactNumber || "").replace(/\D/g, "");
                    return (
                        String(cm.FullName || "").toLowerCase().includes(search) ||
                        String(cm.CameraBrand || "").toLowerCase().includes(search) ||
                        String(cm.CameraSerialNumber || "").toLowerCase().includes(search) ||
                        (phoneSearch && phoneNumber.includes(phoneSearch)) ||
                        String(cm.ContactNumber || "").toLowerCase().includes(search)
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
            setCameramen(data.slice(startIndex, startIndex + pageSize));
        } catch (error) {
            console.error("Error fetching cameramen:", error);
            setCameramen([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchCameras = async () => {
        try {
            const response = await cameraService.getAllCameras();
            setCameras(response.data.cameras || response.data || []);
        } catch (error) {
            console.error("Error fetching cameras:", error);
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
        setFormData({ FullName: "", ContactNumber: "", CameraId: "" });
        setSelectedFile(null);
        setPreviewUrl("");
        setStatusMessage("");
        setIsError(false);
        setVisible(true);
    };

    const handleEditClick = (cm) => {
        setEditId(cm.CameramanId);
        setFormData({
            FullName: cm.FullName || "",
            ContactNumber: cm.ContactNumber || "",
            CameraId: cm.CameraId || "",
        });
        setSelectedFile(null);
        setPreviewUrl(getImageUrl(cm.Image) || "");
        setStatusMessage("");
        setIsError(false);
        setVisible(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("ይህንን የካሜራ ባለሙያ ለመሰረዝ እርግጠኛ ነዎት?")) {
            try {
                await cameramanService.deleteCameraman(id);
                fetchCameramen();
            } catch (error) {
                console.error("Error deleting cameraman:", error);
            }
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewUrl(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveImage = () => {
        setSelectedFile(null);
        setPreviewUrl("");
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleViewDetails = (cm) => {
        setSelectedCameraman(cm);
        setDetailsVisible(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setStatusMessage("");
        setIsError(false);

        try {
            const data = new FormData();
            data.append("FullName", formData.FullName);
            data.append("ContactNumber", formData.ContactNumber);
            data.append("CameraId", formData.CameraId);
            if (selectedFile) {
                data.append("image", selectedFile);
            }

            if (editId) {
                await cameramanService.updateCameraman(editId, data);
                setStatusMessage("የባለሙያው መረጃ በተሳካ ሁኔታ ተሻሽሏል።");
            } else {
                await cameramanService.createCameraman(data);
                setStatusMessage("ባለሙያው በተሳካ ሁኔታ ተመዝግቧል።");
            }
            setTimeout(() => {
                setVisible(false);
                fetchCameramen();
            }, 1500);
        } catch (error) {
            setIsError(true);
            setStatusMessage("መረጃውን በሚቆጥብበት ጊዜ ስህተት ተፈጥሯል።");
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
                    <CCard className="premium-card border-0">
                        <CCardHeader className="premium-header-refined px-4 py-3 border-0 bg-white">
                            <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-4">
                                <div className="d-flex align-items-center gap-3">
                                    <div className="refined-icon-box shadow-sm">
                                        <CIcon icon={cilUser} size="lg" />
                                    </div>
                                    <h3 className="mb-0 fw-bold header-title">የካሜራ ባለሙያዎች</h3>
                                </div>

                                <div className="d-flex align-items-center flex-grow-1 mx-md-4 w-100" style={{ maxWidth: '500px' }}>
                                    <div className="refined-search-container w-100">
                                        <CIcon icon={cilSearch} className="refined-search-icon" />
                                        <input
                                            type="text"
                                            className="refined-search-input"
                                            placeholder="በስም፣ በስልክ ቁጥር ወይም በካሜራ ሴሪያል ይፈልጉ..."
                                            aria-label="በስም፣ በስልክ ቁጥር ወይም በካሜራ ሴሪያል ይፈልጉ"
                                            value={searchText}
                                            onChange={(e) => setSearchText(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="d-flex align-items-center gap-2">
                                    <button className="refined-add-btn shadow-sm" onClick={handleAddClick}>
                                        <CIcon icon={cilPlus} />
                                        <span>ባለሙያ ጨምር</span>
                                    </button>
                                </div>
                            </div>
                        </CCardHeader>

                        <CCardBody className="p-0">
                            {loading ? (
                                <div className="text-center p-5">
                                    <CSpinner color="primary" variant="grow" />
                                    <p className="mt-3 text-muted fw-bold">ባለሙያዎችን በመጫን ላይ...</p>
                                </div>
                            ) : (
                                <>
                                    <CTable align="middle" className="premium-table" hover responsive>
                                        <thead>
                                            <tr>
                                                <th>ተ.ቁ</th>
                                                <th className="sortable" onClick={() => handleSort('FullName')}>
                                                    ሙሉ ስም
                                                    <div className="sort-indicator">
                                                        <div className={`sort-arrow up ${sortField === 'FullName' && sortOrder === 'asc' ? 'active' : ''}`}></div>
                                                        <div className={`sort-arrow down ${sortField === 'FullName' && sortOrder === 'desc' ? 'active' : ''}`}></div>
                                                    </div>
                                                </th>
                                                <th>ስልክ ቁጥር</th>
                                                <th>ሴሪያል ቁጥር</th>
                                                <th>ፎቶ</th>
                                                <th className="text-center">ተግባራት</th>
                                            </tr>
                                        </thead>
                                        <CTableBody>
                                            {cameramen.length > 0 ? (
                                                cameramen.map((cm, index) => {
                                                    const actualIndex = (currentPage - 1) * pageSize + index;
                                                    return (
                                                        <tr key={cm.CameramanId}>
                                                            <td>
                                                                <span className="text-muted fw-bold">
                                                                    {(actualIndex + 1).toString().padStart(2, '0')}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                <span className="fw-bold text-dark">{cm.FullName}</span>
                                                            </td>
                                                            <td>
                                                                <div className="d-flex align-items-center gap-2">
                                                                    <CIcon icon={cilPhone} className="text-muted" size="sm" />
                                                                    <span>{cm.ContactNumber || "የለም"}</span>
                                                                </div>
                                                            </td>
                                                            <td>
                                                                {cm.CameraId ? (
                                                                    <CBadge color="info" className="p-2">
                                                                        <CIcon icon={cilCamera} className="me-1" />
                                                                        {cm.CameraBrand} ({cm.CameraSerialNumber})
                                                                    </CBadge>
                                                                ) : (
                                                                    <span className="text-muted italic small">ካሜራ አልተመደበም</span>
                                                                )}
                                                            </td>
                                                            <td>
                                                                <CAvatar
                                                                    textColor="white"
                                                                    src={getImageUrl(cm.Image)}
                                                                    style={{ width: '60px', height: '60px', fontSize: '20px' }}
                                                                    className="shadow-sm border"
                                                                >
                                                                    {!cm.Image && cm.FullName[0].toUpperCase()}
                                                                </CAvatar>
                                                            </td>
                                                            <td className="text-center">
                                                                <div className="action-button-group" style={{ justifyContent: 'center' }}>
                                                                    <CTooltip content="አሻሽል">
                                                                        <button className="btn-action edit" onClick={() => handleEditClick(cm)}>
                                                                            <CIcon icon={cilPencil} />
                                                                        </button>
                                                                    </CTooltip>
                                                                    <CTooltip content="ሰርዝ">
                                                                        <button className="btn-action delete" onClick={() => handleDelete(cm.CameramanId)}>
                                                                            <CIcon icon={cilTrash} />
                                                                        </button>
                                                                    </CTooltip>
                                                                    <CTooltip content="ዝርዝር መረጃ">
                                                                        <button className="btn-action view" onClick={() => handleViewDetails(cm)}>
                                                                            <CIcon icon={cilInfo} />
                                                                        </button>
                                                                    </CTooltip>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    );
                                                })
                                            ) : (
                                                <tr>
                                                    <td colSpan="6" className="text-center py-5">
                                                        <CIcon icon={cilUser} size="3xl" className="mb-3 text-muted opacity-20" />
                                                        <h5 className="fw-bold text-dark">ምንም ባለሙያ አልተገኘም</h5>
                                                    </td>
                                                </tr>
                                            )}
                                        </CTableBody>
                                    </CTable>

                                    <div className="pagination-container d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
                                        <div className="text-muted small fw-bold">
                                            ከ <span className="text-dark">{totalItems}</span> ባለሙያዎች ውስጥ <span className="text-dark">{((currentPage - 1) * pageSize) + 1}</span> -{" "}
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
                            {editId ? "መረጃ አሻሽል" : "ባለሙያ መዝግብ"}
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
                                <label className="fw-bold text-dark small text-uppercase mb-2 d-block">ሙሉ ስም</label>
                                <input
                                    className="form-control py-3 border-0 bg-light rounded-4"
                                    placeholder="ሙሉ ስም ያስገቡ"
                                    value={formData.FullName}
                                    onChange={(e) => setFormData({ ...formData, FullName: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="mb-4">
                                <label className="fw-bold text-dark small text-uppercase mb-2 d-block">ስልክ ቁጥር</label>
                                <input
                                    className="form-control py-3 border-0 bg-light rounded-4"
                                    placeholder="የስልክ ቁጥር ያስገቡ"
                                    value={formData.ContactNumber}
                                    onChange={(e) => setFormData({ ...formData, ContactNumber: e.target.value })}
                                />
                            </div>
                            <div className="mb-4">
                                <label className="fw-bold text-dark small text-uppercase mb-2 d-block">ካሜራ ይመድቡ</label>
                                <Select
                                    showSearch
                                    allowClear
                                    className="w-100 custom-antd-select"
                                    placeholder="ካሜራ ይምረጡ (አማራጭ)"
                                    optionFilterProp="label"
                                    value={formData.CameraId || undefined}
                                    onChange={(value) => setFormData({ ...formData, CameraId: value || "" })}
                                    options={cameras.map((cam) => ({
                                        value: cam.Id,
                                        label: `${cam.Brand} - ${cam.SerialNumber}`,
                                    }))}
                                />
                            </div>

                            <div className="mb-4">
                                <label className="fw-bold text-dark small text-uppercase mb-2 d-block">የፎቶ ግድግዳ</label>
                                <div className="pictures-wall">
                                    {previewUrl && (
                                        <div className="picture-item">
                                            <img src={previewUrl} alt="Preview" />
                                            <button type="button" className="remove-btn" onClick={handleRemoveImage}>
                                                <CIcon icon={cilX} />
                                            </button>
                                        </div>
                                    )}
                                    {!previewUrl && (
                                        <div className="upload-box" onClick={() => fileInputRef.current.click()}>
                                            <CIcon icon={cilCloudUpload} size="xl" />
                                            <span>ፎቶ ጫን</span>
                                        </div>
                                    )}
                                </div>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    style={{ display: "none" }}
                                    accept="image/*"
                                    onChange={handleFileChange}
                                />
                                <p className="text-muted small mt-2">ቢበዛ 1 ፎቶ ብቻ ይፈቀዳል።</p>
                            </div>

                            <div className="d-grid gap-3 pt-4">
                                <button type="submit" className="add-camera-btn py-3 justify-content-center" disabled={submitting}>
                                    {submitting ? <CSpinner size="sm" /> : (
                                        <>
                                            <CIcon icon={cilSave} />
                                            <span>{editId ? "መረጃውን አሻሽል" : "ባለሙያውን መዝግብ"}</span>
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

                <CModal
                    visible={detailsVisible}
                    onClose={() => setDetailsVisible(false)}
                    alignment="center"
                >
                    <CModalHeader>
                        <CModalTitle>የባለሙያ ዝርዝር መረጃ</CModalTitle>
                    </CModalHeader>
                    <CModalBody>
                        {selectedCameraman && (
                            <div className="d-flex flex-column align-items-center">
                                <CAvatar
                                    src={getImageUrl(selectedCameraman.Image)}
                                    style={{ width: '100px', height: '100px', fontSize: '32px' }}
                                    className="mb-3 shadow-lg"
                                    textColor="white"
                                >
                                    {!selectedCameraman.Image && selectedCameraman.FullName?.[0].toUpperCase()}
                                </CAvatar>
                                <h4 className="fw-bold mb-1">{selectedCameraman.FullName}</h4>
                                <p className="text-muted mb-4">
                                    <CIcon icon={cilPhone} className="me-2" />
                                    {selectedCameraman.ContactNumber || "የለም"}
                                </p>

                                <div className="w-100 border-top pt-3">
                                    <h6 className="fw-bold mb-3 text-secondary">የተመደበ መሣሪያ</h6>
                                    {selectedCameraman.CameraId ? (
                                        <div className="p-3 bg-light rounded-3 d-flex align-items-center">
                                            <div className="me-3 bg-white p-2 rounded-circle shadow-sm">
                                                <CIcon icon={cilCamera} size="lg" className="text-primary" />
                                            </div>
                                            <div>
                                                <div className="fw-bold text-dark">{selectedCameraman.CameraBrand}</div>
                                                <div className="small text-muted">S/N: {selectedCameraman.CameraSerialNumber}</div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-center text-muted py-3 bg-light rounded-3">
                                            ምንም ካሜራ አልተመደበም
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </CModalBody>
                    <CModalFooter className="border-0 pb-4">
                        <CButton
                            color="info"
                            className="text-white fw-bold rounded-3 me-2"
                            onClick={() => {
                                setDetailsVisible(false);
                                handleEditClick(selectedCameraman);
                            }}
                        >
                            <CIcon icon={cilPencil} className="me-2" />
                            አሻሽል
                        </CButton>
                        <CButton color="secondary" className="fw-bold rounded-3" onClick={() => setDetailsVisible(false)}>
                            ዝጋ
                        </CButton>
                    </CModalFooter>
                </CModal>
            </CRow>
        </div>
    );
};

export default CameramanManagement;