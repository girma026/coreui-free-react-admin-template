// import React, { useState, useEffect } from 'react';
// import {
//     CCard,
//     CCardBody,
//     CCardHeader,
//     CCol,
//     CRow,
//     CForm,
//     CFormInput,
//     CFormLabel,
//     CButton,
//     CSpinner,
//     CFormCheck,
//     CCardFooter
// } from '@coreui/react';
// import CIcon from '@coreui/icons-react';
// import { cilSave, cilArrowLeft, cilPlus, cilPencil, cilCamera } from '@coreui/icons';
// import cameraService from '../../services/cameraService';
// import { useNavigate, useParams } from 'react-router-dom';

// const CameraForm = () => {
//     const { id } = useParams();
//     const navigate = useNavigate();
//     const isEdit = !!id;

//     const [formData, setFormData] = useState({
//         Brand: '',
//         SerialNumber: '',
//         QrCodeUrl: '',
//         IsAssigned: false
//     });
//     const [loading, setLoading] = useState(false);
//     const [fetching, setFetching] = useState(isEdit);

//     useEffect(() => {
//         if (isEdit) {
//             fetchCamera();
//         }
//     }, [id]);

//     const fetchCamera = async () => {
//         try {
//             setFetching(true);
//             const response = await cameraService.getCameraById(id);
//             const camera = response.data.camera;
//             setFormData({
//                 Brand: camera.Brand || '',
//                 SerialNumber: camera.SerialNumber || '',
//                 QrCodeUrl: camera.QrCodeUrl || '',
//                 IsAssigned: !!camera.IsAssigned
//             });
//         } catch (error) {
//             console.error('Error fetching camera:', error);
//         } finally {
//             setFetching(false);
//         }
//     };

//     const handleChange = (e) => {
//         const { name, value, type, checked } = e.target;
//         setFormData(prev => ({
//             ...prev,
//             [name]: type === 'checkbox' ? checked : value
//         }));
//     };

//     const handleSubmit = async (e) => {
//         e.preventDefault();
//         try {
//             setLoading(true);
//             if (isEdit) {
//                 await cameraService.updateCamera(id, formData);
//             } else {
//                 await cameraService.createCamera(formData);
//             }
//             navigate('/cameras');
//         } catch (error) {
//             console.error('Error saving camera:', error);
//             alert(error.response?.data?.message || 'Error saving camera');
//         } finally {
//             setLoading(false);
//         }
//     };

//     if (fetching) {
//         return (
//             <div className="text-center p-5">
//                 <CSpinner color="primary" variant="grow" />
//                 <p className="mt-2 text-muted">Loading camera data...</p>
//             </div>
//         );
//     }

//     return (
//         <CRow className="justify-content-center">
//             <CCol md={8} lg={6}>
//                 <CCard className="mb-4 shadow-sm border-0">
//                     <CCardHeader className="bg-white py-3 d-flex align-items-center">
//                         <CIcon icon={isEdit ? cilPencil : cilPlus} className="me-2 text-primary" size="xl" />
//                         <h5 className="mb-0 fw-bold">{isEdit ? 'Edit Camera' : 'Add New Camera'}</h5>
//                     </CCardHeader>
//                     <CCardBody className="p-4">
//                         <CForm onSubmit={handleSubmit}>
//                             <div className="mb-3">
//                                 <CFormLabel htmlFor="Brand" className="fw-semibold">Brand</CFormLabel>
//                                 <CFormInput
//                                     type="text"
//                                     id="Brand"
//                                     name="Brand"
//                                     placeholder="e.g. Hikvision, Dahua"
//                                     value={formData.Brand}
//                                     onChange={handleChange}
//                                     required
//                                     className="py-2"
//                                 />
//                             </div>
//                             <div className="mb-3">
//                                 <CFormLabel htmlFor="SerialNumber" className="fw-semibold">Serial Number</CFormLabel>
//                                 <CFormInput
//                                     type="text"
//                                     id="SerialNumber"
//                                     name="SerialNumber"
//                                     placeholder="Enter serial number"
//                                     value={formData.SerialNumber}
//                                     onChange={handleChange}
//                                     required
//                                     className="py-2"
//                                 />
//                             </div>
//                             <div className="mb-3">
//                                 <CFormLabel htmlFor="QrCodeUrl" className="fw-semibold">QR Code URL</CFormLabel>
//                                 <CFormInput
//                                     type="text"
//                                     id="QrCodeUrl"
//                                     name="QrCodeUrl"
//                                     placeholder="Enter QR code URL"
//                                     value={formData.QrCodeUrl}
//                                     onChange={handleChange}
//                                     className="py-2"
//                                 />
//                             </div>
//                             <div className="mb-4">
//                                 <CFormCheck
//                                     id="IsAssigned"
//                                     name="IsAssigned"
//                                     label="Is Assigned"
//                                     checked={formData.IsAssigned}
//                                     onChange={handleChange}
//                                 />
//                             </div>
//                             <div className="d-grid gap-2 d-md-flex justify-content-md-end">
//                                 <CButton
//                                     color="secondary"
//                                     variant="ghost"
//                                     onClick={() => navigate('/cameras')}
//                                     className="me-md-2"
//                                 >
//                                     <CIcon icon={cilArrowLeft} className="me-1" />
//                                     Cancel
//                                 </CButton>
//                                 <CButton
//                                     type="submit"
//                                     color="primary"
//                                     disabled={loading}
//                                     className="px-4 shadow-sm"
//                                 >
//                                     {loading ? (
//                                         <CSpinner size="sm" className="me-2" />
//                                     ) : (
//                                         <CIcon icon={cilSave} className="me-2" />
//                                     )}
//                                     {isEdit ? 'Update Camera' : 'Save Camera'}
//                                 </CButton>
//                             </div>
//                         </CForm>
//                     </CCardBody>
//                 </CCard>
//             </CCol>
//         </CRow>
//     );
// };

// export default CameraForm;
