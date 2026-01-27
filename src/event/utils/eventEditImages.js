import api from "@/api/client";

export async function uploadEventBodyImage(eventId, file) {
    const formData = new FormData();
    formData.append("image", file);
    const { data } = await api.post(
        `/api/events/${eventId}/images/body/`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
    );
    return data.image_url;
}

export async function uploadEventMainImage(eventId, file) {
    const fd = new FormData();
    fd.append("main_image", file);

    const { data } = await api.post(`/api/events/${eventId}/images/main/`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
    });

    // API は { id, main_image: absolute_url } を返す
    return data.main_image || null;
}
