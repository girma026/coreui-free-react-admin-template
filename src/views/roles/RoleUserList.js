import React, { useState, useEffect } from "react";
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
    CTableDataCell,
    CSpinner,
    CBadge,
    CButton,
    CForm,
    CFormLabel,
    CFormInput,
    CFormSelect,
    COffcanvas,
    COffcanvasHeader,
    COffcanvasTitle,
    COffcanvasBody,
    CAlert,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilUser, cilPlus, cilSave, cilCheckCircle, cilWarning } from "@coreui/icons";
import roleService from "../../services/roleService";

const RoleUserList = () => {
    const [roleUsers, setRoleUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);

    // --- Create State ---
    const [visible, setVisible] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        Name: "",
        roleType: "",
    });
    const [statusMessage, setStatusMessage] = useState("");
    const [isError, setIsError] = useState(false);

    useEffect(() => {
        fetchRoleUsers();
        fetchRoles();
    }, []);

    const fetchRoles = async () => {
        try {
            const data = await roleService.getAllRoles();
            setRoles(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error("Error fetching roles:", error);
        }
    };

    const fetchRoleUsers = async () => {
        try {
            setLoading(true);
            const data = await roleService.getAllRoleUsers();
            setRoleUsers(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error("Error fetching role users:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddClick = () => {
        setFormData({
            Name: "",
            roleType: "",
        });
        setStatusMessage("");
        setIsError(false);
        setVisible(true);
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setStatusMessage("");
        setIsError(false);

        try {
            await roleService.createRoleUser(formData);
            setStatusMessage("የሚና ተጠቃሚ በተሳካ ሁኔታ ተፈጥሯል!");
            fetchRoleUsers();
            setTimeout(() => {
                setVisible(false);
                setStatusMessage("");
            }, 1500);
        } catch (error) {
            setIsError(true);
            setStatusMessage("ስህተት ተፈጥሯል: " + (error.response?.data?.message || "መመዝገብ አልተቻለም"));
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return (
        <div className="d-flex justify-content-center align-items-center" style={{ height: '70vh' }}>
            <CSpinner color="primary" variant="grow" />
        </div>
    );

    return (
        <div className="premium-container p-4 animated fadeIn">
            <CRow>
                <CCol xs={12}>
                    <CCard className="premium-card border-0 shadow-sm overflow-hidden">
                        <CCardHeader className="premium-header-refined px-4 py-3 border-0 bg-white">
                            <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-4">
                                <div className="d-flex align-items-center gap-3">
                                    <div className="refined-icon-box shadow-sm bg-info text-white border-0">
                                        <CIcon icon={cilUser} size="lg" />
                                    </div>
                                    <h3 className="mb-0 fw-bold header-title">የሚና ተጠቃሚዎች (Role Users)</h3>
                                </div>
                                <div className="d-flex align-items-center gap-2 ms-auto">
                                    <button className="refined-add-btn shadow-sm" style={{ backgroundColor: '#0dcaf0' }} onClick={handleAddClick}>
                                        <CIcon icon={cilPlus} />
                                        <span>ተጠቃሚ ጨምር</span>
                                    </button>
                                </div>
                            </div>
                        </CCardHeader>
                        <CCardBody className="p-0">
                            <CTable hover responsive align="middle" className="mb-0 premium-table">
                                <CTableHead className="bg-light">
                                    <CTableRow>
                                        <CTableHeaderCell className="ps-4" style={{ width: '100px' }}>መለያ (ID)</CTableHeaderCell>
                                        <CTableHeaderCell className="ps-4">ስም (Name)</CTableHeaderCell>
                                        <CTableHeaderCell className="ps-4">የሚና ዓይነት (Role Type)</CTableHeaderCell>
                                    </CTableRow>
                                </CTableHead>
                                <CTableBody>
                                    {roleUsers.length > 0 ? (
                                        roleUsers.map((user) => (
                                            <CTableRow key={user.id}>
                                                <CTableDataCell className="ps-4 text-muted small">{user.id}</CTableDataCell>
                                                <CTableDataCell className="ps-4 fw-bold">{user.Name}</CTableDataCell>
                                                <CTableDataCell className="ps-4">
                                                    <CBadge color="info" className="px-3 py-2 rounded-pill font-weight-normal">
                                                        {user.roleType}
                                                    </CBadge>
                                                </CTableDataCell>
                                            </CTableRow>
                                        ))
                                    ) : (
                                        <CTableRow>
                                            <CTableDataCell colSpan="3" className="text-center py-5">
                                                <div className="text-muted opacity-50">
                                                    <h5>ምንም የሚና ተጠቃሚ አልተገኘም</h5>
                                                </div>
                                            </CTableDataCell>
                                        </CTableRow>
                                    )}
                                </CTableBody>
                            </CTable>
                        </CCardBody>
                    </CCard>
                </CCol>
            </CRow>

            <COffcanvas
                placement="end"
                visible={visible}
                onHide={() => setVisible(false)}
                className="border-0 shadow-lg"
                style={{ width: '400px' }}
            >
                <COffcanvasHeader className="pt-4 px-4 pb-0">
                    <COffcanvasTitle className="fw-bold fs-4 text-dark">
                        አዲስ የሚና ተጠቃሚ
                    </COffcanvasTitle>
                </COffcanvasHeader>
                <COffcanvasBody className="p-4">
                    <CForm onSubmit={handleFormSubmit}>
                        {statusMessage && (
                            <CAlert color={isError ? "danger" : "success"} className="d-flex align-items-center mb-4 rounded-3">
                                <CIcon icon={isError ? cilWarning : cilCheckCircle} className="flex-shrink-0 me-2" width={24} />
                                <div>{statusMessage}</div>
                            </CAlert>
                        )}

                        <div className="mb-4">
                            <CFormLabel className="fw-bold small text-muted text-uppercase">ሙሉ ስም</CFormLabel>
                            <CFormInput
                                className="py-3 bg-light border-0 rounded-3"
                                placeholder="ስም ያስገቡ"
                                value={formData.Name}
                                onChange={(e) => setFormData({ ...formData, Name: e.target.value })}
                                required
                            />
                        </div>

                        <div className="mb-4">
                            <CFormLabel className="fw-bold small text-muted text-uppercase">የሚና ዓይነት</CFormLabel>
                            <CFormSelect
                                className="py-3 bg-light border-0 rounded-3"
                                value={formData.roleType}
                                onChange={(e) => setFormData({ ...formData, roleType: e.target.value })}
                                required
                            >
                                <option value="">ሚና ይምረጡ</option>
                                {roles.map(r => (
                                    <option key={r.id} value={r.role}>{r.role}</option>
                                ))}
                            </CFormSelect>
                        </div>

                        <div className="d-grid gap-3 pt-3">
                            <CButton color="info" type="submit" className="py-3 fw-bold rounded-3 text-white" disabled={submitting}>
                                {submitting ? <CSpinner size="sm" /> : <><CIcon icon={cilSave} className="me-2" /> መዝግብ</>}
                            </CButton>
                            <CButton color="light" variant="ghost" className="text-muted fw-bold" onClick={() => setVisible(false)}>
                                ሰርዝ
                            </CButton>
                        </div>
                    </CForm>
                </COffcanvasBody>
            </COffcanvas>
        </div>
    );
};

export default RoleUserList;
