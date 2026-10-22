import type { ThemeConfig } from "antd";

export const appTheme: ThemeConfig = {
  token: {
    colorPrimary: "#1261a0",
    colorInfo: "#2563eb",
    colorSuccess: "#16a34a",
    colorWarning: "#f59e0b",
    colorError: "#dc2626",
    colorText: "#172033",
    colorTextSecondary: "#64748b",
    colorBgLayout: "#f4f7fb",
    borderRadius: 10,
    borderRadiusLG: 16,
    controlHeight: 42,
    fontFamily: "'Be Vietnam Pro', Arial, ui-sans-serif, system-ui, sans-serif",
  },
  components: {
    Button: { fontWeight: 700, controlHeight: 42 },
    Card: { borderRadiusLG: 18 },
    Input: { activeShadow: "0 0 0 3px rgba(18, 97, 160, 0.12)" },
    Select: { activeOutlineColor: "rgba(18, 97, 160, 0.12)" },
    Modal: { borderRadiusLG: 20 },
    Table: { headerBg: "#f8fafc", headerColor: "#475569" },
  },
};
