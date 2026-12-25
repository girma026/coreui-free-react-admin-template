import React from 'react'

const Dashboard = React.lazy(() => import('./views/dashboard/Dashboard'))
const Home = React.lazy(() => import('./views/home/Home'))
// Core Modules
const UserList = React.lazy(() => import('./views/users/UserList'))
const CameraList = React.lazy(() => import('./views/cameras/CameraList'))
const CameramanList = React.lazy(() => import('./views/cameramen/CameramanList'))
const CameramanReport = React.lazy(() => import('./views/cameramen/CameramanReport'))
const CameraStoreList = React.lazy(() => import('./views/cameraStore/CameraStoreList'))
const CameraStoreReport = React.lazy(() => import('./views/cameraStore/CameraStoreReport'))
const DMNGList = React.lazy(() => import('./views/dmngs/DMNGList'))
const DMNGAccessoryList = React.lazy(() => import('./views/dmngAccessories/DMNGAccessoryList'))
const ChangePassword = React.lazy(() => import('./views/users/ChangePassword'))
const PermissionList = React.lazy(() => import('./views/permissions/PermissionList'))
const RoleList = React.lazy(() => import('./views/roles/RoleList'))
const RoleUserList = React.lazy(() => import('./views/roles/RoleUserList'))

const routes = [
  { path: '/', exact: true, name: 'Home', element: Home, nav_menuId: 10 },
  { path: '/dashboard', name: 'Dashboard', element: Dashboard, nav_menuId: 7 },
  { path: '/cameras', name: 'Cameras', element: CameraList, nav_menuId: 2 },
  { path: '/cameramen', name: 'Cameramen', element: CameramanList, exact: true, nav_menuId: 4 },
  { path: '/cameramen/report', name: 'Cameraman Report', element: CameramanReport, nav_menuId: 12 },
  { path: '/camera-store', name: 'Camera Store', element: CameraStoreList, exact: true, nav_menuId: 5 },
  { path: '/camera-store/report', name: 'Camera Store Report', element: CameraStoreReport, nav_menuId: 11 },
  { path: '/dmngs', name: 'DMNGs', element: DMNGList, nav_menuId: 3 },
  { path: '/dmng-accessories', name: 'DMNG Accessories', element: DMNGAccessoryList, nav_menuId: 6 },
  { path: '/users', name: 'Users', element: UserList, nav_menuId: 1 },
  { path: '/change-password', name: 'Change Password', element: ChangePassword, nav_menuId: 9 },
  { path: '/permissions', name: 'Permissions', element: PermissionList, nav_menuId: 8 },
  { path: '/roles', name: 'Roles', element: RoleList, nav_menuId: 14 },
  { path: '/role-users', name: 'Role Users', element: RoleUserList, nav_menuId: 15 },
]

export default routes
