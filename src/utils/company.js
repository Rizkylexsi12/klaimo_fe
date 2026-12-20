import { companies } from "../data/companies";

const STORAGE_KEY = "klaimo_selected_company";

export function getSelectedCompany() {
  const id = localStorage.getItem(STORAGE_KEY);
  return companies.find((c) => c.id === id) || null;
}

export function setSelectedCompany(id) {
  localStorage.setItem(STORAGE_KEY, id);
}

export function clearSelectedCompany() {
  localStorage.removeItem(STORAGE_KEY);
}
