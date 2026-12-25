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
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilShieldAlt } from "@coreui/icons";
import roleService from "../../services/roleService";

const RoleList = () => {
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRoles();
    }, []);

    const fetchRoles = async () => {
        try {
            setLoading(true);
            const data = await roleService.getAllRoles();
            setRoles(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error("Error fetching roles:", error);
        } finally {
            setLoading(false);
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
                            <div className="d-flex align-items-center gap-3">
                                <div className="refined-icon-box shadow-sm">
                                    <CIcon icon={cilShieldAlt} size="lg" />
                                </div>
                                <h3 className="mb-0 fw-bold header-title">የተጠቃሚ ሚናዎች (Roles)</h3>
                            </div>
                        </CCardHeader>
                        <CCardBody className="p-0">
                            <CTable hover responsive align="middle" className="mb-0 premium-table">
                                <CTableHead className="bg-light">
                                    <CTableRow>
                                        <CTableHeaderCell className="ps-4" style={{ width: '100px' }}>መለያ (ID)</CTableHeaderCell>
                                        <CTableHeaderCell className="ps-4">ሚና (Role)</CTableHeaderCell>
                                    </CTableRow>
                                </CTableHead>
                                <CTableBody>
                                    {roles.length > 0 ? (
                                        roles.map((role) => (
                                            <CTableRow key={role.id}>
                                                <CTableDataCell className="ps-4">{role.id}</CTableDataCell>
                                                <CTableDataCell className="ps-4 fw-bold text-primary">{role.role}</CTableDataCell>
                                            </CTableRow>
                                        ))
                                    ) : (
                                        <CTableRow>
                                            <CTableDataCell colSpan="2" className="text-center py-5">
                                                <div className="text-muted opacity-50">
                                                    <h5>ምንም ሚና አልተገኘም</h5>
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
        </div>
    );
};

export default RoleList;
