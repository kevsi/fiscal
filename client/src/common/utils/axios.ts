import axios from "axios";

const serverPort = 7170;

const axiosInstance = axios.create({
  baseURL: `http://localhost:${serverPort}`,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json"
  },
  withCredentials: true
});

export default axiosInstance;
