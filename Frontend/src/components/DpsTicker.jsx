import { memo, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    FaBriefcase,
    FaBookOpen,
    FaCalendarCheck,
    FaHourglassHalf,
    FaMapMarkerAlt,
    FaPhoneAlt,
} from "react-icons/fa";
import "./dps-ticker.css";

const TICKER_ITEMS = [
    { Icon: FaPhoneAlt, text: "Call DPS · (973) 327-2340", to: "tel:+19733272340", hot: true, external: true },
    {
        Icon: FaMapMarkerAlt,
        text: "1811 Springfield Ave, Maplewood, NJ — Get Directions",
        to: "https://www.google.com/maps/dir/?api=1&destination=1811+Springfield+Ave,+Maplewood,+NJ+07040",
        hot: true,
        external: true,
    },
    { Icon: FaCalendarCheck, text: "Book Your Appointment Online", to: "/booking", hot: true },
    { Icon: FaBriefcase, text: "Explore Our Full Range of Services", to: "/services", hot: true },
    { Icon: FaBookOpen, text: "Resources for Clients", to: "/faq", hot: true },
];

// Repeat the DPS logo between every ticker item so the brand stays visible.
// Built once at module load instead of on every render.
const TICKER_SEQUENCE = TICKER_ITEMS.flatMap((item) => [
    { type: "item", ...item },
    { type: "logo" },
]);

// Static links are memoized so the 30-second clock/status update only
// re-renders the two live items, not the logo and service links.
const TickerStaticItems = memo(function TickerStaticItems({ dup }) {
    return TICKER_SEQUENCE.map((entry, idx) =>
        entry.type === "logo" ? (
            <Link
                key={`logo-${idx}-${dup}`}
                to="/"
                className="dps-ticker__logo"
                aria-label="DPS Professional Tax Services home"
            >
                <img src="/DPS-LOGO1.png" alt="" />
            </Link>
        ) : entry.external ? (
            <a
                key={`${entry.text}-${idx}-${dup}`}
                href={entry.to}
                className={`dps-ticker__item${entry.hot ? " dps-ticker__item--live" : ""}`}
            >
                {entry.hot && <img src="/DPS-LOGO1.png" alt="" className="dps-ticker__mini-logo" />}
                <entry.Icon aria-hidden="true" />
                <span>{entry.text}</span>
            </a>
        ) : (
            <Link
                key={`${entry.text}-${idx}-${dup}`}
                to={entry.to}
                className={`dps-ticker__item${entry.hot ? " dps-ticker__item--live" : ""}`}
            >
                {entry.hot && <img src="/DPS-LOGO1.png" alt="" className="dps-ticker__mini-logo" />}
                <entry.Icon aria-hidden="true" />
                <span>{entry.text}</span>
            </Link>
        )
    );
});

// Federal / estimated-tax deadlines (month, day) — ET dates, label shown in the ticker.
const TAX_DEADLINES = [
    { month: 1, day: 15, label: "Jan 15 · Q4 Estimated Tax" },
    { month: 4, day: 15, label: "Apr 15 · Federal Filing Deadline" },
    { month: 6, day: 15, label: "Jun 15 · Q2 Estimated Tax" },
    { month: 10, day: 15, label: "Oct 15 · Extension Deadline" },
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function etNow() {
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/New_York",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(new Date());
    const get = (type) => parts.find((p) => p.type === type)?.value;
    const weekdayName = get("weekday");
    const weekdayIndex = WEEKDAYS.indexOf(weekdayName);
    return {
        weekdayIndex: weekdayIndex < 0 ? 0 : weekdayIndex,
        hour: Number(get("hour")),
        minute: Number(get("minute")),
        year: Number(get("year")),
        month: Number(get("month")),
        day: Number(get("day")),
    };
}

function nextDeadline(now) {
    const candidates = TAX_DEADLINES.map(({ month, day, label }) => {
        let year = now.year;
        const thisYear = new Date(year, month - 1, day);
        if (thisYear < new Date(now.year, now.month - 1, now.day)) year += 1;
        const target = new Date(year, month - 1, day);
        const diffDays = Math.ceil(
            (target - new Date(now.year, now.month - 1, now.day)) / 86400000
        );
        return { label, diffDays, month, day };
    }).sort((a, b) => a.diffDays - b.diffDays);
    return candidates[0];
}

function statusText(now) {
    const minutes = now.hour * 60 + now.minute;
    const isSunday = now.weekdayIndex === 0;
    const isSaturday = now.weekdayIndex === 6;
    const taxSeason = now.month >= 2 && now.month <= 4; // Feb–Apr
    const openHour = taxSeason ? 9 : 10;
    const closeHour = taxSeason ? 21 : 18; // 9 PM tax season, 6 PM off-season
    const saturdayOpen = taxSeason ? 10 : null; // Sat 10 AM tax season, by appt off-season
    const saturdayClose = taxSeason ? 19 : null; // Sat 7 PM tax season

    if (isSunday) {
        return "Sun By Appointment Only · Call (973) 327-2340";
    }

    if (isSaturday && !taxSeason) {
        return "Sat By Appointment · Call (973) 327-2340";
    }

    const opens = isSaturday && taxSeason ? saturdayOpen * 60 : openHour * 60;
    const closes = isSaturday && taxSeason ? saturdayClose * 60 : closeHour * 60;

    if (minutes < opens) {
        const h = opens / 60;
        return `Opens Today ${h > 12 ? h - 12 : h} ${h >= 12 ? "PM" : "AM"} ET`;
    }
    if (minutes < closes) {
        const h = closes / 60;
        return `Open Now · Closes ${h > 12 ? h - 12 : h} ${h >= 12 ? "PM" : "AM"} ET`;
    }
    if (now.weekdayIndex === 5) {
        const monOpen = taxSeason ? 9 : 10;
        return `Closed · Opens Mon ${monOpen} AM ET`;
    }
    if (isSaturday) {
        const monOpen = taxSeason ? 9 : 10;
        return `Closed · Opens Mon ${monOpen} AM ET`;
    }
    const tomorrowOpen = taxSeason ? 9 : 10;
    return `Closed · Opens Tomorrow ${tomorrowOpen} AM ET`;
}

export default function DpsTicker() {
    const [now, setNow] = useState(() => etNow());

    useEffect(() => {
        const id = window.setInterval(() => setNow(etNow()), 30000);
        return () => window.clearInterval(id);
    }, []);

    const status = statusText(now);
    const deadline = nextDeadline(now);
    const deadlineText = `${deadline.diffDays} Days Until ${deadline.label}`;

    const isOpen = status.startsWith("Open Now");
    const isByAppt = status.includes("By Appointment");
    const isSundayAppt = status.startsWith("Sun By Appointment");
    const dotColor = isOpen ? "#4ade80" : isSundayAppt ? null : isByAppt ? "#f5d36c" : "#f87171";

    const liveItems = [
        { dot: dotColor, dotClass: isSundayAppt ? "dps-ticker__dot--sun" : "", text: status, to: "/contact", live: true },
        { Icon: FaHourglassHalf, text: deadlineText, to: "/pricing", live: true },
    ];

    return (
        <div className="dps-ticker" aria-label="DPS highlights ticker">
            <div className="dps-ticker__track">
                {[0, 1].map((dup) => (
                    <div
                        key={dup}
                        className="dps-ticker__group"
                        aria-hidden={dup === 1}
                    >
                        {liveItems.map(({ dot, dotClass, Icon, text, to }, idx) => (
                            <Link
                                key={`live-${idx}-${dup}`}
                                to={to}
                                className="dps-ticker__item dps-ticker__item--live"
                            >
                                <img src="/DPS-LOGO1.png" alt="" className="dps-ticker__mini-logo" />
                                {dot !== undefined && (
                                    <span
                                        className={`dps-ticker__dot${dotClass ? ` ${dotClass}` : ""}`}
                                        style={dot ? { "--dot-color": dot } : undefined}
                                        aria-hidden="true"
                                    />
                                )}
                                {Icon && <Icon aria-hidden="true" />}
                                <span>{text}</span>
                            </Link>
                        ))}
                        <TickerStaticItems dup={dup} />
                    </div>
                ))}
            </div>
        </div>
    );
}
