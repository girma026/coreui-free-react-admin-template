import React, { useState, useEffect } from 'react'
import classNames from 'classnames'
import { Link } from 'react-router-dom'

import {
  CAvatar,
  CButton,
  CButtonGroup,
  CCard,
  CCardBody,
  CCardFooter,
  CCardHeader,
  CCol,
  CProgress,
  CRow,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
  CBadge,
} from '@coreui/react'
import { Skeleton, Tooltip, message } from 'antd'
import CIcon from '@coreui/icons-react'
import {
  cilCamera,
  cilDevices,
  cilPeople,
  cilQrCode,
  cilSave,
  cilSearch,
  cilUser,
  cilWarning,
  cilArrowRight,
  cilCheckCircle,
  cilReload,
  cilSpeedometer,
  cilSettings,
} from '@coreui/icons'

import avatar1 from 'src/assets/images/avatars/1.jpg'
import avatar2 from 'src/assets/images/avatars/2.jpg'
import avatar3 from 'src/assets/images/avatars/3.jpg'
import avatar4 from 'src/assets/images/avatars/4.jpg'
import avatar5 from 'src/assets/images/avatars/5.jpg'

import MainChart from './MainChart'
import cameraService from '../../services/cameraService'
import cameramanService from '../../services/cameramanService'
import dmngService from '../../services/dmngService'
import dmngAccessoryService from '../../services/dmngAccessoryService'

const Dashboard = () => {
  const [counts, setCounts] = useState({
    cameras: 0,
    cameramen: 0,
    dmngs: 0,
    accessories: 0,
  })
  const [loading, setLoading] = useState(true)

  const fetchCounts = async (quiet = false) => {
    try {
      if (!quiet) setLoading(true)
      const [camerasRes, cameramenRes, dmngsRes, accessoriesRes] = await Promise.all([
        cameraService.getAllCameras(),
        cameramanService.getAllCameramen(),
        dmngService.getAllDMNGs(),
        dmngAccessoryService.getAllAccessories(),
      ])

      setCounts({
        cameras: camerasRes.data?.cameras?.length || camerasRes.data?.length || 0,
        cameramen: cameramenRes.data?.cameramen?.length || cameramenRes.data?.length || 0,
        dmngs: dmngsRes.data?.dmngs?.length || dmngsRes.data?.length || 0,
        accessories: accessoriesRes.data?.accessories?.length || accessoriesRes.data?.length || 0,
      })
      if (quiet) message.success('መረጃው ታድሷል!')
    } catch (error) {
      console.error('Error fetching dashboard counts:', error)
      message.error('መረጃውን ማግኘት አልተቻለም')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCounts()
  }, [])

  const handleRefresh = () => {
    fetchCounts(true)
  }

  const handleReport = () => {
    const hide = message.loading('ሪፖርት በመዘጋጀት ላይ ነው...', 0)
    setTimeout(() => {
      hide()
      message.success('ሪፖርቱ በተሳካ ሁኔታ ተዘጋጅቷል!')
    }, 2000)
  }


  return (
    <div className="premium-container px-4 py-4 animate__animated animate__fadeIn">
      {/* Page Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-5 gap-4">
        <div className="animate__animated animate__fadeInLeft">
          <h1 className="fw-bold mb-1 display-6" style={{ letterSpacing: '-1.5px', color: '#1e293b' }}>
            የመቆጣጠሪያ ማዕከል <span className="text-primary" style={{ fontSize: '0.6em', verticalAlign: 'middle' }}>v2.0</span>
          </h1>
          <div className="d-flex align-items-center gap-3 mt-2">
            <div className="d-flex align-items-center gap-2">
              <span className="pulse-dot"></span>
              <span className="text-success fw-bold small">ሲስተሙ በሥራ ላይ ነው</span>
            </div>
            <div className="vr opacity-20" style={{ height: '15px' }}></div>
            <span className="text-muted small">የመጨረሻ ዝመና፡ {new Date().toLocaleTimeString()}</span>
          </div>
        </div>
        <div className="d-flex gap-3 animate__animated animate__fadeInRight">
          <CButton
            color="light"
            className="border shadow-sm d-flex align-items-center gap-2 px-3 py-2 rounded-3 interact-btn"
            onClick={handleRefresh}
          >
            <CIcon icon={cilReload} className={loading ? 'animate-spin' : ''} />
            <span className="fw-medium small">አድስ</span>
          </CButton>
          <div className="refined-search-container d-none d-lg-flex" style={{ width: '250px' }}>
            <CIcon icon={cilSearch} className="refined-search-icon" />
            <input type="text" className="refined-search-input" placeholder="ፈልግ..." />
          </div>
          <CButton color="primary" className="refined-add-btn shadow-sm px-4" onClick={handleReport}>
            <CIcon icon={cilSave} className="me-2" />
            <span>ሪፖርት</span>
          </CButton>
        </div>
      </div>

      <CRow className="mb-5 g-4">
        {[
          { label: 'ካሜራዎች', value: counts.cameras, color: '#4f46e5', icon: cilCamera, desc: 'ጠቅላላ የካሜራ ክምችት', link: '/cameras' },
          { label: 'የካሜራ ባለሙያዎች', value: counts.cameramen, color: '#10b981', icon: cilPeople, desc: 'በሲስተሙ የተመዘገቡ', link: '/cameramen' },
          { label: 'ዲኤምኤንጂዎች (DMNG)', value: counts.dmngs, color: '#0ea5e9', icon: cilDevices, desc: 'ንቁ የሆኑ መሣሪያዎች', link: '/dmngs' },
          { label: 'መለዋወጫዎች', value: counts.accessories, color: '#f59e0b', icon: cilSettings, desc: 'የዲኤምኤንጂ መለዋወጫዎች', link: '/dmng-accessories' }
        ].map((stat, i) => (
          <CCol key={i} sm={6} xl={3}>
            <Tooltip title={stat.desc} placement="bottom">
              <Link to={stat.link} className="text-decoration-none">
                <div className="fleet-card p-4 h-100 shadow-sm border-0 position-relative overflow-hidden transition-all hover-translate-y">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div className="stat-icon-box" style={{ backgroundColor: `${stat.color}15`, color: stat.color }}>
                      <CIcon icon={stat.icon} size="lg" />
                    </div>
                    <div className="text-end">
                      {loading ? (
                        <Skeleton.Button active size="small" style={{ width: 40 }} />
                      ) : (
                        <h2 className="fw-800 mb-0 animate__animated animate__pulse" style={{ color: '#0f172a' }}>{stat.value}</h2>
                      )}
                      <span className="text-muted small fw-bold">{stat.label}</span>
                    </div>
                  </div>
                  <div className="progress-mini" style={{ height: '3px', background: `${stat.color}20` }}>
                    <div className="progress-mini-bar" style={{ width: '70%', height: '100%', background: stat.color }}></div>
                  </div>
                  <div className="card-decoration" style={{ backgroundColor: stat.color }}></div>
                </div>
              </Link>
            </Tooltip>
          </CCol>
        ))}
      </CRow>

      <CRow className="g-4">
        {/* Main Chart Section */}
        <CCol lg={8}>
          <CCard className="premium-card shadow-sm h-100">
            <CCardHeader className="bg-white border-0 py-4 px-4 sticky-top">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h5 className="mb-1 fw-bold text-dark">የንብረት ዝውውር ትንተና</h5>
                  <p className="text-muted small mb-0">ለባለሙያዎች የተሰጡ እና የተመለሱ መሣሪያዎች ንፅፅር</p>
                </div>
                <div className="d-none d-sm-flex gap-2 p-1 bg-light rounded-3">
                  {['ሳምንት', 'ወር', 'ዓመት'].map((t) => (
                    <button key={t} className={`btn btn-sm px-3 rounded-2 fw-bold ${t === 'ወር' ? 'bg-white shadow-sm text-primary' : 'text-muted border-0'}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </CCardHeader>
            <CCardBody className="px-4 pb-4">
              <div style={{ height: '350px', width: '100%', position: 'relative' }}>
                <MainChart />
              </div>
              <div className="mt-4 pt-3 border-top">
                <CRow className="text-center">
                  <CCol>
                    <div className="text-muted small mb-1">ከፍተኛ አጠቃቀም</div>
                    <div className="fw-bold fs-5 text-primary">Sony PXW-Z280</div>
                  </CCol>
                  <CCol className="border-start">
                    <div className="text-muted small mb-1">አማካይ የቆይታ ጊዜ</div>
                    <div className="fw-bold fs-5">4.5 ቀናት</div>
                  </CCol>
                  <CCol className="border-start">
                    <div className="text-muted small mb-1">የንብረት ብክነት</div>
                    <div className="fw-bold fs-5 text-success">0.2%</div>
                  </CCol>
                </CRow>
              </div>
            </CCardBody>
          </CCard>
        </CCol>

        {/* Action Panel & System Pulse */}
        <CCol lg={4}>
          <CRow className="g-4">
            {/* Quick Actions */}
            <CCol xs={12}>
              <div className="quick-action-grid">
                <Tooltip title="መሣሪያ ለባለሙያ መመደቢያ">
                  <button className="action-tile primary" onClick={() => message.info('ካሜራ መመደቢያ ገጽ በመገንባት ላይ ነው')}>
                    <div className="tile-icon"><CIcon icon={cilCamera} /></div>
                    <span className="tile-label">ካሜራ ምደባ</span>
                  </button>
                </Tooltip>
                <Tooltip title="በባርኮድ ንብረት መፈተሻ">
                  <button className="action-tile success" onClick={() => message.info('ባርኮድ መቃኛ ገጽ በመገንባት ላይ ነው')}>
                    <div className="tile-icon"><CIcon icon={cilQrCode} /></div>
                    <span className="tile-label">ባርኮድ ቅኝት</span>
                  </button>
                </Tooltip>
                <Tooltip title="የዕለት ተዕለት አወጣጥ እና አገባብ">
                  <button className="action-tile info" onClick={() => message.info('አወጣጥ/አገባብ ገጽ በመገንባት ላይ ነው')}>
                    <div className="tile-icon"><CIcon icon={cilUser} /></div>
                    <span className="tile-label">አወጣጥ/አገባብ</span>
                  </button>
                </Tooltip>
                <Link to="/cameramen" className="text-decoration-none">
                  <button className="action-tile warning">
                    <div className="tile-icon"><CIcon icon={cilPeople} /></div>
                    <span className="tile-label">ባለሙያዎች</span>
                  </button>
                </Link>
              </div>
            </CCol>

            {/* Storage Health */}
            <CCol xs={12}>
              <CCard className="premium-card h-100 border-0 shadow-sm bg-dark text-white overflow-hidden">
                <div className="card-overlay-glow"></div>
                <CCardBody className="p-4 position-relative">
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <h6 className="fw-bold mb-0 text-uppercase tracking-wider">የዳታ ማከማቻ ጤንነት</h6>
                    <CBadge color="success">ጥሩ</CBadge>
                  </div>

                  <div className="mb-4">
                    <div className="d-flex justify-content-between mb-2">
                      <span className="small opacity-75">ጥቅም ላይ የዋለ: 850GB</span>
                      <span className="small fw-bold">64%</span>
                    </div>
                    <CProgress height={8} className="bg-secondary bg-opacity-25 rounded-pill">
                      <div className="progress-bar bg-gradient-success" style={{ width: '64%' }}></div>
                    </CProgress>
                  </div>

                  <div className="d-flex align-items-center gap-3 p-3 bg-white bg-opacity-10 rounded-3 border border-white border-opacity-10">
                    <div className="p-2 bg-warning bg-opacity-25 rounded-circle text-warning">
                      <CIcon icon={cilWarning} />
                    </div>
                    <div>
                      <div className="small fw-bold">የጥገና ማሳሰቢያ</div>
                      <div className="x-small opacity-75">3 መሣሪያዎች የጥገና ጊዜያቸው አልፏል።</div>
                    </div>
                  </div>
                </CCardBody>
              </CCard>
            </CCol>
          </CRow>
        </CCol>
      </CRow>


    </div>
  )
}

export default Dashboard