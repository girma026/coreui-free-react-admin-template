import React, { useState, useEffect, useRef } from "react";
import {
    CCard,
    CCardBody,
    CCardHeader,
    CCol,
    CRow,
    CTable,
    CTableBody,
    CTableHead,
    CTableHeaderCell,
    CTableRow,
    CButton,
    CBadge,
    CSpinner,
    CModal,
    CModalHeader,
    CModalTitle,
    CModalBody,
    CForm,
    CFormSelect,
    CFormSwitch,
    CPagination,
    CPaginationItem,
    CTooltip,
    CProgress,
    CProgressBar,
    CFormText,
    CFormTextarea,
    CAlert,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import {
    cilPencil,
    cilTrash,
    cilPlus,
    cilSave,
    cilSearch,
    cilStorage,
    cilLocationPin,
    cilCalendar,
    cilCamera,
    cilDevices,
    cilUser,
    cilCheckCircle,
    cilClock,
    cilVideo,
    cilBan,
    cilSettings,
    cilDescription,
    cilXCircle,
    cilWarning,
} from "@coreui/icons";
import { useNavigate } from "react-router-dom";
import cameraStoreService from "../../services/cameraStoreService";
import cameramanService from "../../services/cameramanService";
import cameraService from "../../services/cameraService";
import dmngService from "../../services/dmngService";
import permissionService from "../../services/permissionService";
import userService from "../../services/userService";
import "./CameraStoreList.css";

const amharicNameCollator = new Intl.Collator("am", {
    sensitivity: "base",
    numeric: true,
});

const serialNumberCollator = new Intl.Collator(undefined, {
    sensitivity: "base",
    numeric: true,
});

const getLocalRecordDay = (value) => {
    if (!value) return "";
    const raw = String(value);
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;

    const date = new Date(raw);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Africa/Addis_Ababa",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(date);
};

const CameraStoreList = () => {
    const navigate = useNavigate();
    // --- List & UI States ---
    const [cameraStores, setCameraStores] = useState([]);
    const [allCameraStores, setAllCameraStores] = useState([]);
    const [cameramen, setCameramen] = useState([]);
    const [cameras, setCameras] = useState([]);
    const [dmngs, setDmngs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [summaryStats, setSummaryStats] = useState({
        total: 0,
        inUse: 0,
        returned: 0,
    });
    const [searchText, setSearchText] = useState("");
    const [filterStatus, setFilterStatus] = useState("all"); // all, in-use, available
    const [timeframe, setTimeframe] = useState("today");
    const [specificDate, setSpecificDate] = useState("");
    const [dateRangeStart, setDateRangeStart] = useState("");
    const [dateRangeEnd, setDateRangeEnd] = useState("");

    // --- Pagination States ---
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalItems, setTotalItems] = useState(0);

    // --- Sorting States ---
    const [sortField, setSortField] = useState("CameraStoreId");
    const [sortOrder, setSortOrder] = useState("desc");

    // --- Form & Drawer States ---
    const [visible, setVisible] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [editId, setEditId] = useState(null);
    const [selectedCameramanIds, setSelectedCameramanIds] = useState([]);
    const [cameramanSearch, setCameramanSearch] = useState("");
    const [cameramanDropdownOpen, setCameramanDropdownOpen] = useState(false);
    const cameramanSelectionRef = useRef(null);
    const cameramanOptionsRef = useRef(null);
    const [formData, setFormData] = useState({
        CameramanId: "",
        CameraId: "",
        DMNGId: "",
        Location: "",
        AddedDate: "",
        ReturnDate: "",
        IsAvailable: false,
        Switch: "",
    });

    const [statusMessage, setStatusMessage] = useState("");
    const [isError, setIsError] = useState(false);

    useEffect(() => {
        const closeCameramanDropdown = (event) => {
            if (!cameramanSelectionRef.current?.contains(event.target)) {
                setCameramanDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", closeCameramanDropdown);
        return () =>
            document.removeEventListener("mousedown", closeCameramanDropdown);
    }, []);

    useEffect(() => {
        if (cameramanDropdownOpen) {
            requestAnimationFrame(() => {
                if (cameramanOptionsRef.current) {
                    cameramanOptionsRef.current.scrollTop = 0;
                }
            });
        }
    }, [cameramanDropdownOpen, cameramanSearch, cameramen.length]);

    const openCameramanDropdown = () => {
        setCameramanDropdownOpen(true);
        requestAnimationFrame(() => {
            if (cameramanOptionsRef.current) {
                cameramanOptionsRef.current.scrollTop = 0;
            }
        });
    };

    // --- Permission State ---
    const [permissions, setPermissions] = useState({
        can_create: false,
        can_view: true,
        can_edit: false,
        can_delete: false,
    });
    const NAV_MENU_ID = 5; // Camera Store

    // Fetch permissions once
    useEffect(() => {
        fetchPermissions();
    }, []);

    // Debounced fetch effect
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchCameraStores();
        }, 500);
        return () => clearTimeout(timer);
    }, [searchText, sortField, sortOrder, currentPage, pageSize, filterStatus, timeframe, specificDate, dateRangeStart, dateRangeEnd]);

    // Handle search/sort/pageSize/filterStatus changes to reset page to 1
    useEffect(() => {
        setCurrentPage(1);
    }, [searchText, sortField, sortOrder, pageSize, filterStatus, timeframe, specificDate, dateRangeStart, dateRangeEnd]);

    const fetchPermissions = async () => {
        try {
            const currentUser = userService.getCurrentUser();
            const isSuperAdmin =
                String(currentUser?.email || "").trim().toLowerCase() === "superadmin@ebc.et";

            if (isSuperAdmin) {
                setPermissions({
                    can_create: true,
                    can_view: true,
                    can_edit: true,
                    can_delete: true,
                });
                return;
            }

            if (currentUser && currentUser.id) {
                const userPerms = await permissionService.getPermissionsByUserId(currentUser.id);
                const modulePerm = userPerms.find(
                    (p) => String(p.nav_menuId) === String(NAV_MENU_ID),
                );

                if (modulePerm) {
                    const permissionFlag = (value) =>
                        value === true || value === 1 || value === "1";
                    setPermissions({
                        can_create: permissionFlag(modulePerm.can_create),
                        can_view: permissionFlag(modulePerm.can_view),
                        can_edit: permissionFlag(modulePerm.can_edit),
                        can_delete: permissionFlag(modulePerm.can_delete),
                    });
                }
            }
        } catch (error) {
            console.error("Error fetching permissions:", error);
        }
    };

    useEffect(() => {
        fetchDependencies();
    }, []);

    const fetchDependencies = async () => {
        try {
            const [cameramenRes, camerasRes, dmngsRes] = await Promise.all([
                cameramanService.getAllCameramen(),
                cameraService.getAllCameras(),
                dmngService.getAllDMNGs(),
            ]);
            setCameramen(cameramenRes.data.cameramen || []);
            setCameras(camerasRes.data.cameras || []);
            setDmngs(dmngsRes.data.dmngs || []);
        } catch (error) {
            console.error("Error fetching dependencies:", error);
        }
    };

    const fetchCameraStores = async () => {
        try {
            setLoading(true);
            const response = await cameraStoreService.getAllCameraStores();
            const allData = response.data.cameraStores || response.data || [];
            setAllCameraStores(allData);
            setSummaryStats({
                total: allData.length,
                inUse: allData.filter((item) => !item.IsAvailable).length,
                returned: allData.filter((item) => item.IsAvailable).length,
            });
            let data = [...allData];

            if (filterStatus === "in-use") {
                data = data.filter(item => !item.IsAvailable);
            } else if (filterStatus === "available") {
                data = data.filter(item => item.IsAvailable);
            }

            if (timeframe !== "all") {
                data = data.filter((item) => {
                    const rawDate = timeframe === "today"
                        ? (item.CreatedAt || item.AddedDate)
                        : (item.AddedDate || item.CreatedAt);
                    const recordDay = getLocalRecordDay(rawDate);
                    if (!recordDay) return false;
                    if (timeframe === "today") {
                        const localToday = getLocalRecordDay(new Date());
                        return recordDay === localToday;
                    }
                    if (timeframe === "specific" && specificDate) {
                        return recordDay === specificDate;
                    }
                    if (timeframe === "range" && dateRangeStart && dateRangeEnd) {
                        return recordDay >= dateRangeStart && recordDay <= dateRangeEnd;
                    }
                    return timeframe === "specific" || timeframe === "range"
                        ? !specificDate && !dateRangeStart && !dateRangeEnd
                        : true;
                });
            }

            if (searchText) {
                data = data.filter((item) => {
                    const search = String(searchText).trim().toLowerCase();
                    const searchableValues = [
                        item.CameramanName,
                        item.Location,
                        item.DMNGSerialNumber,
                        item.CameraBrand,
                        item.CameraSerialNumber,
                        item.Switch,
                    ];
                    return (
                        search &&
                        searchableValues.some((value) =>
                            String(value ?? "").toLowerCase().includes(search)
                        )
                    );
                });
            }

            data.sort((a, b) => {
                const aVal = a[sortField] || "";
                const bVal = b[sortField] || "";
                if (sortOrder === "asc") return aVal > bVal ? 1 : -1;
                return aVal < bVal ? 1 : -1;
            });

            setTotalItems(data.length);
            const startIndex = (currentPage - 1) * pageSize;
            setCameraStores(data.slice(startIndex, startIndex + pageSize));
        } catch (error) {
            console.error("Error fetching camera stores:", error);
            setCameraStores([]);
            setAllCameraStores([]);
            setSummaryStats({ total: 0, inUse: 0, returned: 0 });
        } finally {
            setLoading(false);
        }
    };

    const handleSort = (field) => {
        if (sortField === field) {
            setSortOrder(sortOrder === "asc" ? "desc" : "asc");
        } else {
            setSortField(field);
            setSortOrder("asc");
        }
    };

    const [cameraToggle, setCameraToggle] = useState(false);
    const [selectedCameraIds, setSelectedCameraIds] = useState([]);
    const [cameraDropdownOpen, setCameraDropdownOpen] = useState(false);
    const [cameraSearch, setCameraSearch] = useState("");
    const [dmngChoice, setDmngChoice] = useState("No");
    const [selectedAccessoryIds, setSelectedAccessoryIds] = useState([]);
    const [dmngAccessories, setDmngAccessories] = useState([]);

    useEffect(() => {
        fetchAccessories();
    }, []);

    const fetchAccessories = async () => {
        try {
            // Assuming an endpoint exists or handle as needed
            // const response = await api.get("/dmng-accessories");
            // setDmngAccessories(response.data.dmngAccessories || []);
        } catch (error) {
            console.error("Error fetching accessories:", error);
        }
    };

    const handleAddClick = () => {
        setEditId(null);
        const today = new Date().toISOString().split("T")[0];
        setFormData({
            CameramanId: "",
            CameraId: "",
            DMNGId: "",
            Location: "",
            AddedDate: today,
            ReturnDate: "",
            IsAvailable: false,
            Switch: false,
        });
        setSelectedCameramanIds([]);
        setCameramanSearch("");
        setCameramanDropdownOpen(false);
        setCameraToggle(false);
        setSelectedCameraIds([]);
        setCameraDropdownOpen(false);
        setCameraSearch("");
        setDmngChoice("No");
        setSelectedAccessoryIds([]);
        setStatusMessage("");
        setIsError(false);
        setVisible(true);
    };

    const handleEditClick = (item) => {
        setEditId(item.CameraStoreId);
        const addedDate = item.AddedDate ? item.AddedDate.split("T")[0] : "";
        setFormData({
            CameramanId: item.CameramanId || "",
            CameraId: item.CameraId || "",
            DMNGId: item.DMNGId || "",
            Location: item.Location || "",
            AddedDate: addedDate,
            ReturnDate: item.ReturnDate ? item.ReturnDate.split("T")[0] : "",
            IsAvailable: item.IsAvailable,
            Switch: item.Switch,
        });
        setSelectedCameramanIds(item.CameramanId ? [String(item.CameramanId)] : []);
        setCameramanSearch("");
        setCameramanDropdownOpen(false);
        setSelectedCameraIds(item.CameraId ? [String(item.CameraId)] : []);
        setCameraDropdownOpen(false);
        setCameraSearch("");
        setDmngChoice(item.Switch ? "Yes" : "No");

        const selectedCameraman = cameramen.find(
            (cm) => String(cm.CameramanId) === String(item.CameramanId),
        );
        if (selectedCameraman && item.CameraId && item.CameraId !== selectedCameraman.CameraId) {
            setCameraToggle(true);
        } else {
            setCameraToggle(false);
        }

        setStatusMessage("");
        setIsError(false);
        setVisible(true);
    };

    const handleCameramanSelectionChange = (cameramanId, checked) => {
        const id = String(cameramanId);
        const nextIds = editId
            ? checked
                ? [id]
                : []
            : checked
              ? [...new Set([...selectedCameramanIds, id])]
              : selectedCameramanIds.filter((selectedId) => selectedId !== id);
        const isBulkSelection = nextIds.length > 1;
        const changedEditedCameraman = editId && nextIds[0] !== selectedCameramanIds[0];

        setSelectedCameramanIds(nextIds);
        setSelectedCameraIds([]);
        setFormData((previous) => ({
            ...previous,
            CameramanId: nextIds[0] || "",
              CameraId: nextIds.length === 0 || changedEditedCameraman
                ? ""
                : previous.CameraId,
            DMNGId: isBulkSelection ? "" : previous.DMNGId,
            Switch: isBulkSelection ? false : previous.Switch,
        }));

        if (isBulkSelection || nextIds.length === 0 || changedEditedCameraman) {
            setCameraToggle(false);
        }
        if (isBulkSelection) {
            setDmngChoice("No");
            setSelectedAccessoryIds([]);
        }
    };

    const handleDeleteClick = async (id) => {
        if (window.confirm("እርግጠኛ ነዎት ይህንን መረጃ መሰረዝ ይፈልጋሉ?")) {
            try {
                await cameraStoreService.deleteCameraStore(id);
                fetchCameraStores();
            } catch (error) {
                console.error("Error deleting entry:", error);
                alert("መረጃውን መሰረዝ አልተቻለም።");
            }
        }
    };

    const handleDmngChoiceChange = (choice) => {
        if (choice === "Yes" && selectedCameramanIds.length > 1) {
            setStatusMessage("ብዙ ባለሙያዎች ሲመረጡ DMNG በአንድ ጊዜ ማያያዝ አይቻልም።");
            setIsError(true);
            return;
        }
        setDmngChoice(choice);
        setStatusMessage("");
        setIsError(false);
        if (choice === "Yes") {
            // Don't clear CameraId or toggle when selecting DMNG
            // setFormData(prev => ({ ...prev, CameraId: "" }));
            // setCameraToggle(false);
        } else {
            setFormData(prev => ({ ...prev, DMNGId: "" }));
            setSelectedAccessoryIds([]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setStatusMessage("");
        setIsError(false);

        try {
            const selectedCameramen = selectedCameramanIds.map((id) =>
                cameramen.find((cameraman) => String(cameraman.CameramanId) === id),
            );
            if (selectedCameramen.length === 0) {
                throw new Error("እባክዎን ባለሙያ ይምረጡ።");
            }
            if (selectedCameramen.some((cameraman) => !cameraman)) {
                throw new Error("ከተመረጡት ባለሙያዎች አንዱ አልተገኘም። ዝርዝሩን ያድሱ።");
            }
            if (editId && selectedCameramen.length !== 1) {
                throw new Error("አንድ መዝገብ ለማሻሻል አንድ ባለሙያ ብቻ ይምረጡ።");
            }

            if (!formData.Location || formData.Location.trim() === "") {
                throw new Error("እባክዎን ቦታ ያስገቡ።");
            }

            if (selectedCameramen.length > 1 && cameraToggle) {
                if (selectedCameraIds.length === 0) {
                    throw new Error("እባክዎን ከካሜራ ዝርዝሩ ቢያንስ አንዱን ይምረጡ።");
                }
            }
            if (selectedCameramen.length > 1 && dmngChoice === "Yes") {
                throw new Error("ብዙ ባለሙያዎች ሲመረጡ DMNG በአንድ ጊዜ ማያያዝ አይቻልም።");
            }
            if (dmngChoice === "Yes" && !formData.DMNGId) {
                throw new Error("እባክዎን ዲኤምኤንጂ (DMNG) ይምረጡ።");
            }

            const addedDate = formData.AddedDate || new Date().toISOString().split("T")[0];
            const submissionData = [];
            for (const cameraman of selectedCameramen) {
                const cameraIds = cameraToggle
                    ? (selectedCameraIds.length > 0
                        ? selectedCameraIds
                        : (formData.CameraId ? [formData.CameraId] : []))
                    : (cameraman.CameraId ? [String(cameraman.CameraId)] : []);

                if (cameraIds.length === 0) {
                    throw new Error(
                        `ለ${cameraman.FullName} የተመደበ ካሜራ የለም።`,
                    );
                }

                for (const cameraId of cameraIds) {
                    const isAvailable = formData.IsAvailable === true
                        || formData.IsAvailable === 1
                        || formData.IsAvailable === "1";
                    submissionData.push({
                        ...formData,
                        CameramanId: cameraman.CameramanId,
                        CameraId: cameraId,
                        DMNGId: dmngChoice === "Yes" ? formData.DMNGId : null,
                        Switch: dmngChoice === "Yes",
                        AddedDate: addedDate,
                        ReturnDate: isAvailable ? formData.ReturnDate || null : null,
                    });
                }
            }

            if (new Set(submissionData.map((item) => String(item.CameraId))).size !== submissionData.length) {
                throw new Error("ተመሳሳይ ካሜራ ለብዙ ባለሙያዎች ተመድቧል። ካሜራዎቹን ያረጋግጡ።");
            }

            for (const item of submissionData) {
                const isOut =
                    item.IsAvailable === false ||
                    item.IsAvailable === 0 ||
                    item.IsAvailable === "0";
                if (isOut) {
                    const cameraInUse = allCameraStores.find(
                        (store) =>
                            String(store.CameraId) === String(item.CameraId) &&
                            !store.IsAvailable &&
                            String(store.CameraStoreId) !== String(editId),
                    );
                    if (cameraInUse) {
                        throw new Error(
                            `ይህ ካሜራ በአሁኑ ጊዜ ተወስዷል። ካሜራውን መጀመሪያ ይመልሱ።`,
                        );
                    }

                    if (item.Switch && item.DMNGId) {
                        const dmngInUse = allCameraStores.find(
                            (store) =>
                                String(store.DMNGId) === String(item.DMNGId) &&
                                !store.IsAvailable &&
                                String(store.CameraStoreId) !== String(editId),
                        );
                        if (dmngInUse) {
                            throw new Error(
                                "ይህ ዲኤምኤንጂ በአሁኑ ጊዜ ተወስዷል። መጀመሪያ ይመልሱት።",
                            );
                        }
                    }
                }
            }

            if (editId) {
                await cameraStoreService.updateCameraStore(editId, submissionData[0]);
            } else if (submissionData.length > 1) {
                await cameraStoreService.createCameraStores(submissionData);
            } else {
                await cameraStoreService.createCameraStore(submissionData[0]);
            }

            setVisible(false);
            fetchCameraStores();

        } catch (error) {
            setIsError(true);
            setStatusMessage(
                error.response?.data?.message ||
                    error.message ||
                    "መረጃውን በመቆጠብ ላይ ስህተት ተፈጥሯል።",
            );
        } finally {
            setSubmitting(false);
        }
    };

    const filteredCameramen = cameramen
        .filter((cameraman) => {
            const search = cameramanSearch.trim().toLowerCase();
            const assignedCamera = cameras.find(
                (camera) => String(camera.Id) === String(cameraman.CameraId),
            );
            const searchableText = [
                cameraman.FullName,
                assignedCamera?.SerialNumber || cameraman.CameraSerialNumber,
                assignedCamera?.Brand || cameraman.CameraBrand,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();
            return searchableText.includes(search);
        })
        .sort(
            (a, b) =>
                amharicNameCollator.compare(a.FullName || "", b.FullName || "") ||
                Number(a.CameramanId) - Number(b.CameramanId),
        );

    const sortedCameras = [...cameras].sort((a, b) => {
        const aSerial = String(a.SerialNumber || "").trim();
        const bSerial = String(b.SerialNumber || "").trim();

        if (!aSerial) return bSerial ? -1 : 0;
        if (!bSerial) return 1;
        return serialNumberCollator.compare(aSerial, bSerial);
    });
    const filteredCameras = sortedCameras.filter((camera) => {
        const search = cameraSearch.trim().toLowerCase();
        return `${camera.Brand || ""} ${camera.SerialNumber || ""}`
            .toLowerCase()
            .includes(search);
    });

    if (loading) return <CSpinner color="primary" />;

    return (
        <div className="premium-container camera-store-page p-4">
            <div className="camera-store-page-heading">
                <div className="camera-store-page-copy">
                    <span className="camera-store-page-eyebrow">
                        <span className="camera-store-live-dot"></span>
                        የእስቶር መረጃ፡ {summaryStats.total.toLocaleString()}
                    </span>
                    <h1>የእስቶር መረጃ ዝርዝር</h1>
                    <p>የእቃ እንቅስቃሴን፣ የተመለሱ እና ወጪ ያሉ መሳሪያዎችን ይከታተሉ።</p>
                </div>
                <button className="refined-add-btn camera-store-page-add" onClick={handleAddClick}>
                    <CIcon icon={cilPlus} />
                    <span>አዲስ መዝግብ</span>
                </button>
            </div>
            <CRow>
                <CCol xs={12}>
                    <CCard className="premium-card border-0">
                        <CCardHeader className="camera-store-list-header">
                            <div className="camera-store-toolbar">
                                <div className="camera-store-status-tabs" role="group" aria-label="በሁኔታ ማጣሪያ">
                                    <button
                                        className={`status-pill-btn ${filterStatus === 'all' ? 'active' : ''}`}
                                        onClick={() => setFilterStatus('all')}
                                    >
                                        ሁሉንም አሳይ
                                    </button>
                                    <button
                                        className={`status-pill-btn in-use ${filterStatus === 'in-use' ? 'active' : ''}`}
                                        onClick={() => setFilterStatus('in-use')}
                                    >
                                        ያልተመለሱ
                                    </button>
                                    <button
                                        className={`status-pill-btn available ${filterStatus === 'available' ? 'active' : ''}`}
                                        onClick={() => setFilterStatus('available')}
                                    >
                                        የተመለሱ
                                    </button>
                                </div>
                                <div className="camera-store-timeframe">
                                    <select
                                        id="cameraStoreTimeframe"
                                        value={timeframe}
                                        onChange={(event) => setTimeframe(event.target.value)}
                                    >
                                        <option value="all">ሁሉንም ጊዜ (ሁሉንም አሳይ)</option>
                                        <option value="today">ዛሬ ብቻ (1 ቀን)</option>
                                        <option value="specific">አንድ ተወስኖ ቀን ይምረጡ</option>
                                        <option value="range">የቀን ክልል ይምረጡ</option>
                                    </select>
                                    {timeframe === "specific" && (
                                        <input
                                            type="date"
                                            aria-label="የተወሰነ ቀን"
                                            value={specificDate}
                                            onChange={(event) => setSpecificDate(event.target.value)}
                                        />
                                    )}
                                    {timeframe === "range" && (
                                        <div className="camera-store-date-range">
                                            <input
                                                type="date"
                                                aria-label="የመጀመሪያ ቀን"
                                                value={dateRangeStart}
                                                onChange={(event) => setDateRangeStart(event.target.value)}
                                            />
                                            <span>—</span>
                                            <input
                                                type="date"
                                                aria-label="የመጨረሻ ቀን"
                                                value={dateRangeEnd}
                                                onChange={(event) => setDateRangeEnd(event.target.value)}
                                            />
                                        </div>
                                    )}
                                </div>
                                <label className="camera-store-list-search">
                                    <CIcon icon={cilSearch} />
                                    <input
                                        type="search"
                                        placeholder="ባለሙያ፣ ቦታ ወይም DMNG ሴሪያል ይፈልጉ..."
                                        value={searchText}
                                        onChange={(e) => setSearchText(e.target.value)}
                                        aria-label="ባለሙያ፣ ቦታ ወይም DMNG ሴሪያል ይፈልጉ"
                                    />
                                </label>
                            </div>
                        </CCardHeader>

                        <CCardBody className="p-0">
                            {loading ? (
                                <div className="text-center p-5">
                                    <CSpinner color="primary" variant="grow" />
                                    <p className="mt-3 text-muted fw-bold">የእስቶር መረጃ በመጫን ላይ...</p>
                                </div>
                            ) : (
                                <>
                                    <CTable align="middle" className="premium-table" hover responsive>
                                        <thead>
                                            <tr>
                                                <th className="sortable" onClick={() => handleSort('CameramanName')}>
                                                    ባለሙያ
                                                    <div className="sort-indicator">
                                                        <div className={`sort-arrow up ${sortField === 'CameramanName' && sortOrder === 'asc' ? 'active' : ''}`}></div>
                                                        <div className={`sort-arrow down ${sortField === 'CameramanName' && sortOrder === 'desc' ? 'active' : ''}`}></div>
                                                    </div>
                                                </th>
                                                <th>ካሜራ</th>
                                                <th>ዲኤምኤንጂ (DMNG)</th>
                                                <th>ቦታ</th>
                                                <th>የወጣበት ቀን</th>
                                                <th>የተመለሰበት ቀን</th>
                                                <th>ሁኔታ</th>
                                                {(permissions.can_edit || permissions.can_delete) && (
                                                    <th className="text-center">ተግባራት</th>
                                                )}
                                            </tr>
                                        </thead>
                                        <CTableBody>
                                            {cameraStores.length > 0 ? (
                                                cameraStores.map((item) => {
                                                    return (
                                                        <tr key={item.CameraStoreId}>
                                                            <td>
                                                                <span className="fw-bold text-dark">{item.CameramanName || "የለም"}</span>
                                                            </td>
                                                            <td>
                                                                {item.CameraBrand ? (
                                                                    <div className="d-flex flex-column gap-1">

                                                                        <span className="serial-tag">{item.CameraSerialNumber}</span>
                                                                    </div>
                                                                ) : (
                                                                    <span className="text-muted small">-</span>
                                                                )}
                                                            </td>
                                                            <td>
                                                                {item.DMNGSerialNumber ? (
                                                                    <span className="serial-tag" style={{ background: '#fff7ed', color: '#ea580c', borderColor: '#ffedd5' }}>
                                                                        {item.DMNGSerialNumber}
                                                                    </span>
                                                                ) : (
                                                                    <span className="text-muted small">-</span>
                                                                )}
                                                            </td>
                                                            <td>
                                                                <div className="d-flex align-items-center gap-2">
                                                                    <CIcon icon={cilLocationPin} className="text-muted" size="sm" />
                                                                    <span>{item.Location || "የለም"}</span>
                                                                </div>
                                                            </td>
                                                            <td>
                                                                <div className="small text-muted">
                                                                    {item.AddedDate ? new Date(item.AddedDate).toLocaleDateString() : "-"}
                                                                </div>
                                                            </td>
                                                            <td>
                                                                <div className="small text-muted">
                                                                    {item.ReturnDate ? new Date(item.ReturnDate).toLocaleDateString() : "-"}
                                                                </div>
                                                            </td>
                                                            <td>
                                                                {item.IsAvailable ? (
                                                                    <div className="d-flex align-items-center gap-2 text-success fw-bold">
                                                                        <CIcon icon={cilCheckCircle} />
                                                                        <span>የተመለሰ</span>
                                                                    </div>
                                                                ) : (
                                                                    <div className="d-flex align-items-center gap-2 text-danger fw-bold">
                                                                        <CIcon icon={cilXCircle} />
                                                                        <span>የወጣ</span>
                                                                    </div>
                                                                )}
                                                            </td>
                                                            {(permissions.can_edit || permissions.can_delete) && (
                                                                <td className="text-center">
                                                                    <div className="action-button-group" style={{ justifyContent: 'center' }}>
                                                                        {permissions.can_edit && (
                                                                            <CTooltip content="አሻሽል">
                                                                                <button
                                                                                    type="button"
                                                                                    className="btn-action edit"
                                                                                    onClick={() => handleEditClick(item)}
                                                                                    aria-label="አሻሽል"
                                                                                >
                                                                                    <CIcon icon={cilPencil} />
                                                                                </button>
                                                                            </CTooltip>
                                                                        )}
                                                                        {permissions.can_delete && (
                                                                            <CTooltip content="ሰርዝ">
                                                                                <button
                                                                                    type="button"
                                                                                    className="btn-action delete"
                                                                                    onClick={() => handleDeleteClick(item.CameraStoreId)}
                                                                                    aria-label="ሰርዝ"
                                                                                >
                                                                                    <CIcon icon={cilTrash} />
                                                                                </button>
                                                                            </CTooltip>
                                                                        )}
                                                                    </div>
                                                                </td>
                                                            )}
                                                        </tr>
                                                    );
                                                })
                                            ) : (
                                                <tr>
                                                    <td
                                                        colSpan={(permissions.can_edit || permissions.can_delete) ? "8" : "7"}
                                                        className="text-center py-5"
                                                    >
                                                        <CIcon icon={cilStorage} size="3xl" className="mb-3 text-muted opacity-20" />
                                                        <h5 className="fw-bold text-dark">ምንም መረጃ አልተገኘም</h5>
                                                        <button
                                                            className="btn btn-primary mt-3 rounded-3 px-4"
                                                            onClick={handleAddClick}
                                                        >
                                                            <CIcon icon={cilPlus} className="me-2" />
                                                            አዲስ መረጃ መዝግብ
                                                        </button>
                                                    </td>
                                                </tr>
                                            )}
                                        </CTableBody>
                                    </CTable>

                                    <div className="pagination-container d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
                                        <div className="text-muted small fw-bold">
                                            ከ <span className="text-dark">{totalItems}</span> መረጃዎች ውስጥ <span className="text-dark">{((currentPage - 1) * pageSize) + 1}</span> -{" "}
                                            <span className="text-dark">{Math.min(currentPage * pageSize, totalItems)}</span> በማሳየት ላይ
                                        </div>
                                        <div className="d-flex align-items-center gap-3">
                                            <select
                                                className="form-select form-select-sm border-0 shadow-sm"
                                                style={{ width: "130px", borderRadius: '10px', fontWeight: '600' }}
                                                value={pageSize}
                                                onChange={(e) => setPageSize(Number(e.target.value))}
                                            >
                                                <option value="5">በገፅ 5</option>
                                                <option value="10">በገፅ 10</option>
                                                <option value="20">በገፅ 20</option>
                                            </select>
                                            <CPagination className="custom-pagination mb-0">
                                                <CPaginationItem
                                                    disabled={currentPage === 1}
                                                    onClick={() => setCurrentPage(currentPage - 1)}
                                                >
                                                    ቀዳሚ
                                                </CPaginationItem>
                                                <CPaginationItem active>{currentPage}</CPaginationItem>
                                                <CPaginationItem
                                                    disabled={currentPage * pageSize >= totalItems}
                                                    onClick={() => setCurrentPage(currentPage + 1)}
                                                >
                                                    ቀጣይ
                                                </CPaginationItem>
                                            </CPagination>
                                        </div>
                                    </div>
                                </>
                            )}
                        </CCardBody>
                    </CCard>
                </CCol>

                <CModal
                    className="camera-store-modal"
                    visible={visible}
                    onClose={() => setVisible(false)}
                    size="lg"
                    scrollable
                >
                    <CModalHeader
                        className="camera-store-modal-header"
                        onClose={() => setVisible(false)}
                    >
                        <div className="camera-store-modal-heading">
                            <span className="camera-store-modal-mark">
                                <CIcon icon={cilStorage} />
                            </span>
                            <div>
                                <span className="camera-store-modal-eyebrow">
                                    የእስቶር አስተዳደር
                                </span>
                                <CModalTitle className="camera-store-modal-title">
                                    {editId
                                        ? "የእስቶር መረጃ አሻሽል"
                                        : "አዲስ የእስቶር መረጃ መዝግብ"}
                                </CModalTitle>
                            </div>
                        </div>
                    </CModalHeader>
                    <CModalBody className="camera-store-modal-body">
                        <CForm onSubmit={handleSubmit} className="camera-store-form">
                            {statusMessage && (
                                <CAlert color={isError ? "danger" : "success"} className="mb-4 rounded-3 shadow-sm d-flex align-items-center">
                                    <CIcon icon={isError ? cilWarning : cilCheckCircle} className="flex-shrink-0 me-2" width={24} height={24} />
                                    <div>{statusMessage}</div>
                                </CAlert>
                            )}
                            <div className="form-section mb-4 p-4 bg-light bg-opacity-50 rounded-4">
                                <div className="d-flex align-items-center gap-2 mb-3">
                                    <div className="section-icon-circle bg-primary bg-opacity-10">
                                        <CIcon icon={cilUser} className="text-primary" size="sm" />
                                        <label className="fw-bold text-dark mb-0 ms-2">የባለሙያ ምርጫ</label>
                                    </div>
                                </div>
                                <div
                                    className="camera-store-selection-panel"
                                    ref={cameramanSelectionRef}
                                >
                                    <div className="camera-store-selection-control">
                                        <div
                                            className={`camera-store-multi-select ${cameramanDropdownOpen ? "is-open" : ""}`}
                                            onClick={openCameramanDropdown}
                                        >
                                            {selectedCameramanIds.map((id) => {
                                                const selectedCameraman = cameramen.find(
                                                    (cameraman) =>
                                                        String(cameraman.CameramanId) === id,
                                                );
                                                if (!selectedCameraman) return null;
                                                return (
                                                    <span className="camera-store-selected-chip" key={id}>
                                                        <span>{selectedCameraman.FullName}</span>
                                                        <button
                                                            type="button"
                                                            aria-label={`${selectedCameraman.FullName} አስወግድ`}
                                                            onMouseDown={(event) => event.preventDefault()}
                                                            onClick={() =>
                                                                handleCameramanSelectionChange(id, false)
                                                            }
                                                            disabled={submitting}
                                                        >
                                                            ×
                                                        </button>
                                                    </span>
                                                );
                                            })}
                                            <input
                                                type="text"
                                                role="combobox"
                                                aria-label="ባለሙያ ወይም የካሜራ Serial Number ፈልግ"
                                                aria-autocomplete="list"
                                                aria-expanded={cameramanDropdownOpen}
                                                aria-controls="camera-store-cameraman-listbox"
                                                value={cameramanSearch}
                                                onFocus={openCameramanDropdown}
                                                onChange={(e) => {
                                                    setCameramanSearch(e.target.value);
                                                    openCameramanDropdown();
                                                }}
                                                onKeyDown={(e) => {
                                                    if (e.key === "Escape") {
                                                        setCameramanDropdownOpen(false);
                                                    }
                                                }}
                                                placeholder={
                                                    selectedCameramanIds.length
                                                        ? "ሌላ ባለሙያ ወይም Serial Number ፈልግ..."
                                                        : "ባለሙያ ወይም Serial Number ፈልግ..."
                                                }
                                                disabled={submitting}
                                            />
                                        </div>
                                        {cameramanDropdownOpen && (
                                            <div
                                                id="camera-store-cameraman-listbox"
                                                className="camera-store-cameraman-options"
                                                ref={cameramanOptionsRef}
                                                role="listbox"
                                                aria-label="ባለሙያ ይምረጡ"
                                                aria-multiselectable={!editId}
                                            >
                                                {filteredCameramen.map((cameraman) => {
                                                    const id = String(cameraman.CameramanId);
                                                    const selected = selectedCameramanIds.includes(id);
                                                    const assignedCamera = cameras.find(
                                                        (camera) =>
                                                            String(camera.Id) ===
                                                            String(cameraman.CameraId),
                                                    );
                                                    return (
                                                        <button
                                                            type="button"
                                                            key={id}
                                                            className={`camera-store-cameraman-option ${selected ? "selected" : ""}`}
                                                            role="option"
                                                            aria-selected={selected}
                                                            onMouseDown={(event) => event.preventDefault()}
                                                            onClick={() => {
                                                                handleCameramanSelectionChange(id, !selected);
                                                                setCameramanSearch("");
                                                                setCameramanDropdownOpen(false);
                                                            }}
                                                            disabled={submitting}
                                                        >
                                                            <span className="camera-store-option-copy">
                                                                <strong>{cameraman.FullName}</strong>
                                                                <small>
                                                                    {assignedCamera
                                                                        ? `${assignedCamera.Brand} · ${assignedCamera.SerialNumber}`
                                                                        : "የተመደበ ካሜራ የለም"}
                                                                </small>
                                                            </span>
                                                            {selected && (
                                                                <span className="camera-store-option-check" aria-hidden="true">
                                                                    ✓
                                                                </span>
                                                            )}
                                                        </button>
                                                    );
                                                })}
                                                {filteredCameramen.length === 0 && (
                                                    <div className="camera-store-no-cameramen">
                                                        ባለሙያ አልተገኘም
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                    <div className="camera-store-selection-meta">
                                        <span>
                                            {selectedCameramanIds.length
                                                ? `${selectedCameramanIds.length} ተመርጠዋል`
                                                : "አንድ ወይም ከዚያ በላይ ይምረጡ"}
                                        </span>
                                        {editId && <span>በማሻሻያ ጊዜ አንድ ባለሙያ ብቻ ይመረጣል።</span>}
                                    </div>
                                </div>
                            </div>

                            <div className="form-section mb-4 p-4 bg-light bg-opacity-50 rounded-4">
                                <div className="d-flex align-items-center gap-2 mb-3">
                                    <div className="section-icon-circle bg-success bg-opacity-10">
                                        <CIcon icon={cilCamera} className="text-success" size="sm" />
                                        <label className="fw-bold text-dark mb-0 ms-2">ካሜራ</label>
                                    </div>
                                </div>
                                <CFormSwitch
                                    id="cameraToggle"
                                    className="mb-0"
                                    label={
                                        <div className="d-flex align-items-center gap-2">
                                            <CIcon
                                                icon={cameraToggle ? cilVideo : cilBan}
                                                className={cameraToggle ? 'text-primary' : 'text-secondary'}
                                            />
                                            <span className="fw-bold small">ካሜራ ቀይር (Override)</span>
                                        </div>
                                    }
                                    checked={cameraToggle}
                                    onChange={(e) => {
                                        setCameraToggle(e.target.checked);
                                        setCameraDropdownOpen(false);
                                        if (!e.target.checked) {
                                            setSelectedCameraIds([]);
                                            setFormData((previous) => ({
                                                ...previous,
                                                CameraId: "",
                                            }));
                                        }
                                    }}
                                />
                                {selectedCameramanIds.length > 1 && (
                                    <small className="camera-store-selection-hint">
                                        ለእያንዳንዱ ባለሙያ የተመደበው ካሜራ ይጠቀማል።
                                    </small>
                                )}

                                {cameraToggle && (
                                    <div className="mt-3 animate-fade-in ms-4">
                                        <label className="fw-bold text-dark small mb-2 d-block">
                                            <CIcon icon={cilSettings} size="sm" className="me-1" />
                                            ካሜራ ይምረጡ
                                        </label>
                                        <div className="camera-store-camera-multi">
                                            <div
                                                className={`camera-store-camera-control ${cameraDropdownOpen ? "is-open" : ""}`}
                                                onClick={() => setCameraDropdownOpen(true)}
                                            >
                                                {selectedCameraIds.map((id) => {
                                                    const selectedCamera = cameras.find(
                                                        (camera) => String(camera.Id) === id,
                                                    );
                                                    if (!selectedCamera) return null;
                                                    return (
                                                        <span className="camera-store-camera-chip" key={id}>
                                                            <span>{selectedCamera.SerialNumber || selectedCamera.Brand}</span>
                                                            <button
                                                                type="button"
                                                                aria-label="ካሜራ አስወግድ"
                                                                onMouseDown={(event) => event.preventDefault()}
                                                                onClick={(event) => {
                                                                    event.stopPropagation();
                                                                    const nextIds = selectedCameraIds.filter(
                                                                        (selectedId) => selectedId !== id,
                                                                    );
                                                                    setSelectedCameraIds(nextIds);
                                                                    setFormData((previous) => ({
                                                                        ...previous,
                                                                        CameraId: nextIds[0] || "",
                                                                    }));
                                                                }}
                                                                disabled={submitting}
                                                            >
                                                                ×
                                                            </button>
                                                        </span>
                                                    );
                                                })}
                                                <input
                                                    type="text"
                                                    aria-label="ካሜራ Serial Number ወይም ብራንድ ፈልግ"
                                                    value={cameraSearch}
                                                    placeholder={
                                                        selectedCameraIds.length
                                                            ? "ሌላ ካሜራ ፈልግ..."
                                                            : "Serial Number ፈልግ..."
                                                    }
                                                    onFocus={() => setCameraDropdownOpen(true)}
                                                    onChange={(event) => {
                                                        setCameraSearch(event.target.value);
                                                        setCameraDropdownOpen(true);
                                                    }}
                                                    disabled={submitting}
                                                />
                                            </div>
                                            {cameraDropdownOpen && (
                                                <div className="camera-store-camera-options" role="group" aria-label="ካሜራዎችን ይምረጡ">
                                                    {filteredCameras.map((cam) => {
                                                        const id = String(cam.Id);
                                                        const checked = selectedCameraIds.includes(id);
                                                        return (
                                                            <label
                                                                key={id}
                                                                className={`camera-store-camera-option ${checked ? "selected" : ""}`}
                                                            >
                                                                <input
                                                                    type="checkbox"
                                                                    checked={checked}
                                                                    disabled={submitting}
                                                                    tabIndex={-1}
                                                                    onChange={(event) => {
                                                                        const nextIds = event.target.checked ? [id] : [];
                                                                        setSelectedCameraIds(nextIds);
                                                                        setCameraSearch("");
                                                                        setFormData((previous) => ({
                                                                            ...previous,
                                                                            CameraId: nextIds[0] || "",
                                                                        }));
                                                                        setCameraDropdownOpen(false);
                                                                    }}
                                                                />
                                                                <span>
                                                                    <strong>{cam.Brand || "ባልተገለጸ ብራንድ"}</strong>
                                                                    <small>{cam.SerialNumber || "Serial Number የለም"}</small>
                                                                </span>
                                                                {checked && <span className="camera-store-camera-check" aria-hidden="true">✓</span>}
                                                            </label>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="form-section mb-4 p-4 bg-light bg-opacity-50 rounded-4">
                                <div className="d-flex align-items-center gap-2 mb-3">
                                    <div className="section-icon-circle bg-success bg-opacity-10">
                                        <CIcon icon={cilDevices} className="text-success" size="sm" />
                                        <label className="fw-bold text-dark mb-0 ms-2">ዲኤምኤንጂ (DMNG)</label>
                                    </div>
                                </div>
                                <div className="premium-switch-container p-3 bg-white rounded-4 border-2 shadow-sm">
                                    <div className="d-flex gap-3 mb-3">
                                        <div
                                            className={`dmng-choice-card d-flex align-items-center gap-3 p-3 rounded-3 cursor-pointer transition-all ${dmngChoice === 'No' ? 'bg-info bg-opacity-10 border border-info' : 'bg-transparent border border-light'}`}
                                            onClick={() => handleDmngChoiceChange("No")}
                                            style={{ cursor: 'pointer', flex: 1 }}
                                        >
                                            <div className="form-check mb-0">
                                                <input
                                                    className="form-check-input"
                                                    type="radio"
                                                    name="itemType"
                                                    checked={dmngChoice === "No"}
                                                    readOnly
                                                />
                                            </div>
                                            <div className="fw-bold small">አይ (አያስፈልግም)</div>
                                        </div>
                                        <div
                                            className={`dmng-choice-card d-flex align-items-center gap-3 p-3 rounded-3 cursor-pointer transition-all ${dmngChoice === 'Yes' ? 'bg-warning bg-opacity-10 border border-warning' : 'bg-transparent border border-light'}`}
                                            onClick={() => selectedCameramanIds.length <= 1 && handleDmngChoiceChange("Yes")}
                                            style={{ cursor: 'pointer', flex: 1 }}
                                        >
                                            <div className="form-check mb-0">
                                                <input
                                                    className="form-check-input"
                                                    type="radio"
                                                    name="itemType"
                                                    checked={dmngChoice === "Yes"}
                                                    readOnly
                                                    disabled={selectedCameramanIds.length > 1}
                                                />
                                            </div>
                                            <div className="fw-bold small">አዎ (ያስፈልጋል)</div>
                                        </div>
                                    </div>
                                    {selectedCameramanIds.length > 1 && (
                                        <small className="camera-store-selection-hint">
                                            በብዙ ባለሙያዎች ምርጫ DMNG አይጨመርም።
                                        </small>
                                    )}
                                </div>
                            </div>

                            {dmngChoice === "Yes" && (
                                <div className="form-section camera-store-dmng-selection-section mb-4 p-4 bg-light bg-opacity-50 rounded-4">
                                    <div className="d-flex align-items-center gap-2 mb-3">
                                        <div className="section-icon-circle bg-warning bg-opacity-10">
                                            <CIcon icon={cilDevices} className="text-warning" size="sm" />
                                        </div>
                                        <label className="fw-bold text-dark mb-0">ዲኤምኤንጂ (DMNG) ይምረጡ</label>
                                    </div>
                                    <CFormSelect
                                        className="py-3 border-2 bg-white rounded-4 shadow-sm"
                                        value={formData.DMNGId}
                                        onChange={(e) => setFormData({ ...formData, DMNGId: e.target.value })}
                                        style={{ borderColor: formData.DMNGId ? '#ffc107' : '#e0e0e0' }}
                                    >
                                        <option value="">📡 ዲኤምኤንጂ ይምረጡ</option>
                                        {dmngs.map((d) => (
                                            <option key={d.DMNGId} value={d.DMNGId}>
                                                {d.SerialNumber}
                                            </option>
                                        ))}
                                    </CFormSelect>
                                </div>
                            )}

                            <div className="form-section mb-4 p-4 bg-light bg-opacity-50 rounded-4">
                                <div className="d-flex align-items-center gap-2 mb-3">
                                    <div className="section-icon-circle bg-info bg-opacity-10">
                                        <CIcon icon={cilLocationPin} className="text-info" size="sm" />
                                    </div>
                                    <label className="fw-bold text-dark mb-0 ms-2">ቦታ</label>
                                </div>
                                <CFormTextarea
                                    className="form-control py-3 border-2 bg-white rounded-4 shadow-sm"
                                    placeholder="ቦታ ያስገቡ (ምሳሌ፡ ስቱዲዮ ሀ፣ ሜዳ)"
                                    value={formData.Location}
                                    onChange={(e) => setFormData({ ...formData, Location: e.target.value })}
                                    style={{ borderColor: formData.Location ? '#0dcaf0' : '#e0e0e0' }}
                                    rows={3}
                                />
                            </div>

                            {editId && (
                                <div className="form-section camera-store-status-section mb-4 p-4 bg-light bg-opacity-50 rounded-4">
                                    <div className="d-flex align-items-center gap-2 mb-3">
                                        <div className="section-icon-circle bg-dark bg-opacity-10">
                                            <CIcon icon={cilSettings} className="text-dark" size="sm" />
                                        </div>
                                        <label className="fw-bold text-dark mb-0 ms-2">የእቃው ሁኔታ (Status)</label>
                                    </div>
                                    <div className="p-3 bg-white rounded-4 border-2 shadow-sm">
                                        <CFormSwitch
                                            id="isAvailableToggle"
                                            label={
                                                <div className="d-flex align-items-center gap-2">
                                                    <CIcon
                                                        icon={formData.IsAvailable ? cilCheckCircle : cilXCircle}
                                                        className={formData.IsAvailable ? 'text-success' : 'text-danger'}
                                                    />
                                                    <span className={`fw-bold ${formData.IsAvailable ? 'text-success' : 'text-danger'}`}>
                                                        {formData.IsAvailable ? 'ተመልሷል (Available / In)' : 'ወጥቷል (Out)'}
                                                    </span>
                                                </div>
                                            }
                                            checked={formData.IsAvailable}
                                            onChange={(e) => setFormData({ ...formData, IsAvailable: e.target.checked })}
                                        />
                                        <div className="mt-2 small text-muted">
                                            {formData.IsAvailable
                                                ? "ዕቃው ተመልሶ እስቶር ውስጥ እንደሚገኝ ያሳያል።"
                                                : "ዕቃው ለስራ ወጥቶ ገና እንዳልተመለሰ ያሳያል።"}
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="camera-store-form-actions d-grid gap-3 pt-4 border-top">
                                <button
                                    type="submit"
                                    className="camera-store-save-button btn py-3 rounded-4 fw-bold shadow-sm d-flex align-items-center justify-content-center gap-2"
                                    disabled={submitting}
                                >
                                    {submitting ? (
                                        <>
                                            <CSpinner size="sm" />
                                            <span>በማከናወን ላይ...</span>
                                        </>
                                    ) : (
                                        <>
                                            <CIcon icon={cilSave} size="lg" />
                                            <span>{editId ? "💾 መረጃ አሻሽል" : " መረጃ መዝግብ"}</span>
                                        </>
                                    )}
                                </button>
                            </div>

                            {dmngChoice === 'Yes' && (
                                <div className="camera-store-form-tip mt-4 p-3 bg-info bg-opacity-10 rounded-4 border border-info border-opacity-25">
                                    <div className="d-flex gap-2 align-items-start">
                                        <CIcon icon={cilCheckCircle} className="text-info mt-1" size="sm" />
                                        <div className="small text-muted">
                                            <strong className="text-dark">ጠቃሚ ምክር:</strong> ዲኤምኤንጂ (DMNG) ሲያስወጡ አስፈላጊ የሆኑ ተጨማሪ ዕቃዎችን መውሰድዎን ያረጋግጡ።
                                        </div>
                                    </div>
                                </div>
                            )}
                        </CForm >
                    </CModalBody >
                </CModal >
            </CRow >
        </div >
    );
};

export default CameraStoreList;