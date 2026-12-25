import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Table, Button, Input, Space, Popconfirm, message, Card, Drawer, Form, Select, Checkbox } from 'antd'
import { SearchOutlined, PlusOutlined, DeleteOutlined, SaveOutlined } from '@ant-design/icons'
import CIcon from "@coreui/icons-react";
import { cilPencil } from "@coreui/icons";
import { useTranslation } from 'react-i18next'
import { getAllPermissions, deletePermission, createPermission, updatePermission } from '../../api/permissions'
import { getUsers } from '../../api/users'
import _nav from '../../_nav'

const { Option } = Select

const PermissionList = () => {
    const { t } = useTranslation()
    const navigate = useNavigate()
    const [form] = Form.useForm()
    const [permissions, setPermissions] = useState([])
    const [users, setUsers] = useState([])
    const [menuItems, setMenuItems] = useState([])
    const [loading, setLoading] = useState(false)
    const [submitLoading, setSubmitLoading] = useState(false)
    const [searchText, setSearchText] = useState('')
    const [drawerVisible, setDrawerVisible] = useState(false)
    const [editingId, setEditingId] = useState(null)

    useEffect(() => {
        fetchData()
        extractMenuItems()
    }, [])

    const fetchData = async () => {
        setLoading(true)
        try {
            const [permissionsRes, usersRes] = await Promise.all([getAllPermissions(), getUsers()])
            setPermissions(Array.isArray(permissionsRes) ? permissionsRes : (permissionsRes.data || []))
            const usersData = usersRes.data?.users || usersRes.data || usersRes || []
            setUsers(Array.isArray(usersData) ? usersData : [])
        } catch (error) {
            console.error('Error fetching data:', error)
            message.error("መረጃዎችን መጫን አልተቻለም")
        } finally {
            setLoading(false)
        }
    }

    const extractMenuItems = () => {
        const items = []
        _nav.forEach(group => {
            if (group.nav_menuId) {
                items.push({ id: group.nav_menuId, name: group.name })
            }
            if (group.items) {
                group.items.forEach(item => {
                    if (item.nav_menuId) {
                        items.push({ id: item.nav_menuId, name: item.name })
                    }
                })
            }
        })
        const unique = Array.from(new Map(items.map(item => [item.id, item])).values())
        setMenuItems(unique)
    }

    const handleOpenDrawer = (record = null) => {
        setDrawerVisible(true)
        if (record) {
            setEditingId(record.id)
            setTimeout(() => {
                form.setFieldsValue(record)
            }, 0)
        } else {
            setEditingId(null)
            form.resetFields()
        }
    }

    const handleCloseDrawer = () => {
        setDrawerVisible(false)
        setEditingId(null)
        form.resetFields()
    }

    const onFinish = async (values) => {
        setSubmitLoading(true)
        try {
            // Ensure nav_menuId is treated as an array of IDs
            const menuIds = Array.isArray(values.nav_menuId) ? values.nav_menuId : [values.nav_menuId];

            // Extract permission flags
            const { can_view, can_create, can_edit, can_delete } = values;
            const permissionFlags = { can_view, can_create, can_edit, can_delete };

            if (editingId) {
                // In Edit mode, we are modifying a specific permission record (ID: editingId).
                const newMenuId = menuIds[0];
                await updatePermission(editingId, { ...values, nav_menuId: newMenuId, ...permissionFlags });
                message.success('የፈቃድ መረጃው በተሳካ ሁኔታ ተሻሽሏል');
            } else {
                // In Create mode, we can create multiple permissions at once for the same user.
                const promises = menuIds.map((menuId) =>
                    createPermission({ ...values, nav_menuId: menuId, ...permissionFlags })
                );

                await Promise.all(promises);
                message.success(`${menuIds.length > 1 ? menuIds.length + ' ' : ''}ፈቃድ በተሳካ ሁኔታ ተፈጥሯል`);
            }

            handleCloseDrawer()
            fetchData()
        } catch (error) {
            console.error('Error saving permission:', error)
            message.error('ፈቃዱን ለመመዝገብ አልተቻለም')
        } finally {
            setSubmitLoading(false)
        }
    }

    const handleDelete = async (id) => {
        try {
            await deletePermission(id)
            message.success('ፈቃዱ በተሳካ ሁኔታ ተሰርዟል')
            fetchData()
        } catch (error) {
            console.error('Error deleting permission:', error)
            message.error('ፈቃዱን መሰረዝ አልተቻለም')
        }
    }

    const getUserName = (userId) => {
        const user = users.find((u) => u.id === userId)
        if (!user) return 'ያልታወቀ ተጠቃሚ'
        return user.fullName || user.name || 'ያልታወቀ ተጠቃሚ'
    }

    const getMenuName = (nav_menuId) => {
        const menuItem = _nav.find((item) => {
            if (item.nav_menuId === nav_menuId) return true;
            if (item.items) {
                return item.items.find(child => child.nav_menuId === nav_menuId);
            }
            return false;
        })
        if (!menuItem) return `ሜኑ መለያ: ${nav_menuId}`;
        if (menuItem.nav_menuId === nav_menuId) return menuItem.name;
        const child = menuItem.items.find(c => c.nav_menuId === nav_menuId);
        return child ? child.name : menuItem.name;
    }

    const columns = [
        {
            title: 'ተ.ቁ',
            key: 'index',
            render: (text, record, index) => index + 1,
            width: 60,
        },
        {
            title: 'ተጠቃሚ',
            dataIndex: 'userId',
            key: 'userId',
            render: (userId) => (
                <span>
                    {getUserName(userId)} <small className="text-muted">(መለያ: {userId})</small>
                </span>
            ),
            sorter: (a, b) => getUserName(a.userId).localeCompare(getUserName(b.userId)),
        },
        {
            title: 'የሜኑ ዝርዝር',
            dataIndex: 'nav_menuId',
            key: 'nav_menuId',
            render: (nav_menuId) => getMenuName(nav_menuId),
            sorter: (a, b) => getMenuName(a.nav_menuId).localeCompare(getMenuName(b.nav_menuId)),
        },
        {
            title: 'ፈቃዶች (V/C/E/D)',
            key: 'permissions',
            render: (text, record) => (
                <div className="d-flex gap-1">
                    <span title="View" className={`badge ${record.can_view ? 'bg-success' : 'bg-light text-muted'}`} style={{ width: '25px' }}>V</span>
                    <span title="Create" className={`badge ${record.can_create ? 'bg-primary' : 'bg-light text-muted'}`} style={{ width: '25px' }}>C</span>
                    <span title="Edit" className={`badge ${record.can_edit ? 'bg-info' : 'bg-light text-muted'}`} style={{ width: '25px' }}>E</span>
                    <span title="Delete" className={`badge ${record.can_delete ? 'bg-danger' : 'bg-light text-muted'}`} style={{ width: '25px' }}>D</span>
                </div>
            )
        },
        {
            title: 'ተግባራት',
            key: 'actions',
            render: (text, record) => (
                <Space size="middle">
                    <Button
                        type="link"
                        icon={<CIcon icon={cilPencil} />}
                        onClick={() => handleOpenDrawer(record)}
                    >
                        አሻሽል
                    </Button>
                    <Popconfirm
                        title="ይህንን ፈቃድ ለመሰረዝ እርግጠኛ ነዎት?"
                        onConfirm={() => handleDelete(record.id)}
                        okText="አዎ"
                        cancelText="አይ"
                    >
                        <Button type="link" danger icon={<DeleteOutlined />}>
                            ሰርዝ
                        </Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ]

    const filteredPermissions = permissions.filter((p) => {
        const searchLower = searchText.toLowerCase()
        return (
            getUserName(p.userId).toLowerCase().includes(searchLower) ||
            getMenuName(p.nav_menuId).toLowerCase().includes(searchLower)
        )
    })

    return (
        <div className="premium-container p-4">
            <Card className="premium-card border-0 shadow-sm overflow-hidden">
                <div className="premium-header-refined px-4 py-3 border-0 bg-white">
                    <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-4">
                        <div className="d-flex align-items-center gap-3">
                            <div className="refined-icon-box shadow-sm">
                                <PlusOutlined style={{ fontSize: '18px' }} />
                            </div>
                            <h3 className="mb-0 fw-bold header-title">የፈቃድ ማስተዳደሪያ</h3>
                        </div>

                        <div className="d-flex align-items-center flex-grow-1 mx-md-4 w-100" style={{ maxWidth: '500px' }}>
                            <div className="refined-search-container w-100">
                                <SearchOutlined className="refined-search-icon" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#a0aec0' }} />
                                <input
                                    type="text"
                                    className="refined-search-input"
                                    placeholder="ተጠቃሚ ወይም የሜኑ ዝርዝር ይፈልጉ..."
                                    value={searchText}
                                    onChange={(e) => setSearchText(e.target.value)}
                                    style={{ paddingLeft: '40px' }}
                                />
                            </div>
                        </div>

                        <div className="d-flex align-items-center gap-2">
                            <button className="refined-add-btn shadow-sm" onClick={() => handleOpenDrawer()}>
                                <PlusOutlined />
                                <span>ፈቃድ ጨምር</span>
                            </button>
                        </div>
                    </div>
                </div>
                <div style={{ padding: '24px' }}>
                    <Table
                        columns={columns}
                        dataSource={filteredPermissions}
                        rowKey="id"
                        loading={loading}
                        className="premium-table"
                        pagination={{
                            pageSize: 10,
                            showSizeChanger: true,
                            showTotal: (total, range) => `${range[0]}-${range[1]} ከጠቅላላ ${total} ዝርዝሮች`,
                        }}
                    />
                </div>
            </Card>

            <Drawer
                title={editingId ? "ፈቃድ አሻሽል" : "አዲስ ፈቃድ ጨምር"}
                size="default"
                style={{ width: 450 }}
                onClose={handleCloseDrawer}
                open={drawerVisible}
                styles={{ body: { paddingBottom: 80 } }}
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={onFinish}
                >
                    <Form.Item
                        name="userId"
                        label="ተጠቃሚ"
                        rules={[{ required: true, message: 'እባክዎን ተጠቃሚ ይምረጡ' }]}
                    >
                        <Select showSearch placeholder="ተጠቃሚ ይምረጡ" optionFilterProp="children">
                            {users.map(user => (
                                <Option key={user.id} value={user.id}>
                                    {user.fullName || user.name} (መለያ: {user.id})
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="nav_menuId"
                        label={
                            <div className="d-flex justify-content-between align-items-center w-100">
                                <span>የሜኑ ዝርዝር</span>
                                <Button
                                    type="link"
                                    size="small"
                                    onClick={() => form.setFieldsValue({ nav_menuId: menuItems.map(i => i.id) })}
                                >
                                    ሁሉንም ምረጥ (Select All)
                                </Button>
                            </div>
                        }
                        rules={[{ required: true, message: 'እባክዎን የሜኑ ዝርዝር ይምረጡ' }]}
                    >
                        <Select
                            mode="multiple"
                            placeholder="የሜኑ ዝርዝር ይምረጡ"
                            optionFilterProp="children"
                            allowClear
                        >
                            {menuItems.map(item => (
                                <Option key={item.id} value={item.id}>
                                    {item.name} (መለያ: {item.id})
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        label={
                            <div className="d-flex justify-content-between align-items-center w-100">
                                <span>ፈቃዶች</span>
                                <Button
                                    type="link"
                                    size="small"
                                    onClick={() => form.setFieldsValue({
                                        can_view: true,
                                        can_create: true,
                                        can_edit: true,
                                        can_delete: true
                                    })}
                                >
                                    ሁሉንም ፍቀድ (Full Access)
                                </Button>
                            </div>
                        }
                        className="mb-4"
                    >
                        <div className="d-flex flex-wrap gap-4 p-3 bg-light rounded-3">
                            <Form.Item name="can_view" valuePropName="checked" noStyle initialValue={true}>
                                <Checkbox>ማየት (View)</Checkbox>
                            </Form.Item>
                            <Form.Item name="can_create" valuePropName="checked" noStyle initialValue={false}>
                                <Checkbox>መመዝገብ (Create)</Checkbox>
                            </Form.Item>
                            <Form.Item name="can_edit" valuePropName="checked" noStyle initialValue={false}>
                                <Checkbox>ማሻሻል (Edit)</Checkbox>
                            </Form.Item>
                            <Form.Item name="can_delete" valuePropName="checked" noStyle initialValue={false}>
                                <Checkbox>መሰረዝ (Delete)</Checkbox>
                            </Form.Item>
                        </div>
                    </Form.Item>
                    <Form.Item>
                        <Button
                            type="primary"
                            htmlType="submit"
                            icon={<SaveOutlined />}
                            loading={submitLoading}
                            block
                            className="premium-button-primary"
                            style={{ height: '45px', borderRadius: '10px' }}
                        >
                            ፈቃድ አስቀምጥ
                        </Button>
                    </Form.Item>
                </Form>
            </Drawer>
        </div>
    )
}

export default PermissionList