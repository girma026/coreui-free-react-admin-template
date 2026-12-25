import React from 'react'
import { useSelector, useDispatch } from 'react-redux'

import {
    CCloseButton,
    CSidebar,
    CSidebarBrand,
    CSidebarFooter,
    CSidebarHeader,
    CSidebarToggler,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'

import { AppSidebarNav } from './AppSidebarNav'

// sidebar nav config
import navigation from '../_nav'
import logoImg from '../assets/images/avatars/10.png'

const AppSidebar = () => {
    const dispatch = useDispatch()
    const unfoldable = useSelector((state) => state.sidebarUnfoldable)
    const sidebarShow = useSelector((state) => state.sidebarShow)

    return (
        <CSidebar
            className="border-end-0 app-sidebar"
            colorScheme="dark"
            style={{ backgroundColor: '#12333b' }}
            position="fixed"
            unfoldable={unfoldable}
            visible={sidebarShow}
            onVisibleChange={(visible) => {
                dispatch({ type: 'set', sidebarShow: visible })
            }}
        >
            <CSidebarHeader className="border-bottom">
                <CSidebarBrand to="/">
                    <img src={logoImg} alt="Logo" height={32} className="sidebar-brand-full" />
                    <img src={logoImg} alt="Logo" height={32} className="sidebar-brand-narrow" />
                    <span className="sidebar-brand-copy">
                        <strong>EBC Camera</strong>
                        <small>Store Management</small>
                    </span>
                </CSidebarBrand>
                <CCloseButton
                    className="d-lg-none"
                    dark
                    onClick={() => dispatch({ type: 'set', sidebarShow: false })}
                />
            </CSidebarHeader>
            <AppSidebarNav items={(() => {
                const storedPerms = localStorage.getItem('permissions');
                if (!storedPerms) return []; // Or default to open if no perms? Probably restrict for safety.

                try {
                    const allowedIds = JSON.parse(storedPerms);
                    // Filter navigation items
                    // Items can be single links or groups. Groups usually have sub-items.
                    // If an item has nav_menuId, check if it's in allowedIds.
                    // If no nav_menuId (like titles), include it IF at least one child is visible (harder) or just include generally.
                    // For titles (CNavTitle), we usually include them unless we want to hide empty sections.

                    return navigation.filter(item => {
                        // Always show titles for now, or refine logic to hide if section empty
                        if (item.component && item.component.name === 'CNavTitle') return true;

                        // If item has nav_menuId, check permission
                        if (item.nav_menuId) {
                            return allowedIds.includes(item.nav_menuId);
                        }

                        // If no nav_menuId, assume public or handle children logic if deeper nesting exists
                        // For this simple structure, we assume items have IDs or are titles.
                        return true;
                    });
                } catch (e) {
                    console.error("Error parsing permissions", e);
                    return [];
                }
            })()} />
            <CSidebarFooter className="border-top d-none d-lg-flex">
                <CSidebarToggler
                    onClick={() => dispatch({ type: 'set', sidebarUnfoldable: !unfoldable })}
                />
            </CSidebarFooter>
        </CSidebar>
    )
}

export default React.memo(AppSidebar)
