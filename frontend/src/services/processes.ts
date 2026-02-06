import { api } from "./api";

export const getProcessesByArea = async (areaIds: number | number[]) => {
  const ids = Array.isArray(areaIds) ? areaIds : [areaIds];

  const res = await api.get("areas/processes", {
    params: {
      areaIds: ids.join(","),
    },
  });

  return res.data;
};

export const createProcess = async (data: any) => {
  const res = await api.post("/processes", data);
  return res.data;
};

export const updateProcess = async (id: number, data: any) => {
  const res = await api.put(`/processes/${id}`, data);
  return res.data;
};

export const deleteProcess = async (id: number) => {
  await api.delete(`/processes/${id}`);
};