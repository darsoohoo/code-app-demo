import type { AnnouncementsRead } from "../generated/models/AnnouncementsModel";

interface AnnouncementBannerProps {
    announcement: AnnouncementsRead | null;
    loading: boolean;
    error: string | null;
    onRetry: () => Promise<void>;
}

const publishDateFormatter = new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeZone: "UTC",
});

const formatPublishDate = (publishDate?: string) => {
    if (!publishDate) {
        return null;
    }

    const parsedDate = new Date(publishDate);

    return Number.isNaN(parsedDate.getTime())
        ? publishDate
        : publishDateFormatter.format(parsedDate);
};

export const AnnouncementBanner = ({
    announcement,
    loading,
    error,
    onRetry,
}: AnnouncementBannerProps) => {
    const formattedPublishDate = formatPublishDate(announcement?.PublishDate);

    return (
        <section className="announcement-banner" aria-labelledby="announcement-heading">
            <p className="announcement-label">Latest announcement</p>
            {loading ? (
                <p id="announcement-heading" role="status">Loading announcement...</p>
            ) : error ? (
                <div>
                    <p id="announcement-heading" className="form-error" role="alert">
                        {error}
                    </p>
                    <button type="button" onClick={() => void onRetry()}>
                        Retry
                    </button>
                </div>
            ) : announcement ? (
                <div>
                    <h2 id="announcement-heading">{announcement.Title ?? "Announcement"}</h2>
                    {announcement.Body ? (
                        <p className="announcement-body">{announcement.Body}</p>
                    ) : null}
                    <p className="announcement-meta">
                        {formattedPublishDate ? `Published ${formattedPublishDate}` : "Published"}
                        {announcement.Priority?.Value
                            ? ` · ${announcement.Priority.Value} priority`
                            : ""}
                    </p>
                </div>
            ) : (
                <p id="announcement-heading">No published announcements.</p>
            )}
        </section>
    );
};
