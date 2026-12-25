import React, { useState } from "react";
import {
    CCard,
    CCardBody,
    CCardHeader,
    CCol,
    CRow,
    CForm,
    CFormLabel,
    CFormInput,
    CButton,
    CSpinner,
    CInputGroup,
    CInputGroupText,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilLockLocked, cilSave, cilCheckCircle, cilXCircle } from "@coreui/icons";
import userService from "../../services/userService";

const ChangePassword = () => {
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [formData, setFormData] = useState({
        newPassword: "",
        confirmPassword: "",
    });
    const [message, setMessage] = useState({ type: "", text: "" });

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage({ type: "", text: "" });

        if (formData.newPassword !== formData.confirmPassword) {
            setMessage({ type: "danger", text: "የይለፍ ቃላቱ አይዛመዱም" });
            return;
        }

        if (formData.newPassword.length < 6) {
            setMessage({ type: "danger", text: "የይለፍ ቃል ቢያንስ 6 ፊደላት/ቁጥሮች መሆን አለበት" });
            return;
        }

        setLoading(true);
        try {
            const currentUser = userService.getCurrentUser();
            if (!currentUser || !currentUser.id) {
                throw new Error("ተጠቃሚው አልተገኘም:: እባክዎን እንደገና ይግቡ::");
            }

            await userService.updateUserPassword(currentUser.id, formData.newPassword);
            setMessage({ type: "success", text: "የይለፍ ቃል በተሳካ ሁኔታ ተቀይሯል! በጥንቃቄ ይያዙት::" });
            setFormData({ newPassword: "", confirmPassword: "" });
        } catch (error) {
            console.error("Error changing password:", error);
            setMessage({
                type: "danger",
                text: error.response?.data?.message || "የይለፍ ቃል መቀየር አልተቻለም"
            });
        } finally {
            setLoading(false);
        }
    };

    const requirements = [
        { label: "ቢያንስ 6 ፊደላት/ቁጥሮች", met: formData.newPassword.length >= 6 },
        { label: "የይለፍ ቃላቱ ይዛመዳሉ", met: formData.newPassword.length > 0 && formData.newPassword === formData.confirmPassword },
    ];

    return (
        <div className="premium-container py-5">
            <CRow className="justify-content-center">
                <CCol md={8} lg={6}>
                    <CCard className="premium-card border-0 shadow-lg animate__animated animate__fadeIn">
                        <CCardHeader className="premium-header bg-white border-0 py-4 px-4">
                            <div className="d-flex align-items-center">
                                <div className="header-icon-box me-3">
                                    <CIcon icon={cilLockLocked} size="xl" />
                                </div>
                                <div>
                                    <h4 className="premium-title mb-0">የደህንነት ቅንብሮች</h4>
                                    <p className="text-muted small mb-0">የመለያዎን የይለፍ ቃል ያሻሽሉ</p>
                                </div>
                            </div>
                        </CCardHeader>
                        <CCardBody className="p-4 px-lg-5">
                            {message.text && (
                                <div className={`alert alert-${message.type} border-0 shadow-sm rounded-4 mb-4 d-flex align-items-center`} role="alert">
                                    <CIcon icon={message.type === 'success' ? cilCheckCircle : cilXCircle} className="me-2" />
                                    {message.text}
                                </div>
                            )}

                            <CForm onSubmit={handleSubmit} className="row g-4">
                                <CCol xs={12}>
                                    <CFormLabel htmlFor="newPassword">
                                        አዲስ የይለፍ ቃል
                                    </CFormLabel>
                                    <CInputGroup className="premium-input-group">
                                        <CInputGroupText className="bg-light border-end-0">
                                            <CIcon icon={cilLockLocked} className="text-muted" />
                                        </CInputGroupText>
                                        <CFormInput
                                            type={showPassword ? "text" : "password"}
                                            id="newPassword"
                                            name="newPassword"
                                            placeholder="አዲስ የይለፍ ቃል ያስገቡ"
                                            value={formData.newPassword}
                                            onChange={handleInputChange}
                                            required
                                            className="premium-input border-start-0 ps-0"
                                            style={{ height: '50px' }}
                                        />
                                        <CInputGroupText
                                            className="bg-light border-start-0 cursor-pointer"
                                            onClick={() => setShowPassword(!showPassword)}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            <CIcon icon={cilLockLocked} className="text-muted" />
                                        </CInputGroupText>
                                    </CInputGroup>
                                </CCol>

                                <CCol xs={12}>
                                    <CFormLabel htmlFor="confirmPassword">
                                        አዲሱን የይለፍ ቃል ያረጋግጡ
                                    </CFormLabel>
                                    <CInputGroup className="premium-input-group">
                                        <CInputGroupText className="bg-light border-end-0">
                                            <CIcon icon={cilLockLocked} className="text-muted" />
                                        </CInputGroupText>
                                        <CFormInput
                                            type={showConfirmPassword ? "text" : "password"}
                                            id="confirmPassword"
                                            name="confirmPassword"
                                            placeholder="የይለፍ ቃሉን ይድገሙ"
                                            value={formData.confirmPassword}
                                            onChange={handleInputChange}
                                            required
                                            className="premium-input border-start-0 ps-0"
                                            style={{ height: '50px' }}
                                        />
                                        <CInputGroupText
                                            className="bg-light border-start-0 cursor-pointer"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            <CIcon icon={cilLockLocked} className="text-muted" />
                                        </CInputGroupText>
                                    </CInputGroup>
                                </CCol>

                                <CCol xs={12} className="mt-4">
                                    <div className="p-3 bg-light rounded-4 border">
                                        <p className="small fw-bold text-muted mb-2 text-uppercase letter-spacing-1">መስፈርቶች</p>
                                        <div className="d-flex flex-wrap gap-3">
                                            {requirements.map((req, idx) => (
                                                <div key={idx} className="d-flex align-items-center small">
                                                    <CIcon
                                                        icon={req.met ? cilCheckCircle : cilXCircle}
                                                        className={req.met ? "text-success me-1" : "text-muted me-1"}
                                                        size="sm"
                                                    />
                                                    <span className={req.met ? "text-dark fw-medium" : "text-muted"}>
                                                        {req.label}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </CCol>

                                <CCol xs={12} className="mt-5">
                                    <CButton
                                        type="submit"
                                        disabled={loading || !requirements.every(r => r.met)}
                                        className="premium-button-primary w-100 py-3 shadow-sm d-flex align-items-center justify-content-center"
                                    >
                                        {loading ? (
                                            <CSpinner size="sm" className="me-2" />
                                        ) : (
                                            <CIcon icon={cilSave} className="me-2" />
                                        )}
                                        <span className="fw-bold">የይለፍ ቃል አሻሽል</span>
                                    </CButton>
                                </CCol>
                            </CForm>
                        </CCardBody>
                    </CCard>
                    <p className="text-center mt-4 text-muted small">
                        ደህንነቱ የተጠበቀ የይለፍ ቃል አስተዳደር በካሜራ ቁጥጥር ስርዓት የቀረበ
                    </p>
                </CCol>
            </CRow>
        </div>
    );
};

export default ChangePassword;