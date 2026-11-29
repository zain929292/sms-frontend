import api from "../../config/Api.redux";

export const getTeacherAssignments = (params = {}) => {
  return api.get("/teacher-assign/details", { params });
};

export const createTeacherAssignments = (data) => {
  return api.post("/teacher-assign/create", data);
};

export const updateTeacherAssignments = (id, data) => {
  return api.put(`/teacher-assign/update/${id}`, data);
};

export const deleteTeacherAssignments = (id) => {
  return api.delete(`/teacher-assign/delete/${id}`);
};