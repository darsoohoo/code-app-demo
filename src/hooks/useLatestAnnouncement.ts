/**
 * Loads the most recently published announcement from SharePoint.
 */
import { useCallback, useEffect, useState } from "react";
import type { IOperationResult } from "@microsoft/power-apps/data";
import type { AnnouncementsRead } from "../generated/models/AnnouncementsModel";
import { AnnouncementsService } from "../generated/services/AnnouncementsService";

const LATEST_PUBLISHED_ANNOUNCEMENT_QUERY = {
    select: ["ID", "Title", "Body", "Status", "PublishDate", "Priority"],
    filter: "Status eq 'Published'",
    orderBy: ["PublishDate desc"],
    top: 1,
};

const fetchLatestPublishedAnnouncement = () => (
    AnnouncementsService.getAll(LATEST_PUBLISHED_ANNOUNCEMENT_QUERY)
);

const getSuccessfulData = <T>(result: IOperationResult<T>) => {
    if (!result.success) {
        throw result.error ?? new Error("Unable to load the latest announcement.");
    }

    return result.data;
};

export function useLatestAnnouncement() {
    const [announcement, setAnnouncement] = useState<AnnouncementsRead | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadLatestAnnouncement = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const result = await fetchLatestPublishedAnnouncement();
            const records = getSuccessfulData(result) ?? [];
            const publishedAnnouncement = records.find(
                (record) => record.Status?.Value === "Published",
            );

            setAnnouncement(publishedAnnouncement ?? null);
        } catch (loadError) {
            console.error("Error loading the latest published announcement:", loadError);
            setAnnouncement(null);
            setError("Unable to load the latest announcement from SharePoint.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let cancelled = false;

        void fetchLatestPublishedAnnouncement()
            .then((result) => {
                if (!cancelled) {
                    const records = getSuccessfulData(result) ?? [];
                    const publishedAnnouncement = records.find(
                        (record) => record.Status?.Value === "Published",
                    );

                    setAnnouncement(publishedAnnouncement ?? null);
                    setError(null);
                }
            })
            .catch((loadError) => {
                if (!cancelled) {
                    console.error("Error loading the latest published announcement:", loadError);
                    setAnnouncement(null);
                    setError("Unable to load the latest announcement from SharePoint.");
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, []);

    return {
        announcement,
        loading,
        error,
        loadLatestAnnouncement,
    };
}
