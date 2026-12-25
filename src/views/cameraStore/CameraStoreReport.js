import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import {
    CTable,
    CTableBody,
    CTableHead,
    CTableHeaderCell,
    CTableRow,
    CButton,
    CSpinner,
    CFormLabel,
    CFormSelect,
    CPagination,
    CPaginationItem,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import {
    cilPrint,
    cilCloudDownload,
    cilStorage,
    cilXCircle,
    cilCheckCircle,
    cilSearch,
} from "@coreui/icons";
import cameraStoreService from "../../services/cameraStoreService";
import userService from "../../services/userService";
import { DatePicker, message } from "antd";
import dayjs from "dayjs";
import html2pdf from "html2pdf.js";
import reportLogo from "../../assets/images/avatars/10.png";
import "../shared/ManagementPages.css";
import "./CameraStoreReport.css";

// --- ሎጎዎች ---
const REPORT_LOGO_LEFT = reportLogo;

// እውነተኛውን ቀንና ሰዓት ከማንኛውም የዳታቤዝ ፊልድ ፈልጎ የሚያገኝ ብልህ ፋንክሽን
const getBestDateTime = (item, dateField) => {
    if (!item) return null;

    const primaryVal = item[dateField];

    // 1. መጀመሪያ ዋናው ፊልድ ካለ እንፈትሽ
    if (primaryVal) {
        const d = new Date(primaryVal);
        if (!isNaN(d.getTime()) && (d.getHours() !== 0 || d.getMinutes() !== 0 || d.getSeconds() !== 0)) {
            return d;
        }
    }

    // 2. ሰዓቱ 00:00:00 ከሆነ ዳታቤዙ ውስጥ የተመዘገበበትን እውነተኛ ሰዓት (CreatedAt / Time) ፈልግ
    if (dateField === "AddedDate") {
        const candidates = [
            item.AddedTime,
            item.OutTime,
            item.Time,
            item.CreatedAt,
            item.createdAt,
            item.created_at,
            item.CreatedDate,
            item.createdDate,
        ];

        for (const cand of candidates) {
            if (cand) {
                const d = new Date(cand);
                if (!isNaN(d.getTime())) return d;
                if (typeof cand === "string" && /^\d{1,2}:\d{2}/.test(cand)) {
                    const [h, m] = cand.split(":").map(Number);
                    const baseDate = primaryVal ? new Date(primaryVal) : new Date();
                    baseDate.setHours(h, m, 0, 0);
                    return baseDate;
                }
            }
        }
    }

    // 3. ምንም ሌላ ሰዓት ካልተገኘ ዋናውን ቀን ተጠቀም
    if (primaryVal) {
        const d = new Date(primaryVal);
        if (!isNaN(d.getTime())) return d;
    }

    return null;
};

// 1. የሳምንቱ ቀን እና የቀን መቁጠሪያ (ምሳሌ፡ ሰኞ፣ 07/12/2026)
const formatReportDayAndDate = (item, dateField) => {
    const dateObj = getBestDateTime(item, dateField);
    if (!dateObj) return "-";

    const daysAmharic = ["እሁድ", "ሰኞ", "ማክሰኞ", "ረቡዕ", "ሐሙስ", "አርብ", "ቅዳሜ"];
    const dayName = daysAmharic[dateObj.getDay()];

    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, "0");
    const day = String(dateObj.getDate()).padStart(2, "0");

    return `${dayName}፣ ${day}/${month}/${String(year).slice(-2)}`;
};

const formatDateDDMMYY = (date) => {
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = String(date.getFullYear()).slice(-2);
    return `${day}/${month}/${year}`;
};

// 2. የኢትዮጵያ ሰዓት አቆጣጠር
const formatRealEthiopianTime = (item, dateField) => {
    const dateObj = getBestDateTime(item, dateField);
    if (!dateObj) return "";

    const rawHours = dateObj.getHours();
    const rawMinutes = dateObj.getMinutes();

    // የኢትዮጵያ ሰዓት ስሌት (የ 6 ሰዓት ልዩነት)
    const ethHours = (rawHours - 6 + 24) % 24;
    let ethPeriod = "ጠዋት";

    if (rawHours >= 6 && rawHours < 12) {
        ethPeriod = "ጠዋት";
    } else if (rawHours >= 12 && rawHours < 18) {
        ethPeriod = "ከሰዓት";
    } else if (rawHours >= 18 && rawHours < 23) {
        ethPeriod = "ምሽት";
    } else {
        ethPeriod = "ሌሊት";
    }

    const ethDisplayHour = ethHours % 12 || 12;
    const minutesFormatted = String(rawMinutes).padStart(2, "0");

    return `${ethDisplayHour}:${minutesFormatted} ${ethPeriod}`;
};

const toDateInputValue = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

const getLatestScansByStore = (scans) => {
    const latestScans = new Map();

    scans.forEach((scan) => {
        if (scan.camera_store_id == null || scan.scannedDate == null) return;

        const scannedAt = new Date(scan.scannedDate).getTime();
        if (!Number.isFinite(scannedAt)) return;

        const storeId = String(scan.camera_store_id);
        const current = latestScans.get(storeId);
        const scanId = Number(scan.id);
        const currentScanId = Number(current?.id);

        if (
            !current
            || scannedAt > current.scannedAt
            || (scannedAt === current.scannedAt && scanId > currentScanId)
        ) {
            latestScans.set(storeId, { ...scan, scannedAt });
        }
    });

    return latestScans;
};

const parseLocalDateBoundary = (dateStr, isEndOfDay = false) => {
    if (!dateStr) return null;
    const [year, month, day] = dateStr.split("-").map(Number);
    if (!year || !month || !day) return null;
    return isEndOfDay
        ? new Date(year, month - 1, day, 23, 59, 59, 999)
        : new Date(year, month - 1, day, 0, 0, 0, 0);
};

const CameraStoreReport = () => {
    const [allData, setAllData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

    // Filters
    const [fromDate, setFromDate] = useState(() => toDateInputValue(new Date()));
    const [toDate, setToDate] = useState(() => toDateInputValue(new Date()));
    const [datePreset, setDatePreset] = useState("today");
    const [filterStatus, setFilterStatus] = useState("all");
    const [searchText, setSearchText] = useState("");

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const reportRef = useRef();

    const fetchData = useCallback(async (showLoading = false) => {
        try {
            if (showLoading) setLoading(true);
            const [response, scans, usersResponse] = await Promise.all([
                cameraStoreService.getAllCameraStores(),
                cameraStoreService.getAllScans(),
                userService.getAllUsers(),
            ]);
            const items = response.data?.cameraStores || response.data || [];
            const users = usersResponse.data?.users;
            if (!Array.isArray(items) || !Array.isArray(scans) || !Array.isArray(users)) {
                throw new Error("Unexpected camera store, scan, or user response");
            }

            const latestScansByStore = getLatestScansByStore(scans);
            const userNamesById = new Map(
                users
                    .filter((user) => user.id != null && user.name)
                    .map((user) => [String(user.id), user.name.trim()]),
            );
            setAllData(items.map((item) => {
                const latestScan = latestScansByStore.get(String(item.CameraStoreId));
                const itemScanBy = item.ScanBy == null ? "" : String(item.ScanBy).trim();
                const scanBy = latestScan?.userName?.trim()
                    ?? userNamesById.get(String(latestScan?.userId))
                    ?? (itemScanBy && !/^\d+$/.test(itemScanBy) ? itemScanBy : null)
                    ?? userNamesById.get(itemScanBy)
                    ?? null;
                return { ...item, ScanBy: scanBy };
            }));
        } catch (error) {
            console.error("Error fetching report data:", error);
            if (showLoading) message.error("መረጃውን ማግኘት አልተቻለም");
        } finally {
            if (showLoading) setLoading(false);
        }
    }, []);

    useEffect(() => {
        void fetchData(true);

        const refreshVisibleReport = () => {
            if (!document.hidden) void fetchData();
        };
        const refreshInterval = window.setInterval(refreshVisibleReport, 15000);
        window.addEventListener("focus", refreshVisibleReport);
        document.addEventListener("visibilitychange", refreshVisibleReport);

        return () => {
            window.clearInterval(refreshInterval);
            window.removeEventListener("focus", refreshVisibleReport);
            document.removeEventListener("visibilitychange", refreshVisibleReport);
        };
    }, [fetchData]);

    // Filter Logic
    const filteredData = useMemo(() => {
        let result = allData;

        if (fromDate) {
            const start = parseLocalDateBoundary(fromDate, false);
            if (start) {
                result = result.filter((item) => item.AddedDate && new Date(item.AddedDate) >= start);
            }
        }

        if (toDate) {
            const end = parseLocalDateBoundary(toDate, true);
            if (end) {
                result = result.filter((item) => item.AddedDate && new Date(item.AddedDate) <= end);
            }
        }

        if (filterStatus === "in-use") {
            result = result.filter((item) => !item.IsAvailable);
        } else if (filterStatus === "available") {
            result = result.filter((item) => item.IsAvailable);
        }

        const search = searchText.trim().toLowerCase();
        if (search) {
            result = result.filter((item) =>
                [
                    item.CameramanName,
                    item.Location,
                    item.DMNGSerialNumber,
                    item.CameraBrand,
                    item.CameraSerialNumber,
                    item.ScanBy,
                ].some((value) => String(value ?? "").toLowerCase().includes(search)),
            );
        }

        return result;
    }, [allData, fromDate, toDate, filterStatus, searchText]);

    useEffect(() => {
        setCurrentPage(1);
    }, [fromDate, toDate, filterStatus, searchText]);

    // Statistics
    const stats = useMemo(() => {
        return {
            total: filteredData.length,
            inUse: filteredData.filter((item) => !item.IsAvailable).length,
            available: filteredData.filter((item) => item.IsAvailable).length,
        };
    }, [filteredData]);

    // Pagination Calculations
    const totalPages = pageSize > 0 ? Math.ceil(filteredData.length / pageSize) : 0;
    const pageStart = filteredData.length > 0 ? (currentPage - 1) * pageSize + 1 : 0;
    const pageEnd = Math.min(currentPage * pageSize, filteredData.length);
    const paginatedData = useMemo(() => {
        return filteredData.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    }, [filteredData, currentPage, pageSize]);

    const pageNumbers = useMemo(() => {
        return [...new Set([
            1,
            totalPages,
            currentPage - 2,
            currentPage - 1,
            currentPage,
            currentPage + 1,
            currentPage + 2,
        ])]
            .filter((page) => page >= 1 && page <= totalPages)
            .sort((a, b) => a - b);
    }, [currentPage, totalPages]);

    const renderReportRows = (items, indexOffset = 0) => (
        items.length > 0 ? (
            items.map((item, index) => {
                const outDay = formatReportDayAndDate(item, "AddedDate");
                const outTime = formatRealEthiopianTime(item, "AddedDate");
                const retDay = formatReportDayAndDate(item, "ReturnDate");
                const retTime = formatRealEthiopianTime(item, "ReturnDate");

                return (
                    <CTableRow key={item.CameraStoreId || index}>
                        <td className="fw-bold text-muted text-center">{indexOffset + index + 1}</td>
                        <td className="fw-bold text-dark">{item.CameramanName || "የለም"}</td>
                        <td>
                            {item.CameraBrand ? (
                                <span>{item.CameraBrand} <small className="text-muted">({item.CameraSerialNumber || "-"})</small></span>
                            ) : "-"}
                        </td>
                        <td className="text-center">{item.DMNGSerialNumber || "-"}</td>
                        <td className="text-nowrap">{item.Location || "-"}</td>
                        <td className="text-nowrap">
                            {outDay !== "-" ? (
                                <div>
                                    <div className="fw-bold text-dark">{outDay}</div>
                                    <div className="small fw-semibold text-primary">{outTime}</div>
                                </div>
                            ) : "-"}
                        </td>
                        <td className="text-nowrap">
                            {item.ReturnDate ? (
                                <div>
                                    <div className="fw-bold text-dark">{retDay}</div>
                                    <div className="small fw-semibold text-success">{retTime}</div>
                                </div>
                            ) : <span className="text-muted fw-bold">-</span>}
                        </td>
                        <td>{item.ScanBy ?? "-"}</td>
                    </CTableRow>
                );
            })
        ) : (
            <CTableRow>
                <td colSpan="8" className="text-center py-4 text-muted">ምንም መረጃ የለም</td>
            </CTableRow>
        )
    );

    const handleToday = () => {
        const today = toDateInputValue(new Date());
        setFromDate(today);
        setToDate(today);
        setDatePreset("today");
    };

    const handleClearDates = () => {
        setFromDate("");
        setToDate("");
        setDatePreset("all");
    };

    const handleDatePresetChange = (event) => {
        const val = event.target.value;
        switch (val) {
            case "today":
                handleToday();
                break;
            case "specific-day":
                setToDate(fromDate);
                setDatePreset("specific-day");
                break;
            case "custom-range":
                setDatePreset("custom-range");
                break;
            case "all":
            default:
                handleClearDates();
                break;
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const timeframeLabel = useMemo(() => {
        const fromLabel = fromDate
            ? formatDateDDMMYY(parseLocalDateBoundary(fromDate))
            : "መጀመሪያ";
        const toLabel = toDate
            ? formatDateDDMMYY(parseLocalDateBoundary(toDate))
            : "መጨረሻ";
        return {
            all: "ሁሉንም ጊዜ (All Time)",
            today: "የዛሬ ብቻ (Today Only)",
            "specific-day": `የተመረጠ ቀን: ${fromDate ? fromLabel : "አልተመረጠም"}`,
            "custom-range": `የቀን ክልል: ${fromLabel} እስከ ${toLabel}`,
        }[datePreset] || "ሁሉንም ጊዜ";
    }, [datePreset, fromDate, toDate]);

    const statusLabel = useMemo(() => {
        return {
            all: "ሁሉም ሁኔታዎች",
            "in-use": "በውጪ ያሉ (ያልተመለሱ)",
            available: "እስቶር ያሉ (የተመለሱ)",
        }[filterStatus];
    }, [filterStatus]);
    const reportGeneratedAt = new Date();

    // --- PDF Generator (ንፁህ ርዕስ እና ሰንጠረዥ ብቻ) ---
    const handleGeneratePDF = async () => {
        try {
            setIsGeneratingPdf(true);
            message.loading({ content: "PDF እየተዘጋጀ ነው...", key: "pdf_loader" });

            const opt = {
                margin: [8, 8, 10, 8],
                filename: `Camera_Store_Report_${new Date().toISOString().split("T")[0]}.pdf`,
                image: { type: "jpeg", quality: 0.98 },
                html2canvas: {
                    scale: 2,
                    useCORS: true,
                    logging: false,
                },
                jsPDF: { unit: "mm", format: "a4", orientation: "landscape" },
                pagebreak: { mode: ["css", "legacy"], avoid: ["tr"] },
            };

            const pdfContainer = document.createElement("div");
            pdfContainer.className = "camera-report-pdf-export";
            pdfContainer.style.cssText = `
                font-family: 'Segoe UI', Tahoma, Arial, sans-serif;
                color: #1a1a1a;
                padding: 12px;
                background: #ffffff;
                width: 100%;
            `;

            // 1. የሰነድ ራስጌ ብቻ (ያለ ካርዶች እና ያለ ግራጫ ቦክስ)
            const headerHTML = `
                <div style="display: flex; align-items: center; justify-content: center; border-bottom: 2px solid #204ecf; padding-bottom: 10px; margin-bottom: 14px;">
                    <img src="${REPORT_LOGO_LEFT}" style="height: 58px; width: 58px; margin-right: 14px; object-fit: contain;" onerror="this.style.display='none'" />
                    <div style="text-align: center;">
                        <h2 style="margin: 0; font-size: 19px; font-weight: 800; color: #1e293b;">የካሜራ እስቶር ሪፖርት</h2>
                        <p style="margin: 3px 0 0; font-size: 9.5px; color: #204ecf; font-weight: 600;">የሪፖርት ቀን: ${formatDateDDMMYY(new Date())} | ሰዓት: ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                </div>
            `;

            let rowsHTML = "";
            if (filteredData.length === 0) {
                rowsHTML = `<tr><td colspan="8" style="text-align: center; padding: 18px; color: #94a3b8;">ምንም መረጃ አልተገኘም</td></tr>`;
            } else {
                filteredData.forEach((item, index) => {
                    const outDay = formatReportDayAndDate(item, "AddedDate");
                    const outTime = formatRealEthiopianTime(item, "AddedDate");
                    const retDay = formatReportDayAndDate(item, "ReturnDate");
                    const retTime = formatRealEthiopianTime(item, "ReturnDate");

                    rowsHTML += `
                        <tr style="background-color: ${index % 2 === 0 ? "#ffffff" : "#fbfcfd"}; border-bottom: 1px solid #e2e8f0; font-size: 9.5px;">
                            <td style="padding: 7px 5px; text-align: center; font-weight: bold; color: #64748b; border: 1px solid #e2e8f0;">${index + 1}</td>
                            <td style="padding: 7px 8px; font-weight: 700; color: #0f172a; border: 1px solid #e2e8f0;">${item.CameramanName || "የለም"}</td>
                            <td style="padding: 7px 8px; border: 1px solid #e2e8f0;">${item.CameraBrand ? `${item.CameraBrand} <span style="color:#64748b;">(${item.CameraSerialNumber || "-"})</span>` : "-"}</td>
                            <td style="padding: 7px 8px; text-align: center; border: 1px solid #e2e8f0;">${item.DMNGSerialNumber || "-"}</td>
                            <td style="padding: 7px 8px; border: 1px solid #e2e8f0; white-space: nowrap;">${item.Location || "-"}</td>
                            <td style="padding: 7px 8px; border: 1px solid #e2e8f0; white-space: nowrap;">
                                ${outDay !== "-" ? `
                                    <div style="font-weight: 700; color: #1e293b;">${outDay}</div>
                                    <div style="font-size: 8.5px; color: #2563eb; font-weight: 600; margin-top: 1px;">${outTime}</div>
                                ` : "-"}
                            </td>
                            <td style="padding: 7px 8px; border: 1px solid #e2e8f0; white-space: nowrap;">
                                ${item.ReturnDate ? `
                                    <div style="font-weight: 700; color: #1e293b;">${retDay}</div>
                                    <div style="font-size: 8.5px; color: #16a34a; font-weight: 600; margin-top: 1px;">${retTime}</div>
                                ` : `<span style="font-weight: bold; color: #94a3b8;">-</span>`}
                            </td>
                            <td style="padding: 7px 8px; border: 1px solid #e2e8f0;">${item.ScanBy ?? "-"}</td>
                        </tr>
                    `;
                });
            }

            const tableHTML = `
                <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; border: 1px solid #cbd5e1;">
                    <thead>
                        <tr style="background-color: #f1f5f9; color: #334155; font-size: 10px; font-weight: bold; border-bottom: 2px solid #cbd5e1;">
                            <th style="padding: 8px 5px; width: 35px; text-align: center; border: 1px solid #cbd5e1;">ተ.ቁ</th>
                            <th style="padding: 8px 8px; text-align: left; border: 1px solid #cbd5e1;">ባለሙያ</th>
                            <th style="padding: 8px 8px; text-align: left; border: 1px solid #cbd5e1;">ካሜራ (ሞዴል/ሴሪያል)</th>
                            <th style="padding: 8px 8px; width: 110px; text-align: center; border: 1px solid #cbd5e1;">ዲኤምኤንጂ (DMNG)</th>
                            <th style="padding: 8px 8px; width: 100px; text-align: left; border: 1px solid #cbd5e1;">የስራ ቦታ</th>
                            <th style="padding: 8px 8px; width: 175px; text-align: left; border: 1px solid #cbd5e1;">የወጣበት ቀንና ሰዓት</th>
                            <th style="padding: 8px 8px; width: 175px; text-align: left; border: 1px solid #cbd5e1;">የተመለሰበት ቀንና ሰዓት</th>
                            <th style="padding: 8px 8px; width: 100px; text-align: left; border: 1px solid #cbd5e1;">Scan By</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rowsHTML}
                    </tbody>
                </table>
            `;

            pdfContainer.innerHTML = headerHTML + tableHTML;

            const worker = html2pdf().set(opt).from(pdfContainer).toPdf();
            await worker.save();
            message.success({ content: "PDF ፋይል በተሳካ ሁኔታ ወርዷል", key: "pdf_loader" });
        } catch (error) {
            console.error("PDF Export Error:", error);
            message.error({ content: "PDF ማመንጨት አልተሳካም", key: "pdf_loader" });
        } finally {
            setIsGeneratingPdf(false);
        }
    };

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ height: "80vh" }}>
                <CSpinner color="primary" variant="grow" />
                <span className="ms-3 fw-bold">ሪፖርቱ እየተዘጋጀ ነው...</span>
            </div>
        );
    }

    return (
        <div className="premium-container management-modern camera-store-report-page p-4">
            {/* Action Bar */}
            <div className="report-action-bar d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4 p-3 no-print">
                <div className="d-flex flex-wrap align-items-end gap-3 bg-light p-3 rounded-4 border">
                    <div>
                        <CFormLabel className="small fw-bold mb-1">የጊዜ ማጣሪያ (Timeframe)</CFormLabel>
                        <CFormSelect
                            size="sm"
                            value={datePreset}
                            onChange={handleDatePresetChange}
                            className="rounded-3"
                            aria-label="Timeframe Selection"
                        >
                            <option value="all">📅 ሁሉንም ጊዜ (Show All)</option>
                            <option value="today">📅 የዛሬ ብቻ (Today Only)</option>
                            <option value="specific-day">📅 1 የተመረጠ ቀን ብቻ</option>
                            <option value="custom-range">📅 የቀን ክልል (Custom Range)</option>
                        </CFormSelect>
                    </div>

                    {datePreset === "specific-day" && (
                        <div>
                            <CFormLabel className="small fw-bold mb-1">ቀን ይምረጡ</CFormLabel>
                            <DatePicker
                                format="DD/MM/YY"
                                size="small"
                                value={fromDate ? dayjs(fromDate) : null}
                                onChange={(date) => {
                                    const value = date ? date.format("YYYY-MM-DD") : "";
                                    setFromDate(value);
                                    setToDate(value);
                                }}
                                className="rounded-3"
                                placeholder="DD/MM/YY"
                                style={{ width: "185px" }}
                                aria-label="ቀን ይምረጡ"
                            />
                        </div>
                    )}

                    {datePreset === "custom-range" && (
                        <>
                            <div>
                                <CFormLabel className="small fw-bold mb-1">ከ (From)</CFormLabel>
                                <DatePicker
                                    format="DD/MM/YY"
                                    size="small"
                                    value={fromDate ? dayjs(fromDate) : null}
                                    onChange={(date) => setFromDate(date ? date.format("YYYY-MM-DD") : "")}
                                    className="rounded-3"
                                    placeholder="DD/MM/YY"
                                    style={{ width: "185px" }}
                                    aria-label="የመነሻ ቀን"
                                />
                            </div>
                            <div>
                                <CFormLabel className="small fw-bold mb-1">እስከ (To)</CFormLabel>
                                <DatePicker
                                    format="DD/MM/YY"
                                    size="small"
                                    value={toDate ? dayjs(toDate) : null}
                                    onChange={(date) => setToDate(date ? date.format("YYYY-MM-DD") : "")}
                                    className="rounded-3"
                                    placeholder="DD/MM/YY"
                                    style={{ width: "185px" }}
                                    aria-label="የማብቂያ ቀን"
                                />
                            </div>
                        </>
                    )}
                </div>

                <div className="d-flex flex-wrap gap-2">
                    <CButton
                        color="success"
                        className="shadow-sm d-flex align-items-center gap-2 text-white"
                        onClick={handleGeneratePDF}
                        disabled={isGeneratingPdf}
                    >
                        {isGeneratingPdf ? <CSpinner size="sm" /> : <CIcon icon={cilCloudDownload} />}
                        <span>PDF አውርድ</span>
                    </CButton>
                    <CButton
                        color="primary"
                        className="shadow-sm d-flex align-items-center gap-2"
                        onClick={handlePrint}
                    >
                        <CIcon icon={cilPrint} />
                        <span>አትም (Print)</span>
                    </CButton>
                </div>
            </div>

            {/* ሁኔታ ማጣሪያ እና ፍለጋ */}
            <div className="camera-store-report-filters no-print mb-4">
                <div className="camera-store-report-status-tabs" role="group" aria-label="በሁኔታ ማጣሪያ">
                    <button
                        type="button"
                        className={`camera-store-report-status-btn ${filterStatus === "all" ? "active" : ""}`}
                        onClick={() => setFilterStatus("all")}
                    >
                        ሁሉንም አሳይ
                    </button>
                    <button
                        type="button"
                        className={`camera-store-report-status-btn in-use ${filterStatus === "in-use" ? "active" : ""}`}
                        onClick={() => setFilterStatus("in-use")}
                    >
                        ያልተመለሱ (በውጪ)
                    </button>
                    <button
                        type="button"
                        className={`camera-store-report-status-btn available ${filterStatus === "available" ? "active" : ""}`}
                        onClick={() => setFilterStatus("available")}
                    >
                        የተመለሱ (እስቶር ያሉ)
                    </button>
                </div>
                <label className="camera-store-report-search">
                    <CIcon icon={cilSearch} />
                    <input
                        type="search"
                        placeholder="ባለሙያ፣ ቦታ ወይም DMNG ሴሪያል ይፈልጉ..."
                        value={searchText}
                        onChange={(event) => setSearchText(event.target.value)}
                        aria-label="ባለሙያ፣ ቦታ ወይም DMNG ሴሪያል ይፈልጉ"
                    />
                </label>
            </div>

            {/* ማጠቃለያ ካርዶች (በስክሪኑ ዳሽቦርድ ላይ ብቻ የሚታዩ) */}
            <div className="management-summary camera-store-report-summary no-print mb-4">
                <div className="management-summary-card primary">
                    <span className="summary-icon"><CIcon icon={cilStorage} /></span>
                    <span><strong>{stats.total}</strong><small>ጠቅላላ መዝገቦች</small></span>
                </div>
                <div className="management-summary-card warning">
                    <span className="summary-icon"><CIcon icon={cilXCircle} /></span>
                    <span><strong>{stats.inUse}</strong><small>አሁን በውጪ ያሉ</small></span>
                </div>
                <div className="management-summary-card success">
                    <span className="summary-icon"><CIcon icon={cilCheckCircle} /></span>
                    <span><strong>{stats.available}</strong><small>እስቶር ውስጥ ያሉ</small></span>
                </div>
            </div>

            {/* ሪፖርት ማሳያ ሰነድ */}
            <div
                id="camera-store-report-printable"
                className="printable-report bg-white p-4 p-md-5 rounded-4 shadow-sm"
                ref={reportRef}
            >
                <header className="camera-store-report-print-heading">
                    <div className="camera-store-report-print-brand">
                        <img src={REPORT_LOGO_LEFT} alt="" />
                        <div>
                            <span className="camera-store-report-print-brand-name">EBC - CameraStores</span>
                            <h1>የካሜራ ስቶር ሪፖርት</h1>
                            <span className="camera-store-report-print-subtitle">Camera Store Inventory &amp; Activity</span>
                        </div>
                        <div className="camera-store-report-print-generated">
                            <strong>የሪፖርት ቀን</strong>
                            <span>{formatDateDDMMYY(reportGeneratedAt)}</span>
                            <span>{reportGeneratedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                        </div>
                    </div>
                    <div className="camera-store-report-print-filters">
                        <span><strong>ጊዜ:</strong> {timeframeLabel}</span>
                        <span><strong>ሁኔታ:</strong> {statusLabel}</span>
                        {searchText.trim() && <span><strong>ፍለጋ:</strong> {searchText.trim()}</span>}
                    </div>
                </header>

                {/* የዳታ ሰንጠረዥ */}
                <div className="table-responsive camera-store-report-screen-table no-print" tabIndex={0} aria-label="Camera store report table">
                    <CTable align="middle" className="report-table" bordered hover>
                        <CTableHead className="bg-light">
                            <CTableRow>
                                <CTableHeaderCell className="py-2 text-center" style={{ width: "50px" }}>ተ.ቁ</CTableHeaderCell>
                                <CTableHeaderCell className="py-2">ባለሙያ</CTableHeaderCell>
                                <CTableHeaderCell className="py-2">ካሜራ (ሞዴል/ሴሪያል)</CTableHeaderCell>
                                <CTableHeaderCell className="py-2 text-center" style={{ width: "110px" }}>ዲኤምኤንጂ (DMNG)</CTableHeaderCell>
                                <CTableHeaderCell className="py-2 text-nowrap" style={{ minWidth: "100px" }}>የስራ ቦታ</CTableHeaderCell>
                                <CTableHeaderCell className="py-2 text-nowrap" style={{ minWidth: "185px" }}>የወጣበት ቀንና ሰዓት</CTableHeaderCell>
                                <CTableHeaderCell className="py-2 text-nowrap" style={{ minWidth: "185px" }}>የተመለሰበት ቀንና ሰዓት</CTableHeaderCell>
                                <CTableHeaderCell className="py-2 text-nowrap">Scan By</CTableHeaderCell>
                            </CTableRow>
                        </CTableHead>
                        <CTableBody>
                            {renderReportRows(paginatedData, (currentPage - 1) * pageSize)}
                        </CTableBody>
                    </CTable>
                </div>
                <div className="table-responsive camera-store-report-print-table-wrapper">
                    <CTable align="middle" className="report-table camera-store-report-print-table" bordered>
                        <CTableHead className="bg-light">
                            <CTableRow>
                                <CTableHeaderCell className="py-2 text-center" style={{ width: "50px" }}>ተ.ቁ</CTableHeaderCell>
                                <CTableHeaderCell className="py-2">ባለሙያ</CTableHeaderCell>
                                <CTableHeaderCell className="py-2">ካሜራ (ሞዴል/ሴሪያል)</CTableHeaderCell>
                                <CTableHeaderCell className="py-2 text-center" style={{ width: "110px" }}>ዲኤምኤንጂ (DMNG)</CTableHeaderCell>
                                <CTableHeaderCell className="py-2 text-nowrap" style={{ minWidth: "100px" }}>የስራ ቦታ</CTableHeaderCell>
                                <CTableHeaderCell className="py-2 text-nowrap" style={{ minWidth: "185px" }}>የወጣበት ቀንና ሰዓት</CTableHeaderCell>
                                <CTableHeaderCell className="py-2 text-nowrap" style={{ minWidth: "185px" }}>የተመለሰበት ቀንና ሰዓት</CTableHeaderCell>
                                <CTableHeaderCell className="py-2 text-nowrap">Scan By</CTableHeaderCell>
                            </CTableRow>
                        </CTableHead>
                        <CTableBody>{renderReportRows(filteredData)}</CTableBody>
                    </CTable>
                </div>

                <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mt-4 no-print">
                    <div className="text-muted small fw-bold">
                        ከ <span className="text-dark">{filteredData.length}</span> መዝገቦች ውስጥ <span className="text-dark">{pageStart}</span> -{" "}
                        <span className="text-dark">{pageEnd}</span> በማሳየት ላይ
                    </div>

                    <label className="d-flex align-items-center gap-2 text-muted small fw-bold">
                        በአንድ ገጽ
                        <CFormSelect
                            size="sm"
                            aria-label="የገጽ መዝገብ ብዛት"
                            value={pageSize}
                            onChange={(event) => {
                                setPageSize(Number(event.target.value));
                                setCurrentPage(1);
                            }}
                            style={{ width: "auto" }}
                        >
                            {[10, 25, 50, 100].map((size) => (
                                <option key={size} value={size}>{size}</option>
                            ))}
                        </CFormSelect>
                    </label>

                    <CPagination className="mb-0 flex-wrap" aria-label="የሪፖርት ገጾች">
                        <CPaginationItem
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage(currentPage - 1)}
                            style={{ cursor: "pointer" }}
                        >
                            ቀዳሚ
                        </CPaginationItem>
                        {pageNumbers.map((page, index) => (
                            <React.Fragment key={page}>
                                {index > 0 && page - pageNumbers[index - 1] > 1 && (
                                    <CPaginationItem disabled aria-hidden="true">
                                        …
                                    </CPaginationItem>
                                )}
                                <CPaginationItem
                                    active={currentPage === page}
                                    onClick={() => setCurrentPage(page)}
                                    style={{ cursor: "pointer" }}
                                >
                                    {page}
                                </CPaginationItem>
                            </React.Fragment>
                        ))}
                        <CPaginationItem
                            disabled={currentPage * pageSize >= filteredData.length}
                            onClick={() => setCurrentPage(currentPage + 1)}
                            style={{ cursor: "pointer" }}
                        >
                            ቀጣይ
                        </CPaginationItem>
                    </CPagination>
                </div>
            </div>

            {/* Print Styling */}
            <style dangerouslySetInnerHTML={{
                __html: `
                @media print {
                    .no-print, .sidebar, .header, .footer {
                        display: none !important;
                    }
                    body {
                        background-color: white !important;
                        margin: 0;
                        padding: 0;
                    }
                    .premium-container {
                        padding: 8mm !important;
                        margin: 0 !important;
                    }
                    .printable-report {
                        box-shadow: none !important;
                        padding: 0 !important;
                        border: none !important;
                    }
                    .report-table thead th {
                        background-color: #f1f3f5 !important;
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                    }
                    tr {
                        page-break-inside: avoid;
                    }
                }
                .report-table th {
                    font-size: 0.85rem;
                    letter-spacing: 0.5px;
                }
                .report-table td {
                    font-size: 0.88rem;
                    padding: 0.65rem 0.75rem !important;
                    vertical-align: middle;
                }
            ` }} />
        </div>
    );
};

export default CameraStoreReport;