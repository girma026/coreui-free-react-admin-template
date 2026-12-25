import React from 'react'
import {
    CButton,
    CCard,
    CCardBody,
    CCol,
    CContainer,
    CForm,
    CFormInput,
    CInputGroup,
    CInputGroupText,
    CRow,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilLockLocked, cilUser } from '@coreui/icons'
import { Link } from 'react-router-dom'
import logoImg from '../../../assets/images/avatars/10.png'

const Register = () => {
    return (
        <div className="bg-light min-vh-100 d-flex flex-row align-items-center">
            <CContainer>
                <CRow className="justify-content-center">
                    <CCol md={6} lg={5}>
                        <CCard className="p-4 border-0 shadow-sm rounded-4">
                            <CCardBody className="text-center">
                                <div className="d-flex justify-content-center mb-4">
                                    <div
                                        className="bg-white rounded-circle d-flex align-items-center justify-content-center p-1 shadow-sm"
                                        style={{ width: '70px', height: '70px', border: '4px solid #f8f9fa' }}
                                    >
                                        <img src={logoImg} alt="Branding" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                                    </div>
                                </div>

                                <h2 className="fw-bold mb-1">Create Account</h2>
                                <p className="text-muted mb-4 small">Join the Camera Control System</p>

                                <CForm className="text-start">
                                    <div className="mb-3">
                                        <CInputGroup className="premium-input-group border-bottom">
                                            <CInputGroupText className="bg-transparent border-0 px-0 py-2">
                                                <CIcon icon={cilUser} className="text-muted opacity-75" />
                                            </CInputGroupText>
                                            <CFormInput
                                                placeholder="Username"
                                                autoComplete="username"
                                                className="py-2 border-0 rounded-0 ps-3"
                                                style={{ boxShadow: 'none' }}
                                            />
                                        </CInputGroup>
                                    </div>

                                    <div className="mb-3">
                                        <CInputGroup className="premium-input-group border-bottom">
                                            <CInputGroupText className="bg-transparent border-0 px-0 py-2">
                                                <span className="text-muted opacity-75 fw-bold" style={{ width: '20px' }}>@</span>
                                            </CInputGroupText>
                                            <CFormInput
                                                placeholder="Email"
                                                autoComplete="email"
                                                className="py-2 border-0 rounded-0 ps-3"
                                                style={{ boxShadow: 'none' }}
                                            />
                                        </CInputGroup>
                                    </div>

                                    <div className="mb-3">
                                        <CInputGroup className="premium-input-group border-bottom">
                                            <CInputGroupText className="bg-transparent border-0 px-0 py-2">
                                                <CIcon icon={cilLockLocked} className="text-muted opacity-75" />
                                            </CInputGroupText>
                                            <CFormInput
                                                type="password"
                                                placeholder="Password"
                                                autoComplete="new-password"
                                                className="py-2 border-0 rounded-0 ps-3"
                                                style={{ boxShadow: 'none' }}
                                            />
                                        </CInputGroup>
                                    </div>

                                    <div className="mb-4">
                                        <CInputGroup className="premium-input-group border-bottom">
                                            <CInputGroupText className="bg-transparent border-0 px-0 py-2">
                                                <CIcon icon={cilLockLocked} className="text-muted opacity-75" />
                                            </CInputGroupText>
                                            <CFormInput
                                                type="password"
                                                placeholder="Repeat password"
                                                autoComplete="new-password"
                                                className="py-2 border-0 rounded-0 ps-3"
                                                style={{ boxShadow: 'none' }}
                                            />
                                        </CInputGroup>
                                    </div>

                                    <CButton color="primary" className="w-100 py-2 fw-bold text-uppercase mb-4 shadow-sm" style={{ borderRadius: '4px' }}>
                                        Create Account
                                    </CButton>

                                    <div className="text-center small text-muted">
                                        Already have an account? <Link to="/login" className="text-primary text-decoration-none fw-bold">Sign In</Link>
                                    </div>
                                </CForm>
                            </CCardBody>
                        </CCard>
                    </CCol>
                </CRow>
            </CContainer>
        </div>
    )
}

export default Register
