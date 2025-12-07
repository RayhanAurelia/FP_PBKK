import React, { ReactNode } from "react";
import { useRouter } from "next/router";
import SidebarLayout from "./SidebarLayout";

interface LayoutProps {
  children: ReactNode;
  activeMenu?: string;
}

const Layout = ({ children, activeMenu }: LayoutProps) => {
  return <SidebarLayout activeMenu={activeMenu}>{children}</SidebarLayout>;
};

export default Layout;
