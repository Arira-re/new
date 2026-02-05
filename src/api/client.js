import axios from "axios";

const api = axios.create({
    baseURL: "/",
    withCredentials: true,
});

api.defaults.xsrfCookieName = "csrftoken";
api.defaults.xsrfHeaderName = "X-CSRFToken";

api.interceptors.request.use((config) => {
    const m = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
    const csrftoken = m ? decodeURIComponent(m[1]) : null;
    if (csrftoken) {
        if (!config.headers) config.headers = {};
        if (!config.headers["X-CSRFToken"]) {
            config.headers["X-CSRFToken"] = csrftoken;
        }
    }
    return config;
});

export default api;