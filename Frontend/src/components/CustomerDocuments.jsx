import { useCallback, useEffect, useRef, useState } from "react";
import { getCustomerToken } from "../lib/customerAuth";
import { FaFilePdf } from "react-icons/fa";

const API_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, "");
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
    "application/pdf",
    "image/jpeg",
    "image/png",
]);

const INTAKE_FORMS = [
    {
        title: "Individual Client Form (PDF)",
        href: "/forms/DPS%20CLIENT%20FORM-FINAL1.pdf",
    },
    {
        title: "Business Client Form (PDF)",
        href: "/forms/DPS%20BUSINESS%20FORM-FINAL1.pdf",
    },
];

export default function CustomerDocuments() {
    const [documents, setDocuments] = useState([]);
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [status, setStatus] = useState({ type: "", message: "" });
    const fileInputRef = useRef(null);

    const loadDocuments = useCallback(async (signal) => {
        if (!API_URL) throw new Error("DPS API is not configured.");

        const token = getCustomerToken();
        if (!token) throw new Error("Please sign in again.");

        const response = await fetch(`${API_URL}/api/customer/documents`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            signal,
            cache: "no-store",
        });

        const body = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(body.error || "Unable to load documents.");
        }

        return Array.isArray(body.documents) ? body.documents : [];
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        async function load() {
            try {
                const items = await loadDocuments(controller.signal);
                if (!controller.signal.aborted) setDocuments(items);
            } catch (error) {
                if (!controller.signal.aborted) {
                    setStatus({
                        type: "error",
                        message: error.message || "Unable to load documents.",
                    });
                }
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }

        load();
        return () => controller.abort();
    }, [loadDocuments]);

    function handleFileChange(event) {
        const selected = event.target.files?.[0] ?? null;
        setFile(selected);
        setStatus({ type: "", message: "" });

        if (!selected) return;

        if (!ALLOWED_TYPES.has(selected.type)) {
            setFile(null);
            event.target.value = "";
            setStatus({
                type: "error",
                message: "Choose a PDF, JPG, or PNG file.",
            });
        } else if (selected.size > MAX_BYTES) {
            setFile(null);
            event.target.value = "";
            setStatus({
                type: "error",
                message: "File must be 5 MB or smaller.",
            });
        }
    }

    async function handleUpload(event) {
        event.preventDefault();
        if (!file || uploading) return;

        setUploading(true);
        setStatus({ type: "", message: "" });

        try {
            if (!API_URL) throw new Error("DPS API is not configured.");

            const token = getCustomerToken();
            if (!token) throw new Error("Please sign in again.");

            const formData = new FormData();
            formData.append("document", file);

            const response = await fetch(`${API_URL}/api/customer/documents`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                body: formData,
            });

            const body = await response.json().catch(() => ({}));
            if (!response.ok) throw new Error(body.error || "Upload failed.");

            const items = await loadDocuments();
            setDocuments(items);
            setFile(null);

            if (fileInputRef.current) fileInputRef.current.value = "";

            setStatus({
                type: "success",
                message: "File uploaded. DPS staff can access it through your linked CRM contact.",
            });
        } catch (error) {
            setStatus({
                type: "error",
                message: error.message || "Upload failed.",
            });
        } finally {
            setUploading(false);
        }
    }

    return (
        <section
            className="client-documents"
            aria-labelledby="client-documents-title"
        >
            <h2 id="client-documents-title">Your Documents</h2>
            <p>
                Upload non-sensitive files only. Files are not malware-scanned. Do not
                upload tax returns, IDs, Social Security numbers, banking records, or
                other confidential information. Use CCH iFirm for sensitive documents.
            </p>

            <form onSubmit={handleUpload}>
                <p className="client-documents-forms-hint">
                    Need an intake form?{" "}
                    {INTAKE_FORMS.map(({ title, href }, index) => (
                        <span key={href}>
                            {index > 0 && " · "}
                            <a href={href} download target="_blank" rel="noopener noreferrer">
                                {title}
                            </a>
                        </span>
                    ))}{" "}
                    — download it, complete it, then upload it below.
                </p>
                <label htmlFor="customer-document">
                    Choose a PDF, JPG, or PNG, up to 5 MB
                </label>
                <input
                    ref={fileInputRef}
                    id="customer-document"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                />
                <button type="submit" disabled={!file || uploading}>
                    {uploading ? "Uploading..." : "Upload File"}
                </button>
            </form>

            {status.message && (
                <p
                    role={status.type === "error" ? "alert" : "status"}
                    className={`client-documents-status client-documents-status--${status.type}`}
                >
                    {status.message}
                </p>
            )}

            {loading ? (
                <p>Loading documents...</p>
            ) : documents.length === 0 ? (
                <p>No documents uploaded yet.</p>
            ) : (
                <ul>
                    {documents.map((item) => (
                        <li key={item.id}>
                            <FaFilePdf aria-hidden="true" />
                            <span>
                                {item.original_name} ({Math.ceil(item.file_size / 1024)} KB)
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
