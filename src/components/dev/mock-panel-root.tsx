import { getTranslations } from "next-intl/server";
import { getMockAuth } from "@/lib/mock-data/auth";
import { getMockLiveSettings } from "@/lib/mock-data/live-class";
import { DEVICE_CHANGE_LIMIT, getMockDeviceChangesLeft } from "@/lib/mock-data/devices";
import { getMockSettings, isMockPanelEnabled } from "@/lib/mock-data/mock-session";
import { MockPanel } from "./mock-panel";

// Development-এর Mock panel (A-4, D-05): backend আসার আগে visitor/user/student আর A-05 code না ছুঁয়ে বদলানো।
// Root layout-এ; আসল site-এ (production, `MOCK_PANEL` ছাড়া) কিছুই render করে না। লেখা server-এ (D-32)।
export async function MockPanelRoot() {
  if (!isMockPanelEnabled()) return null;
  const [t, auth, settings, changesLeft, live] = await Promise.all([
    getTranslations("MockPanel"),
    getMockAuth(),
    getMockSettings(),
    getMockDeviceChangesLeft(),
    getMockLiveSettings(),
  ]);
  const statusName = { visitor: t("visitor"), user: t("user"), student: t("student") };

  return (
    <MockPanel
      status={auth.status}
      loginAs={settings.loginAs}
      deviceLimit={settings.deviceLimit}
      live={live}
      labels={{
        trigger: t("trigger"),
        triggerLabel: t("triggerLabel"),
        title: t("title"),
        note: t("note"),
        now: t("now", {
          state: auth.status === "visitor" ? statusName.visitor : `${statusName[auth.status]} · ${auth.user.name}`,
        }),
        ...statusName,
        userHint: t("userHint"),
        switchTitle: t("switchTitle"),
        switchHint: t("switchHint"),
        loginAsTitle: t("loginAsTitle"),
        deviceTitle: t("deviceTitle"),
        deviceHint: t("deviceHint"),
        on: t("on"),
        off: t("off"),
        changesLeft: t("changesLeft", { count: changesLeft }),
        resetChanges: t("resetChanges", { limit: DEVICE_CHANGE_LIMIT }),
        resetAll: t("resetAll"),
        liveTitle: t("liveTitle"),
        liveHint: t("liveHint"),
        liveStates: {
          auto: t("liveStates.auto"),
          before: t("liveStates.before"),
          late: t("liveStates.late"),
          postponed: t("liveStates.postponed"),
          live: t("liveStates.live"),
          ended: t("liveStates.ended"),
        },
        chatClosed: t("chatClosed"),
        videoFail: t("videoFail"),
        close: t("close"),
      }}
    />
  );
}
