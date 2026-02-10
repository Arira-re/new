import api from "@/api/client";

export const fetchEvents = async (params = {}) => {
    const res = await api.get("/api/events/", { params });
    return res.data;
};
