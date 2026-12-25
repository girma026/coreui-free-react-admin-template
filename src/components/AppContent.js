import React, { Suspense, useEffect, useRef } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { CContainer, CSpinner } from '@coreui/react'

// routes config
import routes from '../routes'
import userService from '../services/userService'

const INACTIVITY_TIMEOUT_MS = 10 * 60 * 1000
const ACTIVITY_EVENTS = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart', 'pointerdown']

const AppContent = () => {
  const token = localStorage.getItem('token')
  const storedPerms = localStorage.getItem('permissions')
  const allowedIds = storedPerms ? JSON.parse(storedPerms) : []
  const navigate = useNavigate()
  const inactivityTimerRef = useRef(null)

  useEffect(() => {
    if (!token) return undefined

    const logoutForInactivity = () => {
      userService.logout()
      navigate('/login', { replace: true })
    }

    const resetInactivityTimer = () => {
      window.clearTimeout(inactivityTimerRef.current)
      inactivityTimerRef.current = window.setTimeout(
        logoutForInactivity,
        INACTIVITY_TIMEOUT_MS,
      )
    }

    resetInactivityTimer()
    ACTIVITY_EVENTS.forEach((eventName) => {
      window.addEventListener(eventName, resetInactivityTimer, { passive: true })
    })

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        resetInactivityTimer()
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      window.clearTimeout(inactivityTimerRef.current)
      ACTIVITY_EVENTS.forEach((eventName) => {
        window.removeEventListener(eventName, resetInactivityTimer)
      })
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [token, navigate])

  if (!token) {
    return <Navigate to="/login" replace />
  }

  return (
    <CContainer className="px-4" lg>
      <Suspense fallback={<CSpinner color="primary" />}>
        <Routes>
          {routes.map((route, idx) => {
            // Check if the route requires a specific permission
            const isAuthorized = !route.nav_menuId || allowedIds.includes(route.nav_menuId)

            return (
              route.element && (
                <Route
                  key={idx}
                  path={route.path}
                  exact={route.exact}
                  name={route.name}
                  element={isAuthorized ? <route.element /> : <Navigate to="/dashboard" replace />}
                />
              )
            )
          })}
          <Route path="/" element={<Navigate to="dashboard" replace />} />
        </Routes>
      </Suspense>
    </CContainer>
  )
}

export default React.memo(AppContent)
