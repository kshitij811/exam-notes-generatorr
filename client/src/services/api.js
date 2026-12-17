import axios from "axios"
import { serverUrl } from "../config"
import { setUserData } from "../redux/userSlice"

export const getCurrentUser = async (dispatch) => {
    try {
        const result = await axios.get(serverUrl + "/api/user/currentuser", {
            withCredentials: true
        })
        dispatch(setUserData(result.data))
    } catch (error) {
        console.error("Failed to load current user", error)
    }
}

export const generateNotes = async (payload) => {
    try {
        const result = await axios.post(serverUrl + "/api/notes/generate-notes", payload, {
            withCredentials: true,
            timeout: 190_000
        })
        return result.data
    } catch (error) {
        console.log(error.response?.data) // 👈 ADD THIS
        throw error
    }
}

export const downloadPdf = async (result) => {
    try {
        const response = await axios.post(serverUrl + "/api/pdf/generate-pdf", { result }, {
            responseType: "blob", // Essential for binary data
            withCredentials: true
        });

        const blob = new Blob([response.data], {
            type: "application/pdf"
        });

        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "ExamNotesAI.pdf";
        link.click();
        window.URL.revokeObjectURL(url);
    } catch {
        throw new Error("PDF download failed");
    }
} 
