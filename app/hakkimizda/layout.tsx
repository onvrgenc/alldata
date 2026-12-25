import Alt from "@/components/Alt";
import Ust from "@/components/Ust";

export default function Duzen({ children }: { children: React.ReactNode }) {
  return <><Ust /><main id="icerik">{children}</main><Alt /></>;
}
