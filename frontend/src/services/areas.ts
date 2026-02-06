import { api } from "./api";

interface Area {
  id: number;
  name: string;
}

export const getAreas = async (): Promise<Area[]> => {
  const res = await api.get("/areas");
  return res.data;
};

export const createArea = async (data: { name: string }) => {
  const res = await api.post("/areas", data);
  return res.data;
};

export const updateArea = async (id: number, data: { name: string }) => {
  const res = await api.put(`/areas/${id}`, data);
  return res.data;
};

export const deleteArea = async (id: number) => {
  await api.delete(`/areas/${id}`);
};