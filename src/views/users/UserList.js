import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
    CButton,
    CSpinner,
    CBadge,
    CModal,
    CModalHeader,
    CModalTitle,
    CModalBody,
    CModalFooter,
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
import {
    cilPencil,
    cilTrash,
    cilPlus,
    cilLockLocked,
    cilUser,
    cilSave,
    cilCheckCircle,
    cilWarning,
    cilSearch,
    cilPeople,
} from "@coreui/icons";
import userService from "../../services/userService";
import permissionService from "../../services/permissionService";
import "./UserList.css";

// ተጠቃሚዎች ሞጁል መለያ ቁጥር
const USERS_MENU_ID = 1;

const UserList = () => {
    // const navigate = useNavigate(); // Navigation no longer needed for Create/Edit
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [permissions, setPermissions] = useState({
        can_create: false,
        can_view: true,
        can_edit: false,
        can_delete: false,
    });

    // --- Password Modal States ---
    const [passwordModal, setPasswordModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [newPassword, setNewPassword] = useState("");
    const [passwordLoading, setPasswordLoading] = useState(false);

    // --- User Form (Offcanvas) States ---
    const [visible, setVisible] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [editId, setEditId] = useState(null);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        role: "user", // Default if needed, though API might handle it
        status: "active",
    });
    const [statusMessage, setStatusMessage] = useState("");
    const [isError, setIsError] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    useEffect(() => {
        fetchUsers();
        fetchPermissions();
    }, []);

    const fetchPermissions = async () => {
        try {
            const currentUser = userService.getCurrentUser();
            if (currentUser && currentUser.id) {
                const userPerms = await permissionService.getPermissionsByUserId(currentUser.id);
                const modulePerm = userPerms.find((p) => p.nav_menuId === USERS_MENU_ID);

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

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const result = await userService.getAllUsers();
            const usersData = result.data?.users || result.data || result || [];
            setUsers(Array.isArray(usersData) ? usersData : []);
        } catch (error) {
            console.error("Error fetching users:", error);
        } finally {
            setLoading(false);
        }
    };

    const deleteUser = async (id) => {
        if (window.confirm("ይህንን ተጠቃሚ ለመሰረዝ እርግጠኛ ነዎት?")) {
            try {
                await userService.deleteUser(id);
                setUsers(users.filter((user) => user.id !== id));
            } catch (error) {
                console.error("Error deleting user:", error);
            }
        }
    };

    // --- Password Change Logic ---
    const handlePasswordChange = async (e) => {
        e.preventDefault();
        if (!newPassword) {
            alert("እባክዎ አዲስ የይለፍ ቃል ያስገቡ");
            return;
        }

        setPasswordLoading(true);
        try {
            await userService.updateUserPassword(selectedUser.id, newPassword);
            alert("የይለፍ ቃል በተሳካ ሁኔታ ተቀይሯል");
            setPasswordModal(false);
            setNewPassword("");
        } catch (error) {
            console.error("Error updating password:", error);
            alert(error.response?.data?.message || "የይለፍ ቃል ለመቀየር አልተቻለም");
        } finally {
            setPasswordLoading(false);
        }
    };

    const openPasswordModal = (user) => {
        setSelectedUser(user);
        setPasswordModal(true);
    };

    // --- User Helper Functions ---
    const handleAddClick = () => {
        setEditId(null);
        setFormData({
            name: "",
            email: "",
            password: "",
            status: "active",
        });
        setStatusMessage("");
        setIsError(false);
        setVisible(true);
    };

    const handleEditClick = (user) => {
        setEditId(user.id);
        setFormData({
            name: user.name || "",
            email: user.email || "",
            password: "", // Password logic usually handled separately or optionally here
            status: user.status || "active",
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
            if (editId) {
                // Update
                const updateData = { ...formData };
                if (!updateData.password) delete updateData.password; // Don't send empty password on edit

                await userService.updateUser(editId, updateData);
                setStatusMessage("ተጠቃሚው በተሳካ ሁኔታ ተሻሽሏል!");
            } else {
                // Create
                await userService.createUser(formData);
                setStatusMessage("አዲስ ተጠቃሚ በተሳካ ሁኔታ ተፈጥሯል!");
            }

            // Refresh list
            fetchUsers();

            // Close after short delay
            setTimeout(() => {
                setVisible(false);
                setStatusMessage("");
            }, 1500);

        } catch (error) {
            setIsError(true);
            console.error("Error saving user:", error);
            const msg = error.response?.data?.message || "ተጠቃሚውን በመመዝገብ ላይ ስህተት ተፈጥሯል";
            setStatusMessage(msg);
        } finally {
            setSubmitting(false);
        }
    };

    const normalizedQuery = searchQuery.trim().toLowerCase();
    const filteredUsers = users.filter((user) => {
        const matchesSearch =
            !normalizedQuery ||
            `${user.name || ""} ${user.email || ""}`.toLowerCase().includes(normalizedQuery);
        const matchesStatus =
            statusFilter === "all" ||
            (user.status || "active").toLowerCase() === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const activeUsers = users.filter((user) => (user.status || "active") === "active").length;
    const inactiveUsers = users.filter((user) => user.status === "inactive").length;
    const suspendedUsers = users.filter((user) => user.status === "suspended").length;

    if (loading) return <CSpinner color="primary" />;

    if (!permissions.can_view) {
        return (
            <div className="premium-container p-4">
                <CCard className="premium-card border-0">
                    <CCardBody className="p-5 text-center">
                        <h3 className="text-danger">መግባት አይፈቀድም</h3>
                        <p className="text-muted">ይህንን ገጽ ለማየት የሚያስችል ፈቃድ የሉዎትም።</p>
                    </CCardBody>
                </CCard>
            </div>
        );
    }

    return (
        <div className="premium-container p-4">
            <CRow>
                <CCol xs={12}>
                    <div className="user-summary-grid mb-4">
                        <button
                            type="button"
                            className={`user-summary-card ${statusFilter === "all" ? "active" : ""}`}
                            onClick={() => setStatusFilter("all")}
                        >
                            <span className="user-summary-icon all">
                                <CIcon icon={cilPeople} />
                            </span>
                            <span>
                                <strong>{users.length}</strong>
                                <small>ጠቅላላ ተጠቃሚዎች</small>
                            </span>
                        </button>
                        <button
                            type="button"
                            className={`user-summary-card ${statusFilter === "active" ? "active" : ""}`}
                            onClick={() => setStatusFilter("active")}
                        >
                            <span className="user-summary-icon active">
                                <CIcon icon={cilCheckCircle} />
                            </span>
                            <span>
                                <strong>{activeUsers}</strong>
                                <small>ንቁ ተጠቃሚዎች</small>
                            </span>
                        </button>
                        <button
                            type="button"
                            className={`user-summary-card ${statusFilter === "inactive" ? "active" : ""}`}
                            onClick={() => setStatusFilter("inactive")}
                        >
                            <span className="user-summary-icon inactive">
                                <CIcon icon={cilUser} />
                            </span>
                            <span>
                                <strong>{inactiveUsers}</strong>
                                <small>ያልነቁ ተጠቃሚዎች</small>
                            </span>
                        </button>
                        <button
                            type="button"
                            className={`user-summary-card ${statusFilter === "suspended" ? "active" : ""}`}
                            onClick={() => setStatusFilter("suspended")}
                        >
                            <span className="user-summary-icon suspended">
                                <CIcon icon={cilWarning} />
                            </span>
                            <span>
                                <strong>{suspendedUsers}</strong>
                                <small>የታገዱ ተጠቃሚዎች</small>
                            </span>
                        </button>
                    </div>

                    <CCard className="premium-card border-0 shadow-sm">
                        <CCardHeader className="premium-header-refined px-4 py-3 border-0 bg-white">
                            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 w-100">
                                <div className="d-flex align-items-center gap-3">
                                    <div className="refined-icon-box shadow-sm">
                                        <CIcon icon={cilUser} size="lg" />
                                    </div>
                                    <h3 className="mb-0 fw-bold header-title">ተጠቃሚዎች</h3>
                                </div>

                                <div className="d-flex flex-column flex-sm-row align-items-stretch align-items-sm-center gap-2 user-toolbar">
                                    <div className="user-search">
                                        <CIcon icon={cilSearch} className="user-search-icon" />
                                        <CFormInput
                                            aria-label="ተጠቃሚ ፈልግ"
                                            placeholder="ስም ወይም ኢሜይል ፈልግ..."
                                            value={searchQuery}
                                            onChange={(event) => setSearchQuery(event.target.value)}
                                        />
                                        {searchQuery && (
                                            <button type="button" onClick={() => setSearchQuery("")} aria-label="ፍለጋ አጽዳ">
                                                ×
                                            </button>
                                        )}
                                    </div>
                                    {permissions.can_create && (
                                        <button className="refined-add-btn shadow-sm" onClick={handleAddClick}>
                                            <CIcon icon={cilPlus} />
                                            <span>ተጠቃሚ ጨምር</span>
                                        </button>
                                    )}
                                </div>
                            </div>
                        </CCardHeader>
                        <CCardBody className="p-0">
                            <CTable hover responsive align="middle" className="mb-0 premium-table">
                                <CTableHead className="bg-light">
                                    <CTableRow>
                                        <CTableHeaderCell className="ps-4">ስም</CTableHeaderCell>
                                        <CTableHeaderCell>ኢሜይል</CTableHeaderCell>
                                        <CTableHeaderCell>ሁኔታ</CTableHeaderCell>
                                        <CTableHeaderCell className="text-center">ተግባራት</CTableHeaderCell>
                                    </CTableRow>
                                </CTableHead>
                                <CTableBody>
                                    {filteredUsers.length > 0 ? (
                                        filteredUsers.map((user) => (
                                            <CTableRow key={user.id}>
                                                <CTableDataCell className="ps-4">
                                                    <div className="user-name-cell">
                                                        <span className="user-avatar" aria-hidden="true">
                                                            {(user.name || "U").trim().charAt(0).toUpperCase()}
                                                        </span>
                                                        <div>
                                                            <strong>{user.name}</strong>
                                                            <small>ተጠቃሚ #{user.id}</small>
                                                        </div>
                                                    </div>
                                                </CTableDataCell>
                                                <CTableDataCell>
                                                    <span className="user-email">{user.email}</span>
                                                </CTableDataCell>
                                                <CTableDataCell>
                                                    <CBadge
                                                        color={user.status === "active" ? "success" : user.status === "inactive" ? "secondary" : "warning"}
                                                        className="user-status-badge"
                                                    >
                                                        {user.status === "active" ? "ንቁ" : user.status === "inactive" ? "ቦዘነ" : user.status}
                                                    </CBadge>
                                                </CTableDataCell>
                                                <CTableDataCell className="text-center">
                                                    <div className="d-flex justify-content-center gap-2 user-actions">
                                                        {permissions.can_edit && (
                                                            <CButton
                                                                color="light"
                                                                size="sm"
                                                                className="action-btn edit"
                                                                title="አሻሽል"
                                                                onClick={() => handleEditClick(user)}
                                                            >
                                                                <CIcon icon={cilPencil} className="text-primary" />
                                                            </CButton>
                                                        )}

                                                        {permissions.can_edit && (
                                                            <CButton
                                                                color="light"
                                                                size="sm"
                                                                className="action-btn"
                                                                title="የይለፍ ቃል ቀይር"
                                                                onClick={() => openPasswordModal(user)}
                                                            >
                                                                <CIcon icon={cilLockLocked} className="text-warning" />
                                                            </CButton>
                                                        )}

                                                        {permissions.can_delete && (
                                                            <CButton
                                                                color="light"
                                                                size="sm"
                                                                className="action-btn delete"
                                                                title="ሰርዝ"
                                                                onClick={() => deleteUser(user.id)}
                                                            >
                                                                <CIcon icon={cilTrash} className="text-danger" />
                                                            </CButton>
                                                        )}
                                                    </div>
                                                </CTableDataCell>
                                            </CTableRow>
                                        ))
                                    ) : (
                                        <CTableRow>
                                            <CTableDataCell colSpan="4" className="text-center py-5">
                                                <div className="text-muted">
                                                    <CIcon icon={cilUser} size="3xl" className="mb-3 opacity-25" />
                                                    <h5 className="mb-2">ምንም ተጠቃሚ አልተገኘም</h5>
                                                    {(searchQuery || statusFilter !== "all") && (
                                                        <button
                                                            type="button"
                                                            className="btn btn-link text-decoration-none"
                                                            onClick={() => {
                                                                setSearchQuery("");
                                                                setStatusFilter("all");
                                                            }}
                                                        >
                                                            ሁሉንም ማጣሪያዎች አጽዳ
                                                        </button>
                                                    )}
                                                </div>
                                            </CTableDataCell>
                                        </CTableRow>
                                    )}
                                </CTableBody>
                            </CTable>
                        </CCardBody>
                    </CCard>
                </CCol>

                {/* --- Create / Edit User Drawer --- */}
                <COffcanvas
                    placement="end"
                    visible={visible}
                    onHide={() => setVisible(false)}
                    className="border-0 shadow-lg"
                    style={{ width: '400px' }}
                >
                    <COffcanvasHeader className="pt-4 px-4 pb-0">
                        <COffcanvasTitle className="fw-bold fs-4 text-dark">
                            {editId ? "ተጠቃሚ አሻሽል" : "አዲስ ተጠቃሚ"}
                        </COffcanvasTitle>
                    </COffcanvasHeader>
                    <COffcanvasBody className="p-4">
                        <CForm onSubmit={handleFormSubmit}>
                            {statusMessage && (
                                <CAlert
                                    color={isError ? "danger" : "success"}
                                    className="d-flex align-items-center mb-4 rounded-3"
                                >
                                    <CIcon icon={isError ? cilWarning : cilCheckCircle} className="flex-shrink-0 me-2" width={24} />
                                    <div>{statusMessage}</div>
                                </CAlert>
                            )}

                            <div className="mb-4">
                                <CFormLabel className="fw-bold small text-muted text-uppercase">ሙሉ ስም</CFormLabel>
                                <CFormInput
                                    className="py-3 bg-light border-0 rounded-3"
                                    placeholder="የተጠቃሚውን ስም ያስገቡ"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="mb-4">
                                <CFormLabel className="fw-bold small text-muted text-uppercase">ኢሜይል</CFormLabel>
                                <CFormInput
                                    type="email"
                                    className="py-3 bg-light border-0 rounded-3"
                                    placeholder="name@example.com"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    required
                                />
                            </div>

                            {/* Show Password field only on Create, or optionally on Edit if implementing password change here */}
                            {!editId && (
                                <div className="mb-4">
                                    <CFormLabel className="fw-bold small text-muted text-uppercase">የይለፍ ቃል</CFormLabel>
                                    <CFormInput
                                        type="password"
                                        className="py-3 bg-light border-0 rounded-3"
                                        placeholder="የይለፍ ቃል ያስገቡ"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        required
                                    />
                                </div>
                            )}

                            {editId && (
                                <div className="mb-4">
                                    <CFormLabel className="fw-bold small text-muted text-uppercase">ሁኔታ (Status)</CFormLabel>
                                    <CFormSelect
                                        className="py-3 bg-light border-0 rounded-3"
                                        value={formData.status}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                    >
                                        <option value="active">ንቁ (Active)</option>
                                        <option value="inactive">ቦዘነ (Inactive)</option>
                                        <option value="suspended">ታገደ (Suspended)</option>
                                    </CFormSelect>
                                </div>
                            )}

                            <div className="d-grid gap-3 pt-3">
                                <CButton color="primary" type="submit" className="py-3 fw-bold rounded-3" disabled={submitting}>
                                    {submitting ? <CSpinner size="sm" /> : <><CIcon icon={cilSave} className="me-2" /> መዝግብ</>}
                                </CButton>
                                <CButton color="light" variant="ghost" className="text-muted fw-bold" onClick={() => setVisible(false)}>
                                    ሰርዝ
                                </CButton>
                            </div>
                        </CForm>
                    </COffcanvasBody>
                </COffcanvas>

                {/* --- Password Change Modal (Existing) --- */}
                <CModal visible={passwordModal} onClose={() => setPasswordModal(false)} alignment="center">
                    <CModalHeader>
                        <CModalTitle className="fs-5">ለ {selectedUser?.name} የይለፍ ቃል ቀይር</CModalTitle>
                    </CModalHeader>
                    <CForm onSubmit={handlePasswordChange}>
                        <CModalBody className="py-4">
                            <div className="mb-3">
                                <CFormLabel htmlFor="newPassword" className="fw-bold">አዲስ የይለፍ ቃል</CFormLabel>
                                <CFormInput
                                    type="password"
                                    className="py-3"
                                    id="newPassword"
                                    placeholder="አዲስ የይለፍ ቃል ያስገቡ"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </CModalBody>
                        <CModalFooter className="border-0">
                            <CButton color="secondary" variant="ghost" onClick={() => setPasswordModal(false)}>
                                ሰርዝ
                            </CButton>
                            <CButton color="primary" type="submit" disabled={passwordLoading}>
                                {passwordLoading ? <CSpinner size="sm" /> : "ለውጦችን መዝግብ"}
                            </CButton>
                        </CModalFooter>
                    </CForm>
                </CModal>
            </CRow>
        </div>
    );
};

export default UserList;