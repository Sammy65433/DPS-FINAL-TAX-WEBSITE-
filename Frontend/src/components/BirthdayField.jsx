import { useEffect, useState } from "react";

function isoToUsDisplay(iso) {
    if (!iso) return "";
    const match = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/);
    return match ? `${match[2]}/${match[3]}/${match[1]}` : "";
}

export function parseManualBirthday(text) {
    const value = String(text ?? "").trim();
    if (!value) return "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;

    const match = value.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{2}|\d{4})$/);
    if (!match) return null;

    const month = Number(match[1]);
    const day = Number(match[2]);
    let year = Number(match[3]);
    if (match[3].length === 2) {
        const currentTwoDigitYear = new Date().getFullYear() % 100;
        year += year <= currentTwoDigitYear ? 2000 : 1900;
    }

    const date = new Date(Date.UTC(year, month - 1, day));
    if (
        year < 1900 ||
        date.getUTCFullYear() !== year ||
        date.getUTCMonth() !== month - 1 ||
        date.getUTCDate() !== day ||
        date.getTime() > Date.now()
    ) {
        return null;
    }

    const mm = String(month).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    return `${year}-${mm}-${dd}`;
}

export default function BirthdayField({ value, onChange, pickerId, manualId }) {
    const [manualValue, setManualValue] = useState(() => isoToUsDisplay(value));
    const [manualError, setManualError] = useState("");

    useEffect(() => {
        setManualValue(isoToUsDisplay(value));
        setManualError("");
    }, [value]);

    function handlePickerChange(event) {
        setManualError("");
        onChange(event.target.value || "");
    }

    function handleManualChange(event) {
        const text = event.target.value;
        setManualValue(text);
        setManualError("");
        if (!text.trim()) {
            onChange("");
            return;
        }
        const parsed = parseManualBirthday(text);
        if (parsed) onChange(parsed);
    }

    function handleManualBlur() {
        if (manualValue.trim() && parseManualBirthday(manualValue) === null) {
            setManualError("Enter a valid date, e.g. 03/15/1985.");
        }
    }

    return (
        <div className="client-birthday-field">
            <div className="client-birthday-row">
                <input
                    id={pickerId}
                    type="date"
                    aria-label="Pick your date of birth"
                    value={value || ""}
                    onChange={handlePickerChange}
                />
                <input
                    id={manualId}
                    type="text"
                    inputMode="numeric"
                    autoComplete="bday"
                    placeholder="MM/DD/YYYY"
                    aria-label="Or type your date of birth"
                    value={manualValue}
                    onChange={handleManualChange}
                    onBlur={handleManualBlur}
                />
            </div>
            {manualError && (
                <p className="client-birthday-error" role="alert">
                    {manualError}
                </p>
            )}
        </div>
    );
}
