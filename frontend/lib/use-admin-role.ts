"use client";

import { createContext, useContext } from "react";

/** Provided once by AdminAuthGuard, so pages don't each repeat the slow role lookup. Empty until it is known. */
export const AdminRoleContext = createContext("");

export function useAdminRole() {
  return useContext(AdminRoleContext);
}
