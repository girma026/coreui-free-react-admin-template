import React, { useState, useEffect } from "react";
import {
    CCol,
    CRow,
    CSpinner,
    CCardBody,
    CAlert,
} from "@coreui/react";
import { CChart } from "@coreui/react-chartjs";
import CIcon from "@coreui/icons-react";
import {
    cilStorage,
    cilCheckCircle,
    cilXCircle,
    cilWarning,
    cilClock,
    cilHistory,
    cilPlus,
    cilSearch,
    cilUser,
    cilSettings,
    cilBell,
} from "@coreui/icons";

import cameraStoreService from "../../services/cameraStoreService";
import userService from "../../services/userService";
import "../dashboard/Dashboard.css"; // Reuse dashboard styles for cards
import "./Home.css";

const Home = () => {
    const user = userService.getCurrentUser();
    const [currentTime, setCurrentTime] = useState(new Date());
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [stats, setStats] = useState({
        totalEntries: 0,
        inUse: 0,
        available: 0,
        recentCheckouts: 0,
        overdue: 0,
        recentLogs: [],
        locationData: { labels: [], datasets: [] },
        statusChartData: { labels: [], datasets: [] },
    });

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                setLoading(true);
                const response = await cameraStoreService.getAllCameraStores();
                const data = response.data.cameraStores || response.data || [];

                const inUseCount = data.filter(item => !item.IsAvailable).length;
                const availableCount = data.filter(item => item.IsAvailable).length;

                // Overdue logic: Not available and ReturnDate is in the past
                const now = new Date();
                const overdueCount = data.filter(item =>
                    !item.IsAvailable &&
                    item.ReturnDate &&
                    new Date(item.ReturnDate) < now
                ).length;

                // Simple logic for "Recently changed" - items added in the last 24 hours
                const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
                const recentCount = data.filter(item => new Date(item.AddedDate) > oneDayAgo).length;

                // Location-based data processing
                const locationCounts = data.reduce((acc, item) => {
                    const loc = item.Location || "ያልተገለጸ";
                    acc[loc] = (acc[loc] || 0) + 1;
                    return acc;
                }, {});

                const topLocations = Object.entries(locationCounts)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 5);

                // Generate recent activity items from data
                const recentLogs = data
                    .sort((a, b) => new Date(b.AddedDate) - new Date(a.AddedDate))
                    .slice(0, 6)
                    .map(item => ({
                        time: new Date(item.AddedDate).toLocaleDateString('am-ET'),
                        text: `${item.CameramanName || 'ያልታወቀ ባለሙያ'} - ${item.CameraBrand || ''} ${item.IsAvailable ? 'ተመላሽ ተደረገ' : 'ወደ ' + (item.Location || 'ውጪ') + ' ወጣ'}`,
                        id: item.CameraStoreId
                    }));

                setStats({
                    totalEntries: data.length,
                    inUse: inUseCount,
                    available: availableCount,
                    recentCheckouts: recentCount,
                    overdue: overdueCount,
                    recentLogs,
                    locationData: {
                        labels: topLocations.map(l => l[0]),
                        datasets: [{
                            label: 'ካሜራዎች',
                            backgroundColor: '#20b8a6',
                            data: topLocations.map(l => l[1]),
                        }]
                    },
                    statusChartData: {
                        labels: ['እስቶር ያሉ', 'በውጪ ያሉ'],
                        datasets: [{
                            backgroundColor: ['#35d399', '#ef6a7b'],
                            data: [availableCount, inUseCount],
                        }]
                    }
                });
            } catch (err) {
                console.error("Error fetching camera store stats:", err);
                setError("የእስቶር ስታቲስቲክስ መጫን አልተቻለም");
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const getGreeting = () => {
        const hour = currentTime.getHours();
        if (hour < 12) return "እንደምን አደሩ";
        if (hour < 17) return "እንደምን ዋሉ";
        return "እንደምን አመሹ";
    };

    const formatDate = (date) => {
        return date.toLocaleDateString('am-ET', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="loader-wrapper">
                <div className="fancy-spinner mb-4"></div>
                <p className="text-muted fw-semibold">የእስቶር መረጃ በመጫን ላይ...</p>
            </div>
        );
    }

    return (
        <div className="dashboard-wrapper home-page">
            {/* Command Center Hero */}
            <div className="dashboard-hero home-hero mb-4">
                <CRow className="align-items-center">
                    <CCol md={8}>
                        <div className="d-flex align-items-center gap-3 mb-2">
                            <div className="status-pill">
                                <span className="pulse-dot"></span>
                                ቀጥታ ስርጭት (Live)
                            </div>
                            <span className="text-white opacity-50">|</span>
                            <span className="small fw-semibold">{formatDate(currentTime)}</span>
                        </div>
                        <h4>{getGreeting()}፣ {user?.name || "ባለሙያ"}!</h4>
                        <div className="opacity-75 fs-5">የእስቶር አስተዳደር </div>
                    </CCol>
                    <CCol md={4} className="text-md-end mt-3 mt-md-0">
                        <div className="time-display glass-card d-inline-block px-4 py-2 text-white border-0 bg-white bg-opacity-10 backdrop-blur">
                            <h2 className="mb-0 fw-bold">{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</h2>
                        </div>
                    </CCol>
                </CRow>
            </div>

            {error && (
                <CAlert color="danger" className="mb-4 rounded-4 border-0 shadow-sm d-flex align-items-center">
                    <CIcon icon={cilWarning} className="me-2" />
                    {error}
                </CAlert>
            )}

            {/* Quick Actions & High-level Stats */}
            <CRow className="mb-4 g-4 home-summary">
                {/* Visual Overview Card */}
                <CCol lg={12} className="animate-fade-in animate-delay-1">
                    <div className="glass-card p-4">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h5 className="fw-bold mb-0">የካሜራዎች አጠቃላይ ሁኔታ</h5>
                            <CIcon icon={cilSettings} className="text-muted cursor-pointer" />
                        </div>
                        <CRow className="text-center">
                            <CCol xs={4}>
                                <div className="stat-value text-primary mb-0">{stats.totalEntries}</div>
                                <div className="stat-label">ጠቅላላ ካሜራዎች</div>
                                <div className="progress mt-3" style={{ height: '6px' }}>
                                    <div className="progress-bar bg-primary" style={{ width: '100%' }}></div>
                                </div>
                            </CCol>
                            <CCol xs={4}>
                                <div className="stat-value text-danger mb-0">{stats.inUse}</div>
                                <div className="stat-label">በውጪ ያሉ</div>
                                <div className="progress mt-3" style={{ height: '6px' }}>
                                    <div className="progress-bar bg-danger" style={{ width: `${(stats.inUse / stats.totalEntries) * 100 || 0}%` }}></div>
                                </div>
                            </CCol>
                            <CCol xs={4}>
                                <div className="stat-value text-success mb-0">{stats.available}</div>
                                <div className="stat-label">እስቶር ያሉ</div>
                                <div className="progress mt-3" style={{ height: '6px' }}>
                                    <div className="progress-bar bg-success" style={{ width: `${(stats.available / stats.totalEntries) * 100 || 0}%` }}></div>
                                </div>
                            </CCol>
                        </CRow>
                    </div>
                </CCol>
            </CRow>

            {/* Smaller Detail Cards */}
            <CRow className="mb-4 g-4 home-secondary-stats">
                <CCol sm={6} lg={3} className="animate-fade-in animate-delay-1">
                    <div className="glass-card p-3 d-flex align-items-center gap-3">
                        <div className="stat-icon-wrapper bg-gradient-info rounded-circle" style={{ width: '48px', height: '48px' }}>
                            <CIcon icon={cilClock} size="sm" />
                        </div>
                        <div>
                            <div className="stat-label" style={{ fontSize: '0.65rem' }}>ባለፉት 24 ሰዓታት</div>
                            <div className="h5 mb-0 fw-bold">{stats.recentCheckouts}</div>
                        </div>
                    </div>
                </CCol>
                <CCol sm={6} lg={3} className="animate-fade-in animate-delay-2">
                    <div className={`glass-card p-3 d-flex align-items-center gap-3 ${stats.overdue > 0 ? 'border-danger' : ''}`}>
                        <div className={`stat-icon-wrapper ${stats.overdue > 0 ? 'bg-gradient-danger' : 'bg-gradient-warning'} rounded-circle`} style={{ width: '48px', height: '48px' }}>
                            <CIcon icon={stats.overdue > 0 ? cilXCircle : cilBell} size="sm" />
                        </div>
                        <div>
                            <div className="stat-label" style={{ fontSize: '0.65rem' }}>የዘገዩ ካሜራዎች</div>
                            <div className={`h5 mb-0 fw-bold ${stats.overdue > 0 ? 'text-danger' : ''}`}>{stats.overdue}</div>
                        </div>
                    </div>
                </CCol>
                <CCol sm={6} lg={3} className="animate-fade-in animate-delay-3">
                    <div className="glass-card p-3 d-flex align-items-center gap-3">
                        <div className="stat-icon-wrapper bg-gradient-success rounded-circle" style={{ width: '48px', height: '48px' }}>
                            <CIcon icon={cilCheckCircle} size="sm" />
                        </div>
                        <div>
                            <div className="stat-label" style={{ fontSize: '0.65rem' }}>አክቲቭ አካውንት</div>
                            <div className="h5 mb-0 fw-bold">ዝግጁ</div>
                        </div>
                    </div>
                </CCol>
            </CRow>

            {/* Visual Analytics Charts */}
            <CRow className="mb-4 g-4 footer-analytics home-analytics">
                <CCol lg={7} className="animate-fade-in animate-delay-2">
                    <div className="glass-card p-4">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h5 className="fw-bold mb-0">በቦታ (Location) አጠቃቀም</h5>
                            <span className="badge-modern badge-info-modern">ከፍተኛ 5 ቦታዎች</span>
                        </div>
                        <div style={{ height: '300px' }}>
                            <CChart
                                type="bar"
                                data={stats.locationData}
                                options={{
                                    maintainAspectRatio: false,
                                    plugins: {
                                        legend: { display: false }
                                    },
                                    scales: {
                                        y: { beginAtZero: true, grid: { display: false } },
                                        x: { grid: { display: false } }
                                    }
                                }}
                            />
                        </div>
                    </div>
                </CCol>

                <CCol lg={5} className="animate-fade-in animate-delay-3">
                    <div className="glass-card p-4">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h5 className="fw-bold mb-0">የካሜራዎች ስርጭት</h5>
                            <CIcon icon={cilHistory} className="text-muted" />
                        </div>
                        <div style={{ height: '300px', display: 'flex', justifyContent: 'center' }}>
                            <CChart
                                type="doughnut"
                                data={stats.statusChartData}
                                options={{
                                    maintainAspectRatio: false,
                                    plugins: {
                                        legend: { position: 'bottom' }
                                    }
                                }}
                            />
                        </div>
                    </div>
                </CCol>
            </CRow>

            {/* AI Insights & Activity Row */}
            <CRow className="mb-4 g-4 footer-activity home-activity">
                {/* System Status Glow Card */}
                <CCol lg={4} className="animate-fade-in animate-delay-1">
                    <div className="glass-card glow-card p-4 h-100">
                        <div className="icon-box-lg bg-gradient-primary shadow-sm" style={{ width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <CIcon icon={cilSettings} className="text-white" />
                        </div>
                        <h5 className="fw-bold mb-3 mt-2">የስርዓት ሁኔታ (System)</h5>
                        <div className="d-flex justify-content-between mb-2 small fw-semibold">
                            <span className="text-muted">የመሣሪያዎች ጤንነት</span>
                            <span className="text-success">100%</span>
                        </div>
                        <div className="progress mb-4" style={{ height: '6px' }}>
                            <div className="progress-bar bg-success" style={{ width: '100%' }}></div>
                        </div>
                        <div className="d-flex justify-content-between mb-2 small fw-semibold">
                            <span className="text-muted">የእስቶር አጠቃቀም</span>
                            <span className="text-primary">{Math.round((stats.inUse / stats.totalEntries) * 100) || 0}%</span>
                        </div>
                        <div className="progress mb-4" style={{ height: '6px' }}>
                            <div className="progress-bar bg-primary" style={{ width: `${(stats.inUse / stats.totalEntries) * 100}%` }}></div>
                        </div>
                        <button className="btn btn-light w-100 rounded-3 fw-bold mt-2 py-2">ዝርዝር መግለጫ</button>
                    </div>
                </CCol>

                {/* Recent Activity Timeline */}
                <CCol lg={8} className="animate-fade-in animate-delay-2">
                    <div className="glass-card p-4 h-100">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h5 className="fw-bold mb-0">የቅርብ ጊዜ እንቅስቃሴዎች</h5>
                            <CIcon icon={cilHistory} className="text-muted" />
                        </div>
                        <div className="activity-feed-container">
                            {stats.recentLogs && stats.recentLogs.length > 0 ? (
                                stats.recentLogs.map((log) => (
                                    <div key={log.id} className="activity-item">
                                        <div className="activity-time">{log.time}</div>
                                        <div className="activity-text fw-semibold">{log.text}</div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-5">
                                    <p className="text-muted">ምንም እንቅስቃሴ አልተመዘገበም</p>
                                </div>
                            )}
                        </div>
                    </div>
                </CCol>
            </CRow>

        </div>
    );
};

export default Home;