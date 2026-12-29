import { CenterDurum } from "@/components/center/Durum";
import "./center.css";

/* Giriş denetimi burada değil, her sayfada ve her uç noktada yapılır. */
export default function YonetimDuzeni({ children }: { children: React.ReactNode }) {
  return <CenterDurum>{children}</CenterDurum>;
}
