import React from 'react'
import {
  CBadge,
  CDropdown,
  CDropdownDivider,
  CDropdownHeader,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
} from '@coreui/react'
import {
  cilBell,
  cilCreditCard,
  cilCommentSquare,
  cilEnvelopeOpen,
  cilFile,
  cilLockUnlocked,
  cilExitToApp,
  cilSettings,
  cilTask,
  cilUser,
} from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import './AppHeaderDropdown.css'

import userService from '../../services/userService'
import { useNavigate } from 'react-router-dom'

const AppHeaderDropdown = () => {
  const user = userService.getCurrentUser()
  const navigate = useNavigate()

  const handleLockAccount = () => {
    userService.logout()
    navigate('/login')
  }

  const handleChangePassword = () => {
    navigate('/change-password')
  }

  return (
    <CDropdown variant="nav-item">
      <CDropdownToggle placement="bottom-end" className="py-0 pe-0" caret={false}>
        <span className="app-profile-avatar" aria-label="User profile">
          <CIcon icon={cilUser} size="lg" />
        </span>
      </CDropdownToggle>
      <CDropdownMenu className="app-profile-menu pt-0" placement="bottom-end">
        <CDropdownHeader className="app-profile-header fw-semibold">
          <div className="fw-bold">{user?.name || 'User'}</div>
          {user?.email && <div className="fw-light small">{user.email}</div>}
        </CDropdownHeader>
        <CDropdownItem
          onClick={handleChangePassword}
          style={{ cursor: 'pointer' }}
          className="app-profile-action"
        >
          <CIcon icon={cilLockUnlocked} className="me-2" />
          የይለፍ ቃል ቀይር
        </CDropdownItem>
        <CDropdownItem onClick={handleLockAccount} style={{ cursor: 'pointer' }} className="app-profile-logout text-danger">
          <CIcon icon={cilExitToApp} className="me-2" />
          አካውንቱን ዝጋ
        </CDropdownItem>
      </CDropdownMenu>
    </CDropdown>
  )
}

export default AppHeaderDropdown
