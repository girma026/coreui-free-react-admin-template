import React from 'react'
import CIcon from '@coreui/icons-react'
import {
  cilCamera,
  cilChartPie,
  cilCursor,
  cilHome,
  cilLockLocked,
  cilNotes,
  cilPuzzle,
  cilShieldAlt,
  cilSpeedometer,
  cilStar,
  cilDescription,
  cilQrCode,
  cilUser,
} from '@coreui/icons'
import { CNavGroup, CNavItem, CNavTitle } from '@coreui/react'

const _nav = [
  {
    nav_menuId: 10,
    component: CNavItem,
    name: 'መነሻ ገጽ',
    to: '/',
    icon: <CIcon icon={cilHome} customClassName="nav-icon" />,
  },
  {
    nav_menuId: 7,
    component: CNavItem,
    name: 'ዳሽቦርድ',
    to: '/dashboard',
    icon: <CIcon icon={cilSpeedometer} customClassName="nav-icon" />,
  },

  {
    nav_menuId: 1,
    component: CNavItem,
    name: 'ተጠቃሚዎች',
    to: '/users',
    icon: <CIcon icon={cilNotes} customClassName="nav-icon" />,
  },

  {
    nav_menuId: 4,
    component: CNavItem,
    name: 'የካሜራ ባለሙያዎች',
    to: '/cameramen',
    icon: <CIcon icon={cilCursor} customClassName="nav-icon" />,
  },
  {
    nav_menuId: 2,
    component: CNavItem,
    name: 'ካሜራዎች',
    to: '/cameras',
    icon: <CIcon icon={cilCamera} customClassName="nav-icon" />,
  },
  {
    nav_menuId: 3,
    component: CNavItem,
    name: 'ዲኤምኤንጂዎች (DMNGs)',
    to: '/dmngs',
    icon: <CIcon icon={cilStar} customClassName="nav-icon" />,
  },
  {
    nav_menuId: 5,
    component: CNavItem,
    name: 'የካሜራ እስቶር',
    to: '/camera-store',
    icon: <CIcon icon={cilChartPie} customClassName="nav-icon" />,
  },
  {
    nav_menuId: 11,
    component: CNavItem,
    name: 'የካሜራ እስቶር ሪፖርት',
    to: '/camera-store/report',
    icon: <CIcon icon={cilDescription} customClassName="nav-icon" />,
  },
  {
    nav_menuId: 6,
    component: CNavItem,
    name: 'የDMNG ተጨማሪ ዕቃዎች',
    to: '/dmng-accessories',
    icon: <CIcon icon={cilPuzzle} customClassName="nav-icon" />,
  },

  {
    nav_menuId: 8,
    component: CNavItem,
    name: 'ፈቃዶች',
    to: '/permissions',
    icon: <CIcon icon={cilShieldAlt} customClassName="nav-icon" />,
  },
  {
    nav_menuId: 14,
    component: CNavItem,
    name: 'ሚናዎች (Roles)',
    to: '/roles',
    icon: <CIcon icon={cilShieldAlt} customClassName="nav-icon" />,
  },
  {
    nav_menuId: 15,
    component: CNavItem,
    name: 'የሚና ተጠቃሚዎች',
    to: '/role-users',
    icon: <CIcon icon={cilUser} customClassName="nav-icon" />,
  },
  {
    nav_menuId: 9,
    component: CNavItem,
    name: 'የይለፍ ቃል ቀይር',
    to: '/change-password',
    icon: <CIcon icon={cilLockLocked} customClassName="nav-icon" />,
  },

]

export default _nav